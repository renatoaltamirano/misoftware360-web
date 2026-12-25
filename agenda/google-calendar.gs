/**
 * Agenda de Mi Software 360: conecta misoftware360.com/agenda con Google Calendar.
 * Se pega en script.google.com con la cuenta que guardará las citas. Pasos en el README.
 *
 * Propiedades del script (no van en este archivo porque el repositorio es público):
 *   EQUIPO      Nombre=correo@ejemplo.com   (si son varios, separados por comas y en orden de preferencia)
 *   CALENDARIO  nombre o identificador del calendario de reuniones donde se guardan las citas (vacío: el principal)
 *   MEET        enlace fijo de las videoconferencias
 *
 * Para la primera persona de EQUIPO se miran dos calendarios: el principal y el de reuniones.
 * Con varias personas, una hora se ofrece si al menos una está libre y la cita la recibe la primera que lo esté.
 */
const HORARIO = { 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 13] }; // hora de Lima; 0 = domingo
const FERIADOS = ['01-01', '05-01', '06-07', '06-29', '07-23', '07-28', '07-29', '08-06', '08-30', '10-08', '11-01', '12-08', '12-09', '12-25', '2027-03-25', '2027-03-26', '2028-04-13', '2028-04-14'];
const ANTICIPACION = 3, DIAS = 10, MINUTOS = { video: 30, call: 15 }, MAX_TOTAL = 25, MAX_POR_PERSONA = 2; // citas que se aceptan cada 6 horas, para frenar abusos

const prop = k => PropertiesService.getScriptProperties().getProperty(k) || '';
const equipo = () => prop('EQUIPO').split(',').map(x => x.split('=').map(y => y.trim())).filter(x => x[1]).map(([nombre, correo]) => ({ nombre, correo }));
const calCitas = () => {
  const id = prop('CALENDARIO') || equipo()[0].correo, c = CalendarApp.getCalendarById(id) || CalendarApp.getCalendarsByName(id)[0];
  if (!c) throw new Error('No encuentro el calendario ' + id); return c;
};
const responder = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

