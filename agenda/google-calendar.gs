/**
 * Agenda de Mi Software 360: conecta misoftware360.com/agenda con Google Calendar.
 * Se pega en script.google.com con la cuenta que guardará las citas. Pasos en el README.
 *
 * Propiedades del script (no van en este archivo porque el repositorio es público):
 *   EQUIPO  Nombre=correo@ejemplo.com   (si son varios, separados por comas y en orden de preferencia)
 *   MEET    enlace fijo de las videoconferencias
 *
 * Las citas se guardan en el calendario de la primera persona de EQUIPO.
 * Con varias personas, una hora se ofrece si al menos una está libre y la cita la recibe la primera que lo esté.
 */
const HORARIO = { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 13] }; // hora de Lima; 0 = domingo
const FERIADOS = ['01-01', '05-01', '06-07', '06-29', '07-23', '07-28', '07-29', '08-06', '08-30', '10-08', '11-01', '12-08', '12-09', '12-25', '2027-03-25', '2027-03-26', '2028-04-13', '2028-04-14'];
const ANTICIPACION = 3, DIAS = 10, MINUTOS = { video: 30, call: 15 }, MAX_POR_DIA = 25, MAX_POR_PERSONA = 2;

const prop = k => PropertiesService.getScriptProperties().getProperty(k) || '';
const equipo = () => prop('EQUIPO').split(',').map(x => x.split('=').map(y => y.trim())).filter(x => x[1]).map(([nombre, correo]) => ({ nombre, correo }));
const calCitas = () => CalendarApp.getCalendarById(equipo()[0].correo);
const responder = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

/* Ejecutar una vez, y otra vez cuando alguien nuevo comparta su calendario: pide los permisos y dice qué calendarios ve */
function preparar() {
  equipo().forEach(p => { if (!CalendarApp.getCalendarById(p.correo)) try { CalendarApp.subscribeToCalendar(p.correo) } catch (e) { } });
  const { por, faltan } = ocupado(Date.now(), Date.now() + 14 * 864e5);
  Logger.log('Veo el calendario de: ' + (Object.keys(por).join(', ') || 'nadie') + (faltan.length ? '. Falta que comparta el suyo: ' + faltan.join(', ') : '. Todo listo'));
}

/* Turnos de atención, en hora de Lima (UTC-5 todo el año) */
function turnos(ahora) {
  const r = [], h = new Date(ahora - 5 * 36e5), min = ahora + ANTICIPACION * 36e5; let dias = 0;
  for (let i = 0; i < 30 && dias < DIAS + 1; i++) {
    const x = new Date(Date.UTC(h.getUTCFullYear(), h.getUTCMonth(), h.getUTCDate() + i)), iso = x.toISOString().slice(0, 10), f = HORARIO[x.getUTCDay()];
    if (!f || FERIADOS.includes(iso) || FERIADOS.includes(iso.slice(5))) continue;
    let hay = false; for (let m = f[0] * 60; m < f[1] * 60; m += 30) { const t = +x + (m + 300) * 6e4; if (t >= min) { r.push(t); hay = true } } if (hay) dias++;
  }
  return r;
}

/* Horas ocupadas de cada persona: su propio calendario más las citas que ya tiene asignadas */
function ocupado(a, b) {
  const por = {}, faltan = [], d = new Date(a), h = new Date(b);
  equipo().forEach(p => {
    const c = CalendarApp.getCalendarById(p.correo); if (!c) { faltan.push(p.nombre); return }
    por[p.nombre] = c.getEvents(d, h).filter(x => !x.getTag('clave') && x.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT && x.getMyStatus() !== CalendarApp.GuestStatus.NO).map(x => [+x.getStartTime(), +x.getEndTime()]);
  });
  const citas = calCitas().getEvents(d, h).filter(x => x.getTag('clave'));
  citas.forEach(x => { const q = x.getTag('quien'); if (por[q]) por[q].push([+x.getStartTime(), +x.getEndTime()]) });
  return { por, faltan, citas };
}
const libre = (busy, t, min) => !busy.some(([i, f]) => i < t + min * 6e4 && f > t);
const quienPuede = (por, t) => equipo().map(p => p.nombre).find(n => por[n] && libre(por[n], t, 30));

function doGet() {
  try { const T = turnos(Date.now()); if (!T.length) return responder({ ok: true, libres: [] }); const { por } = ocupado(T[0], T[T.length - 1] + 36e5); return responder({ ok: true, libres: T.filter(t => quienPuede(por, t)) }) }
  catch (e) { console.error(e); return responder({ ok: false }) }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents), limpio = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
    if (d.web) return responder({ ok: true }); // campo trampa: solo lo llenan los robots
    const tipo = d.tipo === 'call' ? 'call' : 'video', nombre = limpio(d.nombre, 60), negocio = limpio(d.negocio, 60), ver = limpio(d.ver, 120), correo = limpio(d.correo, 90).toLowerCase(), tel = String(d.tel || '').replace(/[^\d+]/g, '').slice(0, 16), t = Number(d.t);
    if (!nombre || (tipo === 'video' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) : tel.length < 6)) return responder({ ok: false, error: 'datos' });
    lock.waitLock(15000);
    const T = turnos(Date.now()); if (!T.includes(t)) return responder({ ok: false, error: 'ocupado' });
    const { por, citas } = ocupado(T[0], T[T.length - 1] + 36e5), quien = quienPuede(por, t), clave = tipo === 'video' ? correo : tel, hoy = new Date().toISOString().slice(0, 10);
    if (!quien) return responder({ ok: false, error: 'ocupado' });
    if (citas.filter(c => c.getTag('clave') === clave).length >= MAX_POR_PERSONA || citas.filter(c => c.getTag('creada') === hoy).length >= MAX_POR_DIA) return responder({ ok: false, error: 'limite' });
    const E = equipo(), persona = E.find(p => p.nombre === quien), aviso = Math.floor((t - Date.now()) / 6e4) - 5, ev = calCitas().createEvent(`${tipo === 'video' ? 'Videoconferencia' : 'Llamada'}: ${nombre}${negocio ? `, ${negocio}` : ''}`, new Date(t), new Date(t + MINUTOS[tipo] * 6e4), {
      location: tipo === 'video' ? prop('MEET') : `Llamar al ${tel}`,
      description: [ver && `Quiere ver: ${ver}`, tipo === 'video' ? `Enlace: ${prop('MEET')}` : `Teléfono: ${tel}`, `Le atiende ${quien}, de Mi Software 360.`, 'Agendado en misoftware360.com/agenda'].filter(Boolean).join('\n'),
      guests: [persona !== E[0] && persona.correo, tipo === 'video' && correo].filter(Boolean).join(','), sendInvites: true
    });
    ev.setTag('quien', quien).setTag('clave', clave).setTag('creada', hoy);
    ev.setGuestsCanInviteOthers(false); ev.setGuestsCanSeeGuests(false); 
    /* aviso a los 5 minutos de agendada, y recordatorios antes de la cita */
    ev.removeAllReminders(); ev.addEmailReminder(aviso); ev.addPopupReminder(aviso); ev.addEmailReminder(60); ev.addPopupReminder(10);
    return responder({ ok: true, quien });
  } catch (err) { console.error(err); return responder({ ok: false, error: 'servidor' }) } finally { try { lock.releaseLock() } catch (x) { } }
}
