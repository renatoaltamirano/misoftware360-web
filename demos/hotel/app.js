const { esc, sol, num, ic, r2 } = K;
const TIPO = { Simple: { p: 90, f: 'matrimonial', c: 1 }, Matrimonial: { p: 150, f: 'matrimonial', c: 2 }, Doble: { p: 140, f: 'doble', c: 2 }, Familiar: { p: 210, f: 'familiar', c: 4 }, Suite: { p: 280, f: 'suite', c: 2 } };
const EXTRA = [['Agua', 4], ['Desayuno', 18], ['Lavandería', 15], ['Frigobar', 12], ['Cochera', 20], ['Taxi al terminal', 25]];
const CANAL = ['WhatsApp', 'Llamada', 'Página web', 'En recepción'];
let filtro = 'Todas', busca = '', ini = -2;

function semilla() {
  const h = [[101, 'Simple'], [102, 'Matrimonial'], [103, 'Doble'], [104, 'Matrimonial'], [105, 'Simple'], [201, 'Doble'], [202, 'Matrimonial'], [203, 'Familiar'], [204, 'Matrimonial'], [205, 'Suite'], [301, 'Simple'], [302, 'Doble'], [303, 'Matrimonial'], [304, 'Familiar'], [305, 'Suite']]
    .map(([n, tipo]) => ({ n, tipo, est: n === 104 ? 'limpieza' : n === 302 ? 'mantenimiento' : 'lista' }));
  const R = [[101, 'Rosa Quispe', -1, 3, 'h', 3, 90], [102, 'Luis Paredes', 1, 2, 'r', 0, 100], [103, 'Teresa Aquino', -2, 2, 'h', 1, 140], [104, 'Andrea Salas', 0, 3, 'r', 0, 150], [105, 'Óscar Medrano', 2, 2, 'r', 1, 50], [201, 'Marco Huamán', -2, 5, 'h', 1, 280], [202, 'Kevin Rojas', 0, 1, 'r', 0, 0], [203, 'Familia Benavides', -1, 4, 'h', 2, 420], [204, 'Diana Ríos', 3, 2, 'r', 0, 150], [205, 'Claire Dubois', -2, 5, 'h', 2, 560], [301, 'Héctor Luna', 5, 3, 'r', 1, 90], [303, 'Jorge Medina', -1, 1, 'h', 0, 0], [304, 'Familia Ortega', 2, 4, 'r', 2, 210], [305, 'Patricia León', 0, 2, 'r', 0, 280], [102, 'Silvia Campos', 5, 3, 'r', 2, 0], [204, 'Raúl Espinoza', 7, 2, 'r', 0, 0], [201, 'Grupo Mirador', 6, 3, 'r', 1, 200]];
  const reservas = R.map(([hab, hu, d, noches, e, c, ad], i) => ({ id: 710 + i, hab, hu, doc: String(40215300 + i * 731597).slice(0, 8), tel: '', desde: K.dia(d), noches, est: e === 'h' ? 'hospedado' : 'reservada', canal: CANAL[c], adel: ad, tarifa: TIPO[h.find(x => x.n === hab).tipo].p, ext: e === 'h' ? [[['Desayuno', 18]], [['Agua', 4], ['Desayuno', 18], ['Lavandería', 15]], [['Frigobar', 12]], []][i % 4] : [] }));
  const caja = [['Adelanto de Andrea Salas', 150, 'Yape'], ['Salida de Nora Vidal, hab. 104', 318, 'Tarjeta'], ['Adelanto de Patricia León', 280, 'Plin'], ['Salida de Iván Cueto, hab. 202', 154, 'Efectivo'], ['Cochera', 20, 'Efectivo']].map(([c, m, k], i) => ({ c, m, k, t: K.tHoy(i, 5) }));
  return { h, reservas, caja, nr: 740, previos: [1180, 940, 1325, 1460, 1890, 1705] };
}
const hab = n => K.s.h.find(x => x.n === +n), fin = r => K.mas(r.desde, r.noches), res = id => K.s.reservas.find(r => r.id === +id);
const en = n => K.s.reservas.find(r => r.hab === n && r.est === 'hospedado');
const llega = n => K.s.reservas.find(r => r.hab === n && r.est === 'reservada' && r.desde === K.dia());
const cuenta = r => { const e = r.ext.reduce((a, x) => a + x[1], 0); return { n: r.noches * r.tarifa, e, t: r.noches * r.tarifa + e, s: r.noches * r.tarifa + e - r.adel } };
const cruza = (n, d, k, no) => K.s.reservas.find(r => r.hab === +n && r.id !== no && r.est !== 'salio' && r.desde < K.mas(d, k) && fin(r) > d);
const estado = x => en(x.n) ? 'ocupada' : x.est === 'lista' ? 'libre' : x.est;
const TX = { ocupada: ['oc', 'Ocupada'], libre: ['', 'Libre'], limpieza: ['li', 'En limpieza'], mantenimiento: ['ma', 'En reparación'] };
const noches = n => K.plural(n, 'noche', 'noches');

