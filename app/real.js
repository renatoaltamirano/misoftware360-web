/* Sistema real de un cliente: usa el mismo armador de los demos (kit/motor.js), pero guarda en el servidor, con usuarios y clave.
   Cada cambio se guarda primero en este equipo (IndexedDB) y se envía solo; si no hay internet, espera y se envía después.
   Los números viajan como suma o resta, no como total: si dos personas venden a la vez, se descuentan las dos ventas. */
const Real = (() => {
  const { esc, ic } = K, slug = (new URLSearchParams(location.search).get('n') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  const LT = 'ms360-app-' + slug, NUM = ['dinero', 'num', 'stock'], clon = x => JSON.parse(JSON.stringify(x));
  let token = null, yo = null, S = null, sombra = {}, hasta = 0, cola = [], linea = 'ok', enviando = false, ult = 0;
  try { token = localStorage.getItem(LT) } catch (e) { }
  const guardaToken = t => { token = t; try { t ? localStorage.setItem(LT, t) : localStorage.removeItem(LT) } catch (e) { } };

  /* servidor */
  const rpc = async (f, b) => {
    let r; try { r = await fetch(CONFIG.url + '/rest/v1/rpc/' + f, { method: 'POST', headers: { 'content-type': 'application/json', apikey: CONFIG.llave }, body: JSON.stringify(b), signal: AbortSignal.timeout(25000) }) } catch (e) { throw Object.assign(new Error('RED'), { red: 1 }) }
    const j = await r.json().catch(() => null); if (r.ok) return j;
    const m = (j && j.message) || ''; if (r.status >= 500 || r.status === 429 || !m) throw Object.assign(new Error('RED'), { red: 1 }); throw new Error(m);
  };
  /* memoria de este equipo */
  let db; const abre = () => new Promise(ok => { try { const q = indexedDB.open('ms360-app-' + slug, 1); q.onupgradeneeded = () => { q.result.createObjectStore('estado'); q.result.createObjectStore('cola', { keyPath: 'lote' }) }; q.onsuccess = () => ok(db = q.result); q.onerror = () => ok(null) } catch (e) { ok(null) } });
  const tx = (s, m, f) => new Promise((ok, no) => { if (!db) return ok(null); const t = db.transaction(s, m), q = f(t.objectStore(s)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error) });
  let tg; const recordar = () => { clearTimeout(tg); tg = setTimeout(() => tx('estado', 'readwrite', o => o.put({ yo, sombra, hasta }, 'e')).catch(() => { }), 250) };

  /* de filas del servidor a lo que usa el motor, y al revés */
  const vacio = () => { const s = { _n: Date.now() * 1000 + Math.floor(Math.random() * 1000), _mar: {}, _av: {}, _p: {} }; Object.keys(yo.ficha.datos).forEach(c => s[c] = []); return s };
  const armar = () => { S = Object.assign(S || {}, vacio()); for (const c in sombra) for (const id in sombra[c]) poner(c, id, sombra[c][id]); ordenar(); K.s = S };
  const ordenar = () => Object.keys(yo.ficha.datos).forEach(c => S[c].sort((a, b) => b.id - a.id));
  const poner = (c, id, d) => {
    if (c === '_mar') { S._mar[id] = clon(d); return } if (c === '_av') { S._av[id] = d.x || 1; return } if (!S[c]) return;
    const i = S[c].findIndex(f => f.id === +id); if (!d) { if (i >= 0) S[c].splice(i, 1); return }
    const f = { ...clon(d), id: +id, h: clon(d.h || []) }; yo.ficha.datos[c].campos.forEach(x => { if (!(x.k in f)) f[x.k] = NUM.includes(x.tipo) ? 0 : '' });
    if (i < 0) S[c].push(f); else { const o = S[c][i]; Object.keys(o).forEach(k => delete o[k]); Object.assign(o, f) }
  };
  const aplicar = (c, id, d) => { sombra[c] = sombra[c] || {}; if (d) sombra[c][id] = d; else delete sombra[c][id]; poner(c, id, d) };
  /* qué cambió desde la última vez */
  const cambios = () => {
    const P = [];
    for (const [c, D] of Object.entries(yo.ficha.datos)) for (const f of S[c]) {
      const v = (sombra[c] || {})[f.id], x = { c, id: String(f.id) }, d = {}, s = {};
      D.campos.forEach(({ k, tipo }) => { if (v && v[k] === f[k]) return; if (v && NUM.includes(tipo)) { const n = K.r2((+f[k] || 0) - (+v[k] || 0)); if (n) s[k] = n } else d[k] = f[k] ?? '' });
      const h0 = v && v.h && v.h[0], hn = []; for (const h of f.h || []) { if (h0 && h.f === h0.f && h.t === h0.t) break; hn.push(h) }
      if (Object.keys(d).length) x.d = d; if (Object.keys(s).length) x.s = s; if (hn.length) x.h = hn.map(h => h.q ? h : { ...h, q: yo.nombre });
      if (x.d || x.s || x.h) { P.push(x); const { id, ...r } = f; (sombra[c] = sombra[c] || {})[f.id] = clon(r) }
    }
    for (const [id, m] of Object.entries(S._mar)) { const v = (sombra._mar || {})[id] || {}, d = {}; for (const k in m) if (m[k] !== v[k]) d[k] = m[k]; if (Object.keys(d).length) { P.push({ c: '_mar', id, d }); (sombra._mar = sombra._mar || {})[id] = clon(m) } }
    for (const id in S._av) if (!(sombra._av || {})[id]) { P.push({ c: '_av', id, d: { x: 1 } }); (sombra._av = sombra._av || {})[id] = { x: 1 } }
    return P;
  };
  let sec = Date.now();
  const encolar = P => { for (let i = 0; i < P.length; i += 500) { const l = { lote: crypto.randomUUID(), n: sec++, p: P.slice(i, i + 500) }; cola.push(l); tx('cola', 'readwrite', o => o.put(l)).catch(() => K.toast('Este equipo no tiene espacio para guardar sin internet')) } recordar(); sincronizar() };
  const guardar = () => { const P = cambios(); if (P.length) encolar(P); else franjaYa() };
  const borrar = (c, f) => { S[c].splice(S[c].indexOf(f), 1); if (sombra[c]) delete sombra[c][f.id]; encolar([{ c, id: String(f.id), b: 1 }]) };

  async function sincronizar() {
    if (enviando || !token) return; enviando = true; const antes = linea;
    try {
      do {
        while (cola.length) {
          const l = cola[0];
          try { await rpc('ms_guardar', { p_token: token, p_lote: l.lote, p: l.p }) }
          catch (e) { if (e.red || /SESION|PAUSADO|CAMBIAR/.test(e.message)) throw e; await tx('cola', 'readwrite', o => o.delete(l.lote)); cola.shift(); rehacer = true; K.toast(/PERMISO/.test(e.message) ? 'Su usuario no puede hacer ese cambio' : 'Un cambio no se pudo guardar. Revíselo, por favor'); continue }
          await tx('cola', 'readwrite', o => o.delete(l.lote)); cola.shift(); linea = 'ok'; franjaYa();
        }
        if (rehacer) hasta = 0;
        const r = await rpc('ms_traer', { p_token: token, p_desde: hasta }); if (cola.length) continue;   /* escribió mientras tanto: primero se envía */
        const limpio = rehacer; if (rehacer) { sombra = {}; rehacer = false } if (limpio) S = Object.assign(S, vacio());
        r.filas.forEach(f => aplicar(f.c, f.id, f.b ? null : f.d)); hasta = r.hasta; ult = Date.now(); linea = 'ok';
        if (r.filas.length || limpio) { ordenar(); recordar(); if (!escribiendo()) K.pintar(); if (K.hayModal() && !escribiendo()) K.refrescar() }
        if (!r.mas) break;
      } while (true);
    } catch (e) {
      if (e.message === 'SESION') { guardaToken(null); enviando = false; return entrar('Vuelva a escribir su clave para seguir.') }
      if (e.message === 'PAUSADO') { enviando = false; return aviso('Su sistema está en pausa', 'Escríbanos y lo volvemos a activar. Sus datos están guardados.') }
      linea = e.red ? 'sin' : 'mal';
    }
    enviando = false; if (linea !== antes || cola.length) franjaYa();
  }
  let rehacer = false;
  const escribiendo = () => { const a = document.activeElement; return a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) };
  const franjaYa = () => { const e = document.querySelector('.strip'); if (e && yo) e.innerHTML = franja() };
  const franja = () => `<span class="who"><span><b>${esc(yo.nombre)}</b><small>${linea === 'ok' && !cola.length ? 'Todo guardado' : linea === 'ok' ? 'Guardando…' : `Sin internet${cola.length ? `: ${K.plural(cola.length, 'cambio espera', 'cambios esperan')} para enviarse` : ''}`}</small></span></span><i class="luz ${linea === 'ok' ? '' : 'sin'}" aria-hidden="true"></i><div class="sb"><button class="sbtn o" data-a="r_op">${ic('sliders-horizontal')}<span>Opciones</span></button></div>`;

  /* opciones: equipo, clave, copia */
  const ERR = { CLAVE: 'La clave no es correcta.', ESPERA: 'Demasiados intentos. Espere 15 minutos y pruebe otra vez.', PAUSADO: 'Su sistema está en pausa. Escríbanos para activarlo.', CORTA: 'La clave debe tener 8 letras o números como mínimo.', IGUAL: 'Escriba una clave distinta a la anterior.', USUARIO: 'El usuario lleva de 3 a 30 letras o números, sin espacios ni tildes.', EXISTE: 'Ya hay alguien con ese usuario.', TOPE: 'Llegó al máximo de 10 usuarios.', RED: 'No hay internet en este momento. Pruebe otra vez.' };
  const err = m => ERR[m] || 'No se pudo. Pruebe otra vez.'; let nota = '', equipo = [];
  const campo = (t, n, x = '') => `<label class="f">${t}<input name="${n}" required ${x}></label>`;
  const opVista = () => ({ t: 'Opciones', s: `${esc(yo.nombre)}, ${yo.rol === 'dueno' ? 'dueño' : 'empleado'}`, h: `${nota ? `<p class="note">${nota}</p>` : ''}${yo.rol === 'dueno' ? `<button class="btn" data-a="r_equipo">${ic('users')} Personas que usan el sistema</button><button class="btn" data-a="r_copia">${ic('package')} Descargar una copia de mis datos</button>` : ''}<button class="btn" data-a="r_clave">${ic('key-round')} Cambiar mi clave</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/51986788274?text=${encodeURIComponent('Hola, necesito ayuda con mi sistema (' + slug + ').')}">${ic('message-circle')} Pedir ayuda</a><button class="btn" data-a="r_salir">Salir de este equipo</button>` });
  const eqVista = () => ({ t: 'Personas que usan el sistema', h: `${nota ? `<p class="note">${nota}</p>` : ''}<ul class="list">${equipo.map(u => `<li><div class="g"><b>${esc(u.nombre)}</b><div class="mut sm">${esc(u.usuario)}, ${u.rol === 'dueno' ? 'dueño' : u.activo ? 'empleado' : 'sin acceso'}</div></div>${u.rol === 'dueno' ? '' : `<button class="btn s" data-a="r_nclave" data-v="${esc(u.usuario)}">Nueva clave</button><button class="btn s" data-a="r_act" data-v="${esc(u.usuario)}|${!u.activo}">${u.activo ? 'Quitar acceso' : 'Dar acceso'}</button>`}</li>`).join('')}</ul><form data-f="r_nuevo"><h2>Agregar a alguien</h2>${campo('Nombre', 'nombre', 'maxlength="40"')}${campo('Usuario', 'usuario', 'maxlength="30" autocapitalize="none" autocomplete="off"')}${campo('Clave para entrar la primera vez', 'clave', 'minlength="8" autocomplete="off"')}<button class="btn p">Agregar</button></form>` });
  const equipoRpc = async p => { try { const r = await rpc('ms_equipo', { p_token: token, p }); if (r.error) { nota = err(r.error); return false } equipo = r.usuarios; nota = ''; return true } catch (e) { nota = err(e.message); return false } };
  const baja = (n, t, tipo) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: tipo })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) };
  const celda = v => { let t = String(v ?? ''); if (/^[=+\-@\t]/.test(t) && isNaN(t)) t = "'" + t; return /[";\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t };
  const csv = c => { const D = yo.ficha.datos[c]; return '\ufeff' + [D.campos.map(x => celda(x.t)).join(';'), ...S[c].map(f => D.campos.map(x => celda(NUM.includes(x.tipo) ? String(f[x.k]).replace('.', ',') : f[x.k])).join(';'))].join('\r\n') };
  /* pegar una lista copiada de Excel: mismas columnas, en el mismo orden */
  const fechaDe = t => { const m = t.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/); return m ? `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : /^\d{4}-\d\d-\d\d$/.test(t) ? t : '' };
  const numDe = t => { let x = t.replace(/[^\d.,-]/g, ''); if (/,\d{1,2}$/.test(x)) x = x.replace(/\./g, '').replace(',', '.'); else x = x.replace(/,/g, ''); return K.r2(parseFloat(x) || 0) };
  const leer = (c, t) => { const C = yo.ficha.datos[c].campos, L = t.replace(/\r/g, '').split('\n').filter(x => x.trim()).map(l => l.split('\t').map(x => x.trim())); if (L.length && L[0][0].toLowerCase() === C[0].t.toLowerCase()) L.shift(); return L.slice(0, 2000).filter(l => l[0]).map(l => Object.fromEntries(C.map((x, i) => [x.k, NUM.includes(x.tipo) ? numDe(l[i] || '') : ['fecha', 'vence'].includes(x.tipo) ? fechaDe(l[i] || '') : x.tipo === 'estado' && x.op && x.op.length ? x.op.find(o => String(o).toLowerCase() === (l[i] || '').toLowerCase()) || x.op[0] : (l[i] || '').slice(0, 300)]))) };

  const acciones = {
    r_op: () => { nota = ''; K.modal(opVista) },
    r_equipo: async () => { nota = ''; await equipoRpc({}); K.modal(eqVista) },
    r_act: async v => { const [usuario, a] = v.split('|'); await equipoRpc({ que: 'activar', usuario, activo: a }); K.refrescar() },
    r_nclave: u => K.modal(() => ({ t: 'Nueva clave para ' + esc(u), h: `<form data-f="r_nclave"><input type="hidden" name="usuario" value="${esc(u)}">${campo('Clave nueva', 'clave', 'minlength="8" autocomplete="off"')}<p class="mut">Al entrar, la persona elegirá la suya.</p><button class="btn p xl">Guardar</button></form>` })),
    r_clave: () => K.modal(() => ({ t: 'Cambiar mi clave', h: `${nota ? `<p class="err">${nota}</p>` : ''}<form data-f="r_clave">${campo('Clave actual', 'vieja', 'type="password" autocomplete="current-password"')}${campo('Clave nueva', 'nueva', 'type="password" minlength="8" autocomplete="new-password"')}<button class="btn p xl">Cambiar</button></form>` })),
    r_copia: () => { Object.keys(yo.ficha.datos).forEach((c, i) => setTimeout(() => baja(`${slug}-${c}-${K.dia()}.csv`, csv(c), 'text/csv'), i * 400)); K.toast('Se descargan sus listas. Se abren con Excel') },
    r_csv: c => baja(`${slug}-${c}-${K.dia()}.csv`, csv(c), 'text/csv'),
    r_pega: c => K.modal({ t: 'Traer una lista de Excel', h: `<p>Copie en Excel las filas con estas columnas, en este orden, y péguelas aquí:</p><p class="note">${yo.ficha.datos[c].campos.map(x => esc(x.t)).join(' | ')}</p><form data-f="r_pega"><input type="hidden" name="c" value="${c}"><label class="f">Filas copiadas<textarea name="t" rows="7" required></textarea></label><button class="btn p xl">Revisar</button></form>` }),
    r_salir: () => { if (cola.length) return K.toast('Hay cambios por enviar. Conéctese a internet antes de salir'); K.confirmar('Salir de este equipo', 'Sus datos siguen guardados. Para volver a entrar necesitará su usuario y su clave.', 'Salir', async () => { rpc('ms_salir', { p_token: token }).catch(() => { }); guardaToken(null); clearTimeout(tg); await tx('estado', 'readwrite', o => o.clear()); location.reload() }) }
  };
  const formularios = {
    r_nuevo: async o => { const n = await equipoRpc({ que: 'crear', ...o }); if (n) nota = `Listo. ${esc(o.nombre)} entra con el usuario <b>${esc(o.usuario.trim().toLowerCase())}</b> y la clave que usted escribió.`; K.refrescar() },
    r_nclave: async o => { if (await equipoRpc({ que: 'clave', ...o })) nota = `La clave de ${esc(o.usuario)} ya cambió.`; K.modal(eqVista) },
    r_clave: async o => { try { const r = await rpc('ms_clave', { p_token: token, p_vieja: o.vieja, p_nueva: o.nueva }); nota = r.error ? err(r.error) : ''; if (!r.error) { K.cerrar(); return K.toast('Su clave cambió') } } catch (e) { nota = err(e.message) } K.refrescar() },
    r_pega: o => { const L = leer(o.c, o.t), C = yo.ficha.datos[o.c].campos.slice(0, 4); if (!L.length) return K.toast('No encontramos filas. Copie desde Excel y pegue otra vez'); K.confirmar(`Se agregarán ${L.length}`, `<span class="mut">Así se leyeron las primeras:</span></p><div class="tw"><table class="fija"><thead><tr>${C.map(x => `<th>${esc(x.t)}</th>`).join('')}</tr></thead><tbody>${L.slice(0, 4).map(f => `<tr>${C.map(x => `<td>${esc(f[x.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>`, 'Agregar todo', () => { L.reverse().forEach(f => S[o.c].unshift({ id: S._n++, ...f, h: [{ t: 'Traído de Excel', f: Date.now() }] })); K.ok(); K.toast('Lista agregada') }) }
  };
  const pieLista = c => yo.rol === 'dueno' ? `<div class="row" style="margin-top:16px"><button class="btn s" data-a="r_pega" data-v="${c}">Traer de Excel</button><button class="btn s" data-a="r_csv" data-v="${c}">Descargar para Excel</button></div>` : '';

  /* entrada */
  const caja = h => { yo && document.querySelectorAll('.strip,.app,#dlg,.toast,#print').forEach(e => e.remove()); let e = document.getElementById('puerta'); if (!e) { e = document.createElement('div'); e.id = 'puerta'; document.body.append(e) } e.innerHTML = `<div class="box">${h}</div>`; return e };
  const aviso = (t, p) => caja(`<h1>${t}</h1><p class="mut">${p}</p><a class="btn p" href="https://wa.me/51986788274?text=${encodeURIComponent('Hola, necesito ayuda con mi sistema (' + slug + ').')}">Escribir por WhatsApp</a>`);
  async function entrar(msj = '') {
    let p = null; try { p = await rpc('ms_portada', { p_slug: slug }) } catch (e) { msj = err('RED') } if (!p && !msj) return aviso('No encontramos ese sistema', 'Revise que la dirección esté completa.');
    if (p && /^#[0-9a-f]{6}$/i.test(p.color || '')) document.documentElement.style.setProperty('--pri', p.color);
    const e = caja(`<h1>${esc(p ? p.negocio : 'Su sistema')}</h1><p class="${msj ? 'note' : 'mut'}" id="pm">${msj || 'Escriba su usuario y su clave.'}</p><form>${campo('Usuario', 'u', 'autocapitalize="none" autocomplete="username" maxlength="30"')}${campo('Clave', 'c', 'type="password" autocomplete="current-password" maxlength="72"')}<button class="btn p xl w">Entrar</button></form>`);
    e.querySelector('form').onsubmit = async ev => { ev.preventDefault(); const o = Object.fromEntries(new FormData(ev.target)), b = ev.target.querySelector('button'); b.disabled = true; let r; try { r = await rpc('ms_entrar', { p_slug: slug, p_usuario: o.u, p_clave: o.c }) } catch (x) { r = { error: x.message } } b.disabled = false; if (r.error) { const m = e.querySelector('#pm'); m.className = 'err'; m.textContent = r.error === 'CLAVE' ? 'El usuario o la clave no son correctos.' : err(r.error); return } guardaToken(r.token); if (r.cambiar) primera(o.c); else location.reload() };
  }
  function primera(vieja) {
    const e = caja(`<h1>Elija su clave</h1><p class="mut" id="pm">Es la primera vez que entra. Escriba una clave que solo usted sepa, de 8 letras o números como mínimo.</p><form>${campo('Clave nueva', 'a', 'type="password" minlength="8" autocomplete="new-password"')}${campo('Otra vez', 'b', 'type="password" minlength="8" autocomplete="new-password"')}<button class="btn p xl w">Guardar y entrar</button></form>`);
    e.querySelector('form').onsubmit = async ev => { ev.preventDefault(); const o = Object.fromEntries(new FormData(ev.target)), m = e.querySelector('#pm'), mal = t => { m.className = 'err'; m.textContent = t }; if (o.a !== o.b) return mal('Las dos claves no son iguales.'); try { const r = await rpc('ms_clave', { p_token: token, p_vieja: vieja, p_nueva: o.a }); if (r.error) return mal(err(r.error)); location.reload() } catch (x) { mal(err(x.message)) } };
  }
  async function abrir() {
    if (!slug) return aviso('Falta la dirección de su sistema', 'Abra el enlace que le enviamos.');
    if (!CONFIG.url) return aviso('Muy pronto', 'Estamos preparando su sistema.');
    await abre(); if (navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => { });
    if (!token) return entrar();
    const m = await tx('estado', 'readonly', o => o.get('e')).catch(() => null); cola = ((await tx('cola', 'readonly', o => o.getAll()).catch(() => null)) || []).sort((a, b) => a.n - b.n);
    try { const r = await rpc('ms_yo', { p_token: token }); if (r.cambiar) { guardaToken(null); return entrar() } yo = r } catch (e) { if (e.message === 'SESION') { guardaToken(null); return entrar() } if (e.message === 'PAUSADO') return aviso('Su sistema está en pausa', 'Escríbanos y lo volvemos a activar. Sus datos están guardados.'); if (!m) return aviso('No hay internet', 'La primera vez hace falta conexión. Conéctese y vuelva a abrir.'); yo = m.yo; linea = 'sin' }
    const oc = yo.rol === 'dueno' ? [] : yo.ficha.dueno || [];   /* listas que solo ve el dueño */
    yo.ficha.vistas = yo.ficha.vistas.filter(v => v.tipo !== 'chat' && !oc.includes(v.de) && !(v.tipo === 'panel' && [...(v.cifras || []), ...(v.graficos || []), ...(v.avisos || []), v.balance && v.balance.entra, v.balance && v.balance.sale].some(q => q && (oc.includes(q.de) || q.menos && oc.includes(q.menos.de)))));
    if (m && m.yo.usuario === yo.usuario) { sombra = m.sombra; hasta = m.hasta }
    /* lo que quedó sin enviar y no alcanzó a entrar en la memoria se verá apenas se envíe */
    armar(); const f = clon(yo.ficha); f.id = slug;
    Motor.abrir(f, { estado: S, guardar, borrar, franja, acciones, formularios, pieLista, dueno: yo.rol === 'dueno' });
    document.getElementById('puerta')?.remove(); sincronizar();
    setInterval(() => { if (document.visibilityState === 'visible') sincronizar() }, 15000); addEventListener('online', sincronizar); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar() });
    addEventListener('beforeunload', e => { if (cola.length && linea === 'ok') e.preventDefault() });
  }
  return { abrir };
})();
Real.abrir();