/* Ejecutar una vez, y otra vez cuando alguien nuevo comparta su calendario: pide los permisos y dice qué calendarios ve */
function preparar() {
  const c = calCitas(); if (prop('CALENDARIO')) PropertiesService.getScriptProperties().setProperty('CALENDARIO', c.getId());
  equipo().forEach(p => { if (!CalendarApp.getCalendarById(p.correo)) try { CalendarApp.subscribeToCalendar(p.correo) } catch (e) { } });
  const { por, faltan } = ocupado(Date.now(), Date.now() + 14 * 864e5);
  Logger.log('Las citas se guardan en: ' + c.getName() + '. Reuniones en las próximas dos semanas: ' + c.getEvents(new Date(), new Date(Date.now() + 14 * 864e5)).length);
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

/* Horas ocupadas de cada persona. A cada evento se le pregunta lo mínimo, porque cada pregunta a Google demora */
function ocupado(a, b) {
  const E = equipo(), por = {}, faltan = [];
  E.forEach((p, i) => {
    const c = CalendarApp.getCalendarById(p.correo); if (!c) { faltan.push(p.nombre); return }
    const otro = i === 0 && calCitas(), cs = otro && otro.getId() !== c.getId() ? [c, otro] : [c];
    por[p.nombre] = cs.flatMap(k => k.getEvents(new Date(a), new Date(b))).map(x => [+x.getStartTime(), +x.getEndTime(), x]).filter(([ini, fin, x]) => atiende(ini, fin)
      && x.getTransparency() !== CalendarApp.EventTransparency.TRANSPARENT && x.getMyStatus() !== CalendarApp.GuestStatus.NO
      && !(E.length > 1 && i === 0 && (x.getTag('quien') || p.nombre) !== p.nombre)).map(([ini, fin]) => [ini, fin]);
  });
  return { por, faltan };
}
/* ¿El evento toca el horario de atención de algún día? Los demás no importan */
const atiende = (ini, fin) => { if (fin - ini >= 864e5) return true; const x = new Date(ini - 5 * 36e5), y = new Date(fin - 5 * 36e5), h = HORARIO[x.getUTCDay()], m = x.getUTCHours() * 60 + x.getUTCMinutes(), n = m + (fin - ini) / 6e4; return x.getUTCDate() !== y.getUTCDate() || !!h && n > h[0] * 60 && m < h[1] * 60 };
const libre = (busy, t, min) => !busy.some(([i, f]) => i < t + min * 6e4 && f > t);
const quienPuede = (por, t) => equipo().map(p => p.nombre).find(n => por[n] && libre(por[n], t, 30));

/* Las horas libres se recuerdan 5 minutos. No hay riesgo de cruces: al agendar se vuelve a mirar el calendario */
function doGet() {
  try {
    const mem = CacheService.getScriptCache(), ya = mem.get('libres'), T = turnos(Date.now()); let L = ya && JSON.parse(ya);
    if (!L) { const { por } = ocupado(T[0], T[T.length - 1] + 36e5); L = T.filter(t => quienPuede(por, t)); mem.put('libres', JSON.stringify(L), 300) }
    return responder({ ok: true, libres: L.filter(t => T.includes(t)) });
  } catch (e) { console.error(e); return responder({ ok: false }) }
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
    const mem = CacheService.getScriptCache(), clave = 'p' + (tipo === 'video' ? correo : tel), n = Number(mem.get('total') || 0), m = Number(mem.get(clave) || 0);
    if (n >= MAX_TOTAL || m >= MAX_POR_PERSONA) return responder({ ok: false, error: 'limite' });
    const quien = quienPuede(ocupado(t, t + 18e5).por, t);
    if (!quien) { mem.remove('libres'); return responder({ ok: false, error: 'ocupado' }) }
    guardar({ tipo, t, quien, correo, tel, titulo: `${tipo === 'video' ? 'Videoconferencia' : 'Llamada'}: ${nombre}${negocio ? `, ${negocio}` : ''}`, detalle: [ver && `Quiere ver: ${ver}`, tipo === 'video' ? `Enlace: ${prop('MEET')}` : `Teléfono: ${tel}`, `Le atiende ${quien}, de Mi Software 360.`, 'Agendado en misoftware360.com/agenda'].filter(Boolean).join('\n') });
    mem.remove('libres'); mem.put('total', String(n + 1), 21600); mem.put(clave, String(m + 1), 21600);
    return responder({ ok: true, quien });
  } catch (err) { console.error(err); return responder({ ok: false, error: 'servidor' }) } finally { try { lock.releaseLock() } catch (x) { } }
}

/* Se usa el servicio "Google Calendar API" porque permite que el botón de Meet de la cita abra el enlace fijo del equipo.
   Sin eso, Google le agrega a cada cita con invitados una sala nueva y quedan dos enlaces distintos. */
function guardar(c) {
  const E = equipo(), persona = E.find(p => p.nombre === c.quien), aviso = Math.floor((c.t - Date.now()) / 6e4) - 5, meet = prop('MEET'), video = c.tipo === 'video', hora = t => ({ dateTime: new Date(t).toISOString(), timeZone: 'America/Lima' });
  return Calendar.Events.insert({
    summary: c.titulo, description: c.detalle, location: video ? meet : `Llamar al ${c.tel}`, start: hora(c.t), end: hora(c.t + MINUTOS[c.tipo] * 6e4),
    attendees: [persona !== E[0] && persona.correo, video && c.correo].filter(Boolean).map(email => ({ email })), guestsCanInviteOthers: false, guestsCanSeeOtherGuests: false,
    /* aviso a los 5 minutos de agendada, y recordatorios antes de la cita */
    reminders: { useDefault: false, overrides: [{ method: 'email', minutes: aviso }, { method: 'popup', minutes: aviso }, { method: 'email', minutes: 60 }, { method: 'popup', minutes: 10 }] },
    extendedProperties: { shared: { quien: c.quien } },
    ...(video ? { conferenceData: { conferenceId: meet.split('/').pop(), conferenceSolution: { key: { type: 'hangoutsMeet' }, name: 'Google Meet' }, entryPoints: [{ entryPointType: 'video', uri: meet, label: meet.replace('https://', '') }] } } : {})
  }, calCitas().getId(), { conferenceDataVersion: 1, sendUpdates: 'all' });
}