const llaves = () => {
  const H = K.s.h, oc = H.filter(x => en(x.n)).length, hoy = K.dia(), lle = K.s.reservas.filter(r => r.est === 'reservada' && r.desde === hoy), sal = K.s.reservas.filter(r => r.est === 'hospedado' && fin(r) <= hoy);
  return `<div class="hd"><div><h1>Recepción</h1><p class="sub">${K.fechaL(hoy)}</p></div><button class="btn p" data-a="nueva">${ic('calendar-plus')} Nueva reserva</button></div>
  <div class="hoy"><section class="foto"><div><div class="big">${Math.round(oc / H.length * 100)} %</div><p style="font-size:18px">de ocupación, ${oc} de ${H.length} habitaciones</p></div><div class="meter"><i style="width:${oc / H.length * 100}%"></i></div></section>
  <section class="box"><h2>Llegan hoy</h2>${lle.length ? `<ul class="list">${lle.map(r => `<li><div class="g"><b>${esc(r.hu)}</b><div class="mut sm">Habitación ${r.hab}, ${noches(r.noches)}</div></div><button class="btn s" data-a="ingreso" data-v="${r.id}">Registrar ingreso</button></li>`).join('')}</ul>` : '<p class="mut">Ya ingresaron todos los de hoy.</p>'}</section>
  <section class="box"><h2>Salen hoy</h2>${sal.length ? `<ul class="list">${sal.map(r => `<li><div class="g"><b>${esc(r.hu)}</b><div class="mut sm">Habitación ${r.hab}, debe ${sol(cuenta(r).s)}</div></div><button class="btn s" data-a="hab" data-v="${r.hab}">Ver cuenta</button></li>`).join('')}</ul>` : '<p class="mut">No quedan salidas para hoy.</p>'}</section></div>
  <h2 style="margin-bottom:12px">Tablero de llaves</h2><div class="tab">${[1, 2, 3].map(p => `<div class="piso"><p>Piso ${p}</p>${H.filter(x => Math.floor(x.n / 100) === p).map(x => { const e = estado(x), r = en(x.n), l = llega(x.n); return `<button class="lla ${TX[e][0]}" data-a="hab" data-v="${x.n}"><span><b>${x.n}</b>${x.tipo}<em>${r ? esc(r.hu) : e === 'libre' && l ? 'Llega hoy' : TX[e][1]}</em></span></button>` }).join('')}</div>`).join('')}</div>
  <div class="ley"><span><i style="background:#f3cf73"></i>Libre</span><span><i style="background:#0c3c46"></i>Ocupada</span><span><i style="background:#ffc4dc"></i>En limpieza</span><span><i style="background:#c9ced3"></i>En reparación</span></div>`;
};
const calendario = () => {
  const D = Array.from({ length: 14 }, (_, i) => K.dia(ini + i)), f0 = D[0], f1 = K.mas(D[13], 1);
  let g = `<div class="h" style="grid-row:1;grid-column:1"><small>Habitación</small></div>` + D.map((d, i) => `<div class="d ${d === K.dia() ? 't' : ''}" style="grid-row:1;grid-column:${i + 2}">${K.semana(d)}<b>${d.slice(8) * 1}</b></div>`).join('');
  K.s.h.forEach((x, j) => {
    g += `<div class="h" style="grid-row:${j + 2};grid-column:1">${x.n}<small>${x.tipo}</small></div>` + D.map((d, i) => `<button class="c ${[0, 6].includes(new Date(d + 'T12:00').getDay()) ? 'f' : ''}" style="grid-row:${j + 2};grid-column:${i + 2}" data-a="nueva" data-v="${x.n}|${d}" aria-label="Reservar la ${x.n} el ${K.fecha(d)}"></button>`).join('');
    K.s.reservas.filter(r => r.hab === x.n && r.est !== 'salio' && r.desde < f1 && fin(r) > f0).forEach(r => { const a = Math.max(0, K.entre(f0, r.desde)), b = Math.min(14, K.entre(f0, fin(r))); g += `<button class="res ${r.est === 'hospedado' ? 'oc' : ''}" style="grid-row:${j + 2};grid-column:${a + 2}/${b + 2}" data-a="det" data-v="${r.id}">${esc(r.hu)}</button>` });
  });
  return `<div class="hd"><div><h1>Calendario</h1><p class="sub">Toque un día libre para reservar. Toque un nombre para ver su reserva.</p></div><div class="row"><button class="btn" data-a="mover" data-v="-7">${ic('chevron-left')} Semana anterior</button><button class="btn" data-a="mover" data-v="7">Semana siguiente ${ic('chevron-right')}</button></div></div>
  <div class="cal"><div class="cg">${g}</div></div><div class="ley"><span><i style="background:#0c3c46"></i>Hospedado</span><span><i style="background:#d5e8eb;border-left:4px solid #2b8291"></i>Reservado</span></div>`;
};
const filas = () => {
  const hoy = K.dia(), F = { Todas: () => 1, 'Llegan hoy': r => r.est === 'reservada' && r.desde === hoy, Hospedados: r => r.est === 'hospedado', Próximas: r => r.est === 'reservada' && r.desde > hoy, Anteriores: r => r.est === 'salio' };
  const L = K.s.reservas.filter(F[filtro]).filter(r => (r.hu + r.hab + r.doc).toLowerCase().includes(busca.toLowerCase())).sort((a, b) => a.desde.localeCompare(b.desde));
  const T = { hospedado: ['ok', 'Hospedado'], reservada: ['', 'Reservada'], salio: ['n', 'Ya salió'] };
  return L.length ? `<div class="tw"><table><thead><tr><th>Huésped</th><th>Hab.</th><th>Estadía</th><th>Estado</th><th class="r">Por cobrar</th><th></th></tr></thead>${L.map(r => `<tr><td><b>${esc(r.hu)}</b><div class="mut sm">${r.canal}</div></td><td>${r.hab}</td><td class="nw">${K.fecha(r.desde)} al ${K.fecha(fin(r))}</td><td><span class="tag ${T[r.est][0]}">${T[r.est][1]}</span></td><td class="r b nw">${r.est === 'salio' ? sol(0) : sol(cuenta(r).s)}</td><td class="r"><button class="btn s" data-a="det" data-v="${r.id}">Ver</button></td></tr>`).join('')}</table></div>` : '<p class="empty">No hay reservas con ese filtro.</p>';
};
const reservas = () => `<div class="hd"><div><h1>Reservas</h1><p class="sub">Todas las reservas en un solo lugar, lleguen por donde lleguen.</p></div><button class="btn p" data-a="nueva">${ic('calendar-plus')} Nueva reserva</button></div>
  <section class="box"><div class="row" style="margin-bottom:16px"><label style="flex:1 1 240px"><span class="sr">Buscar</span><input id="bus" data-i="bus" value="${esc(busca)}" placeholder="Buscar por nombre, documento o habitación"></label>${K.seg('fil', ['Todas', 'Llegan hoy', 'Hospedados', 'Próximas', 'Anteriores'], filtro)}</div><div id="filas">${filas()}</div></section>`;
const caja = () => {
  const T = K.s.caja.reduce((a, x) => a + x.m, 0), por = {}, D = Array.from({ length: 10 }, (_, i) => K.dia(i)); K.s.caja.forEach(x => por[x.k] = (por[x.k] || 0) + x.m);
  const oc = D.map(d => ({ l: d === K.dia() ? 'Hoy' : K.semana(d), t: K.fecha(d), v: K.s.reservas.filter(r => r.est !== 'salio' && r.desde <= d && fin(r) > d).length }));
  const sem = [...K.s.previos.map((v, i) => ({ v, l: K.semana(K.dia(i - 6)), t: K.fecha(K.dia(i - 6)) })), { v: T, l: 'Hoy' }];
  return `<div class="hd"><div><h1>Caja y reportes</h1><p class="sub">${K.fechaL(K.dia())}</p></div></div>
  <div class="cols c2"><section class="box"><span class="mut">Ingresos de hoy</span><div class="big">${sol(T)}</div>${K.barras(sem, v => 'S/ ' + num(v, 0))}</section><section class="box"><h2>Habitaciones ocupadas en los próximos 10 días</h2><p class="mut">De un total de ${K.s.h.length}. Los días bajos son buenos para una promoción.</p>${K.barras(oc, v => K.plural(v, 'hab.', 'hab.'))}</section>
  <section class="box"><h2>Movimientos de hoy</h2><ul class="list">${[...K.s.caja].reverse().map(x => `<li><div class="g"><b>${esc(x.c)}</b><div class="mut sm">${K.hora(x.t)}, ${x.k}</div></div><b class="nw">${sol(x.m)}</b></li>`).join('')}</ul></section><section class="box"><h2>Cómo pagaron</h2>${K.hbar(Object.entries(por).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l, v })))}</section></div>`;
};
/* ventanas */
const verHab = n => () => {
  const x = hab(n), e = estado(x), r = en(x.n), l = llega(x.n), T = TIPO[x.tipo];
  const cab = `<div class="hab"><img src="img/${T.f}.webp" alt="Habitación ${x.tipo.toLowerCase()}"><div><span class="tag ${{ libre: 'ok', limpieza: 'warn', mantenimiento: 'n' }[e] || ''}">${TX[e][1]}</span><p style="margin-top:8px"><b style="font-size:20px">${sol(T.p)}</b> por noche</p><p class="mut">Hasta ${K.plural(T.c, 'persona', 'personas')}</p></div></div>`;
  if (r) {
    const c = cuenta(r); return {
      t: `Habitación ${x.n}`, s: `${esc(r.hu)}, del ${K.fecha(r.desde)} al ${K.fecha(fin(r))}`, h: `<div><p class="b" style="margin-bottom:8px">Agregar consumo</p><div class="ext">${EXTRA.map(([n2, p], i) => `<button class="btn s" data-a="extra" data-v="${r.id}|${i}">${n2}<span class="mut">S/ ${p}</span></button>`).join('')}</div></div>
      <div class="kv"><div><span>${noches(r.noches)} a ${sol(r.tarifa)}</span><b>${sol(c.n)}</b></div>${r.ext.map((y, i) => `<div><span>${y[0]} <button class="mut sm" style="text-decoration:underline;padding:4px" data-a="quita" data-v="${r.id}|${i}">Quitar</button></span><b>${sol(y[1])}</b></div>`).join('')}<div><span>Adelanto recibido</span><b>${sol(-r.adel)}</b></div><div class="t"><span>Por cobrar</span><span>${sol(c.s)}</span></div></div>
      <button class="btn p w xl" data-a="salida" data-v="${r.id}">Registrar salida y cobrar</button><button class="btn w" data-a="otra" data-v="${r.id}">Agregar una noche más</button>`
    };
  }
  const acc = e === 'limpieza' ? `<button class="btn p w xl" data-a="lista" data-v="${x.n}">${ic('sparkles')} Ya está limpia</button>` : e === 'mantenimiento' ? `<button class="btn p w xl" data-a="lista" data-v="${x.n}">Reparación terminada, habilitar</button>` : `${l ? `<button class="btn p w xl" data-a="ingreso" data-v="${l.id}">Registrar ingreso de ${esc(l.hu)}</button>` : `<button class="btn p w xl" data-a="nueva" data-v="${x.n}|${K.dia()}">Reservar esta habitación</button>`}<button class="btn w" data-a="reparar" data-v="${x.n}">Enviar a reparación</button>`;
  return { t: `Habitación ${x.n}`, s: x.tipo, h: cab + (l && e !== 'libre' ? `<p class="note">Hoy llega ${esc(l.hu)}. Déjela lista antes de su ingreso.</p>` : '') + acc };
};
const verRes = id => () => {
  const r = res(id), c = cuenta(r), txt = `Hola ${r.hu}, su reserva en ${K.neg()} está confirmada.\nHabitación ${hab(r.hab).tipo.toLowerCase()}\nIngreso: ${K.fechaL(r.desde)}\nSalida: ${K.fechaL(fin(r))}\nTotal: S/ ${num(c.t)}\nAdelanto: S/ ${num(r.adel)}`;
  return {
    t: esc(r.hu), s: `Reserva N.º ${r.id}. Canal: ${r.canal}`, h: `<div class="kv"><div><span>Habitación</span><b>${r.hab}, ${hab(r.hab).tipo.toLowerCase()}</b></div><div><span>Ingreso</span><b>${K.fechaL(r.desde)}</b></div><div><span>Salida</span><b>${K.fechaL(fin(r))}</b></div><div><span>Total</span><b>${sol(c.t)}</b></div><div><span>Adelanto</span><b>${sol(r.adel)}</b></div><div class="t"><span>Por cobrar</span><span>${r.est === 'salio' ? sol(0) : sol(c.s)}</span></div></div>
    ${r.est === 'reservada' ? `<a class="btn w" target="_blank" rel="noopener" href="${K.compartir(txt)}">${ic('message-circle')} Enviar confirmación por WhatsApp</a><div class="f2"><button class="btn d" data-a="anular" data-v="${r.id}">Anular reserva</button><button class="btn p" data-a="ingreso" data-v="${r.id}" ${r.desde > K.dia() ? 'disabled' : ''}>Registrar ingreso</button></div>${r.desde > K.dia() ? `<p class="mut sm">El ingreso se habilita el ${K.fecha(r.desde, { day: 'numeric', month: 'long' })}.</p>` : ''}` : r.est === 'hospedado' ? `<button class="btn p w" data-a="hab" data-v="${r.hab}">Ver cuenta de la habitación</button>` : ''}`
  };
};
let nv;
const verNueva = () => {
  const x = hab(nv.hab), cr = cruza(nv.hab, nv.desde, nv.noches), lib = cr ? K.s.h.filter(y => y.est !== 'mantenimiento' && !cruza(y.n, nv.desde, nv.noches)) : [];
  return {
    t: 'Nueva reserva', h: `<form data-f="reserva"><label class="f">Nombre del huésped<input id="rn" name="hu" data-i="rn" required maxlength="50" value="${esc(nv.hu)}" autocomplete="off"></label>
    <div class="f2"><label class="f">Habitación<select id="rh" data-c="rh">${K.s.h.map(y => `<option value="${y.n}" ${y.n === +nv.hab ? 'selected' : ''}>${y.n}, ${y.tipo.toLowerCase()}, S/ ${TIPO[y.tipo].p}</option>`).join('')}</select></label><label class="f">Reservó por<select id="rc" data-c="rc">${CANAL.map(c => `<option ${c === nv.canal ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="f">Día de ingreso<input id="rd" type="date" data-c="rd" value="${nv.desde}" min="${K.dia()}" required></label><div class="f">Noches<div>${K.step('rk', 'x', nv.noches)}</div></div></div>
    <label class="f">Adelanto en soles<input id="ra" data-i="ra" inputmode="decimal" value="${esc(nv.adel)}" placeholder="0.00"></label>
    ${cr ? `<div class="err">La ${nv.hab} ya está ocupada en esas fechas por ${esc(cr.hu)}.${lib.length ? ' Elija una libre:' : ' No queda ninguna libre en esas fechas.'}</div>${lib.length ? `<div class="seg">${lib.slice(0, 6).map(y => `<button type="button" data-a="elige" data-v="${y.n}">${y.n}, ${y.tipo.toLowerCase()}</button>`).join('')}</div>` : ''}` : `<div class="note row sp"><span>${noches(nv.noches)}, sale el ${K.fecha(K.mas(nv.desde, nv.noches))}</span><b style="font-size:20px">${sol(TIPO[x.tipo].p * nv.noches)}</b></div>`}
    <button class="btn p xl" ${cr ? 'disabled' : ''}>Guardar reserva</button></form>`
  };
};
const mov = (c, m, k) => { if (m > 0) K.s.caja.push({ c, m, k, t: Date.now() }) };

K.app({
  id: 'hotel', negocio: 'Casa Qinti', giro: 'hotel', nav: 'side', semilla,
  logo: '<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#ff8dbb"/><path d="M5 13l12 5c2-6 6-9 12-9 3 0 5 2 5 5 0 9-6 15-14 16l-7 5 2-8c-5-3-8-8-10-14Z" fill="#0c3c46"/><circle cx="29" cy="14" r="1.7" fill="#fff"/></svg>',
  fin: 'Recepción, reservas y caja al día, sin cuaderno.',
  pasos: [{ id: 'limpia', t: 'Toque la llave 104 y márquela como limpia.', v: 'llaves' }, { id: 'ingreso', t: 'Registre el ingreso de alguien que llega hoy.', v: 'llaves' }, { id: 'reserva', t: 'En el calendario, toque un día libre y reserve.', v: 'calendario' }, { id: 'salida', t: 'Cobre la salida de la habitación 303.', v: 'llaves' }],
  vistas: { llaves: { t: 'Recepción', i: 'key-round', r: llaves }, calendario: { t: 'Calendario', i: 'calendar-days', r: calendario }, reservas: { t: 'Reservas', i: 'users', r: reservas }, caja: { t: 'Caja', i: 'wallet', r: caja } },
  acciones: {
    hab: n => K.modal(verHab(n)), det: id => K.modal(verRes(id)),
    mover: v => { ini += +v; K.pintar() }, fil: v => { filtro = v; K.pintar() },
    lista: n => { hab(n).est = 'lista'; K.cerrar(); K.ok(); K.paso('limpia'); K.toast(`La ${n} está lista para recibir huéspedes`) },
    reparar: n => { hab(n).est = 'mantenimiento'; K.cerrar(); K.ok(); K.toast(`La ${n} quedó en reparación`) },
    ingreso: id => { const r = res(id), x = hab(r.hab), o = en(r.hab); if (o) { K.modal(verHab(r.hab)); return K.toast(`Primero registre la salida de ${o.hu}`) } if (x.est !== 'lista') { K.modal(verHab(r.hab)); return K.toast('Primero marque la habitación como lista') } r.est = 'hospedado'; K.cerrar(); K.ok(); K.paso('ingreso'); K.toast(`${r.hu} ya está en la ${r.hab}`) },
    extra: v => { const [id, i] = v.split('|'); res(id).ext.push([...EXTRA[i]]); K.ok() },
    quita: v => { const [id, i] = v.split('|'); res(id).ext.splice(i, 1); K.ok() },
    otra: id => { const r = res(id), c = cruza(r.hab, r.desde, r.noches + 1, r.id); if (c) return K.toast(`No se puede: la reservó ${c.hu}`); r.noches++; K.ok(); K.toast(`Ahora sale el ${K.fecha(fin(r))}`) },
    salida: id => {
      const r = res(id), c = cuenta(r), fn = (medio, o) => {
        r.est = 'salio'; if (fin(r) > K.dia()) r.noches = Math.max(1, K.entre(r.desde, K.dia())); hab(r.hab).est = 'limpieza'; mov(`Salida de ${r.hu}, hab. ${r.hab}`, c.s, medio); K.ok(); K.paso('salida');
        K.recibo({ cab: 'Salida registrada', titulo: 'Estadía N.º ' + r.id, datos: [['Huésped', r.hu], ['Habitación', r.hab]], items: [[`Alojamiento, ${noches(c.n / r.tarifa)}`, sol(c.n)], ...r.ext.map(x => [x[0], sol(x[1])])], pie: [['Adelanto', sol(-r.adel)], ['Pago', medio], ...(medio === 'Efectivo' && o && o.rec ? [['Vuelto', sol(r2(o.rec - o.total))]] : [])], total: sol(c.s) })
      };
      c.s > 0 ? K.cobrar({ titulo: `Cobrar habitación ${r.hab}`, total: c.s, detalle: esc(r.hu), ok: fn }) : fn('Ya pagado')
    },
    anular: id => { const r = res(id); K.confirmar('¿Anular esta reserva?', `La habitación ${r.hab} quedará libre en esas fechas.`, 'Sí, anular', () => { K.s.reservas = K.s.reservas.filter(x => x !== r); K.ok(); K.toast('Reserva anulada') }) },
    nueva: v => { const [h, d] = (v || '').split('|'); if (d && d < K.dia()) return K.toast('Ese día ya pasó, elija de hoy en adelante'); const lib = K.s.h.find(x => x.est !== 'mantenimiento' && !cruza(x.n, K.dia(), 1)); nv = { hab: +h || (lib || K.s.h[0]).n, desde: d || K.dia(), noches: 1, hu: '', canal: 'WhatsApp', adel: '' }; K.modal(verNueva) },
    elige: n => { nv.hab = +n; K.refrescar() }, rh: v => { nv.hab = +v; K.refrescar() }, rc: v => { nv.canal = v }, rd: v => { if (v) nv.desde = v; K.refrescar() }, rk: v => { nv.noches = Math.min(30, Math.max(1, nv.noches + +v.split('|')[1])); K.refrescar() }
  },
  entradas: { bus: v => { busca = v; K.$('#filas').innerHTML = filas() }, rn: v => { nv.hu = v }, ra: v => { nv.adel = v } },
  formularios: {
    reserva: () => { const x = hab(nv.hab), t = TIPO[x.tipo].p, a = Math.min(parseFloat(String(nv.adel).replace(',', '.')) || 0, t * nv.noches), r = { id: K.s.nr++, hab: x.n, hu: nv.hu.trim(), doc: '', tel: '', desde: nv.desde, noches: nv.noches, est: 'reservada', canal: nv.canal, adel: a, tarifa: t, ext: [] }; K.s.reservas.push(r); mov('Adelanto de ' + r.hu, a, 'Yape'); K.ok(); K.paso('reserva'); K.modal(verRes(r.id)); K.toast('Reserva guardada') }
  }
});
