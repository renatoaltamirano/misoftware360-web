const { esc, sol, num, ic, r2 } = K;
const MESAS = [[1, 2, 10, 16], [2, 4, 26, 16], [3, 4, 42, 16], [4, 6, 58.5, 16], [5, 4, 10, 41], [6, 6, 27, 41], [7, 4, 43.5, 41], [8, 2, 59, 41], [9, 2, 77.5, 16], [10, 2, 92, 16], [11, 4, 77.5, 41], [12, 4, 92, 41]];
const CATS = ['Entradas', 'Fondos', 'Bebidas', 'Postres'], NOTAS = ['Sin ají', 'Sin cebolla', 'Para compartir', 'Poca sal', 'Sin hielo'];
const MOZOS = ['Carla', 'Beto', 'Yesenia'];
let cat = 'Entradas';

function semilla() {
  const carta = [['ceviche', 'Ceviche clásico', 0, 38], ['ceviche-mixto', 'Ceviche mixto con calamar crocante', 0, 46], ['causa', 'Causa de langostinos', 0, 32], ['brochetas', 'Brochetas de langostino', 0, 36], ['anticuchos', 'Anticuchos de corazón', 0, 28],
  ['arroz-mariscos', 'Arroz con mariscos', 1, 44], ['lomo', 'Lomo saltado', 1, 42], ['sudado', 'Sudado de pescado', 1, 48], ['pescado', 'Pescado a la plancha', 1, 40], ['quinotto', 'Quinotto verde con ají amarillo', 1, 36],
  ['chicha', 'Chicha morada', 2, 9], ['limonada', 'Limonada, jarra', 2, 18], ['pisco', 'Pisco sour', 2, 24], ['maracuya', 'Maracuyá sour', 2, 26], ['copa', 'Copa de manjar blanco', 3, 16], ['crema', 'Crema volteada con helado', 3, 15]]
    .map(([id, n, c, p]) => ({ id, n, c: CATS[c], p, img: 1, ok: id !== 'sudado' }));
  const h = Date.now() - 6e4, P = (d, mozo, per, m, its, x = {}) => ({ d, mozo, per, t: h - m * 6e4, items: its.map(([id, q, nota]) => ({ id, q, nota: nota || '', env: q })), ...x });
  const pedidos = {
    2: P('Mesa 2', 'Carla', 4, 41, [['ceviche', 1], ['arroz-mariscos', 2], ['lomo', 1], ['chicha', 4]]),
    5: P('Mesa 5', 'Beto', 3, 12, [['causa', 1], ['pescado', 2], ['limonada', 1, 'Sin hielo']]),
    7: P('Mesa 7', 'Yesenia', 4, 26, [['anticuchos', 2], ['ceviche-mixto', 1, 'Sin ají'], ['pisco', 3]]),
    11: P('Mesa 11', 'Beto', 2, 6, [['ceviche', 1, 'Poca sal'], ['maracuya', 2]]),
    L1: P('Para llevar 1', 'Carla', 1, 17, [['lomo', 2], ['chicha', 2]], { cli: 'Sra. Norma' }),
    L2: P('Para llevar 2', 'Carla', 1, 4, [['arroz-mariscos', 1], ['ceviche', 1, 'Sin ají']], { cli: 'Julio, recoge en moto' })
  };
  const com = (k, est, m, n) => ({ id: n, k, d: pedidos[k].d, est, t: h - m * 6e4, items: pedidos[k].items.map(i => ({ id: i.id, q: i.q, nota: i.nota })) });
  const comandas = [com('2', 'entregada', 40, 101), com('7', 'lista', 24, 102), com('L1', 'preparando', 16, 103), com('5', 'preparando', 11, 104), com('11', 'pendiente', 5, 105), com('L2', 'pendiente', 3, 106)];
  const z = K.azar(77), med = ['Yape', 'Efectivo', 'Tarjeta', 'Yape', 'Plin', 'Efectivo', 'Tarjeta'], ventas = [];
  for (let i = 0; i < 19; i++) {
    const its = [], k = 2 + Math.floor(z() * 4); for (let j = 0; j < k; j++) { const c = carta[Math.floor(z() * 16)]; if (c.ok && !its.find(x => x.id === c.id)) its.push({ id: c.id, n: c.n, p: c.p, q: 1 + Math.floor(z() * 2) }) }
    ventas.push({ id: 480 + i, t: K.tHoy(i, 19), d: i % 5 === 3 ? 'Para llevar' : 'Mesa ' + (1 + Math.floor(z() * 12)), items: its, total: its.reduce((a, x) => a + x.p * x.q, 0), medio: med[i % 7], mozo: MOZOS[i % 3] });
  }
  return { carta, pedidos, comandas, ventas, nc: 107, nl: 3, previos: [2140, 1985, 2360, 2890, 3720, 3410] };
}
const plato = id => K.s.carta.find(c => c.id === id);
const tot = p => p.items.reduce((a, i) => a + plato(i.id).p * i.q, 0);
const lista = k => K.s.comandas.some(c => c.k === String(k) && c.est === 'lista');
const cuenta = p => p.items.reduce((a, i) => a + i.q, 0);

function mesaSVG(c) {
  const s = (x, y, w = 26, h = 12) => `<rect class="s" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
  if (c === 2) return `<svg viewBox="0 0 100 100">${s(4, 37, 12, 26)}${s(84, 37, 12, 26)}<circle class="t" cx="50" cy="50" r="35"/></svg>`;
  if (c === 4) return `<svg viewBox="0 0 100 100">${s(20, 2)}${s(54, 2)}${s(20, 86)}${s(54, 86)}<rect class="t" x="11" y="13" width="78" height="74" rx="10"/></svg>`;
  return `<svg viewBox="0 0 130 100">${s(17, 2)}${s(52, 2)}${s(87, 2)}${s(17, 86)}${s(52, 86)}${s(87, 86)}<rect class="t" x="9" y="13" width="112" height="74" rx="10"/></svg>`;
}
const salon = () => {
  const P = K.s.pedidos, oc = MESAS.filter(m => P[m[0]]).length, lle = Object.entries(P).filter(([k]) => k[0] === 'L');
  return `<div class="hd"><div><h1>Salón</h1><p class="sub">${oc} de ${MESAS.length} mesas ocupadas. Toque una mesa para tomar el pedido.</p></div></div>
  <div class="lay"><div><div class="plano"><span class="zl">Salón</span><div class="terr"><span class="zl">Terraza</span></div>
  ${MESAS.map(([n, c, x, y]) => { const p = P[n], l = p && lista(n); return `<button class="mesa ${l ? 'li' : p ? 'oc' : ''}" style="--x:${x};--y:${y};--w:${c === 6 ? 1.3 : 1}" data-a="_ir" data-v="mesa/${n}" aria-label="Mesa ${n}, ${c} personas, ${l ? 'lista para servir' : p ? 'ocupada' : 'libre'}">${mesaSVG(c)}<span><b>${n}</b>${l ? 'Servir' : p ? K.min(p.t) + ' min' : 'Libre'}</span></button>` }).join('')}</div>
  <div class="ley"><span><i></i>Libre</span><span><i class="o"></i>Ocupada</span><span><i class="l"></i>Lista para servir</span></div></div>
  <div class="box"><h2>Para llevar</h2>${lle.length ? `<ul class="list">${lle.map(([k, p]) => `<li><div class="g"><b>${esc(p.cli)}</b><div class="mut sm">Hace ${K.hace(p.t)}, ${sol(tot(p))}</div></div>${lista(k) ? '<span class="tag ok">Listo</span>' : ''}<button class="btn s" data-a="_ir" data-v="mesa/${k}">Ver</button></li>`).join('')}</ul>` : '<p class="mut">No hay pedidos para llevar.</p>'}
  <button class="btn w" style="margin-top:16px" data-a="llevar">${ic('shopping-bag')} Nuevo para llevar</button></div></div>`;
};
const mesa = k => {
  const p = K.s.pedidos[k], M = MESAS.find(m => String(m[0]) === k), nom = p ? p.d : 'Mesa ' + k;
  if (!p && !M) return salon();
  const its = p ? p.items : [], falta = its.some(i => i.q > i.env), l = lista(k);
  return `<div class="hd"><div><button class="btn s" data-a="_ir" data-v="salon" style="margin-bottom:12px">${ic('arrow-left')} Volver al salón</button><h1>${esc(p && p.cli ? p.cli : nom)}</h1><p class="sub">${p ? `Atiende ${p.mozo}, hace ${K.hace(p.t)}` : `Mesa libre para ${M[1]} personas`}</p></div>
  ${l ? `<button class="btn p" style="--pri:#0b7a43" data-a="servir" data-v="${k}">${ic('bell')} Ya está listo: marcar como servido</button>` : ''}</div>
  <div class="lay"><div><div style="margin-bottom:14px">${K.seg('cat', CATS, cat)}</div>
  <div class="tiles">${K.s.carta.filter(c => c.c === cat).map(c => { const q = its.filter(i => i.id === c.id).reduce((a, i) => a + i.q, 0); return `<button class="tile" data-a="mas" data-v="${k}|${c.id}" ${c.ok ? '' : 'disabled'}>${c.img ? `<img src="img/${c.id}.webp" alt="">` : `<div class="noimg">${ic('utensils')}</div>`}<span>${esc(c.n)}<b>${sol(c.p)}</b></span>${c.ok ? '' : '<em class="tag n">Agotado</em>'}${q ? `<i class="q" style="font-style:normal">${q}</i>` : ''}</button>` }).join('')}</div></div>
  <div class="box ped" id="ped"><h2>Pedido</h2>${its.length ? `<ul class="list">${its.map((i, n) => `<li><div class="g"><b>${esc(plato(i.id).n)}</b><div class="mut sm">${sol(plato(i.id).p * i.q)}${i.env >= i.q ? ', en cocina' : ''}</div><button class="nt" data-a="nota" data-v="${k}|${n}">${i.nota ? esc(i.nota) : 'Agregar indicación'}</button></div>${K.step('cant', k + '|' + n, i.q)}</li>`).join('')}</ul>
  <div class="kv" style="margin:16px 0"><div class="t"><span>Total</span><span>${sol(tot(p))}</span></div></div>
  <div class="form"><button class="btn ${falta ? 'p' : ''} w xl" data-a="enviar" data-v="${k}" ${falta ? '' : 'disabled'}>${ic('chef-hat')} ${falta ? 'Enviar a cocina' : 'Todo está en cocina'}</button><button class="btn ${falta ? '' : 'p'} w" data-a="cobrar" data-v="${k}" ${falta ? 'disabled' : ''}>Cobrar la cuenta</button></div>` : '<p class="empty">Toque un plato para agregarlo.</p>'}</div></div>
  ${its.length ? `<button class="btn w xl irp" style="background:var(--ink);color:#fff" data-a="verped">Ver pedido: ${K.plural(cuenta(p), 'producto', 'productos')}, ${sol(tot(p))}</button>` : ''}`;
};
const cocina = () => {
  const c = K.s.comandas.filter(x => x.est !== 'entregada').sort((a, b) => a.t - b.t);
  const B = { pendiente: ['Empezar a preparar', 'btn w'], preparando: ['Marcar como listo', 'btn p w'], lista: ['Ya se sirvió', 'btn w'] };
  return `<div class="hd"><div><h1>Cocina</h1><p class="sub">Las comandas llegan solas desde el salón. La más antigua va primero.</p></div></div>
  <div class="riel"></div><div class="coms">${c.map(x => { const m = K.min(x.t); return `<article class="com ${x.est === 'lista' ? 'li' : ''}"><div class="row sp"><h2>${esc(x.d)}</h2>${x.est === 'lista' ? '<span class="tag ok">Listo</span>' : `<span class="tag ${m >= 15 ? 'bad' : m >= 10 ? 'warn' : 'n'}">${ic('clock')} ${m} min</span>`}</div><ul>${x.items.map(i => `<li><span>${i.q}</span><span>${esc(plato(i.id).n)}${i.nota ? `<small>${esc(i.nota)}</small>` : ''}</span></li>`).join('')}</ul><button class="${B[x.est][1]}" data-a="avanza" data-v="${x.id}">${B[x.est][0]}</button></article>` }).join('') || '<p style="color:#fff;padding:40px 0">No hay comandas pendientes.</p>'}</div>`;
};
const carta = () => `<div class="hd"><div><h1>Carta</h1><p class="sub">Cambie un precio o marque un plato como agotado y el mozo lo ve al instante.</p></div><button class="btn p" data-a="nuevoPlato">${ic('plus')} Agregar plato</button></div>
  <div class="stack">${CATS.map(k => `<section class="box"><h2>${k}</h2><div class="tw"><table class="cart fija"><thead class="sr"><tr><th>Foto</th><th>Plato</th><th>Precio</th><th>Disponible</th></tr></thead>${K.s.carta.filter(c => c.c === k).map(c => `<tr><td style="width:76px">${c.img ? `<img src="img/${c.id}.webp" alt="">` : ''}</td><td class="b">${esc(c.n)}</td><td class="r" style="width:150px"><span class="nw">S/ <input style="display:inline-block" inputmode="decimal" aria-label="Precio de ${esc(c.n)}" value="${num(c.p)}" data-c="precio" data-id="${c.id}"></span></td><td class="r" style="width:150px"><button class="sw" role="switch" aria-checked="${c.ok}" data-a="agotar" data-v="${c.id}"><i></i>${c.ok ? 'Hay' : 'Agotado'}</button></td></tr>`).join('')}</table></div></section>`).join('')}</div>`;
const caja = () => {
  const V = K.s.ventas, T = V.reduce((a, v) => a + v.total, 0), por = {}, pl = {}, hs = {};
  V.forEach(v => { por[v.medio] = (por[v.medio] || 0) + v.total; const h = new Date(v.t).getHours(); hs[h] = (hs[h] || 0) + v.total; v.items.forEach(i => pl[i.n] = (pl[i.n] || 0) + i.q) });
  const top = Object.entries(pl).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l, v]) => ({ l, v }));
  const sem = [...K.s.previos.map((v, i) => ({ v, d: K.dia(i - 6) })), { v: T, d: K.dia() }].map(x => ({ l: x.d === K.dia() ? 'Hoy' : K.semana(x.d), t: K.fecha(x.d), v: x.v }));
  return `<div class="hd"><div><h1>Caja de hoy</h1><p class="sub">${K.fechaL(K.dia())}</p></div><button class="btn p" data-a="cerrarCaja">${ic('lock')} Cerrar caja</button></div>
  <div class="cols w"><div class="stack"><section class="box"><div class="row sp"><div><span class="mut">Vendido hoy</span><div class="big">${sol(T)}</div></div><div class="r"><span class="mut">Consumo promedio por cuenta</span><div style="font-size:22px;font-weight:800">${sol(T / V.length)}</div></div></div>${K.barras(sem, v => 'S/ ' + num(v, 0))}</section>
  <section class="box"><h2>Ventas de hoy</h2><div class="tw"><table><thead><tr><th>Hora</th><th>Cuenta</th><th>Pago</th><th class="r">Total</th><th></th></tr></thead>${[...V].sort((a, b) => b.t - a.t).slice(0, 12).map(v => `<tr><td class="nw">${K.hora(v.t)}</td><td class="b">${esc(v.d)}</td><td>${v.medio}</td><td class="r b nw">${sol(v.total)}</td><td class="r"><button class="btn s" data-a="ver" data-v="${v.id}">Recibo</button></td></tr>`).join('')}</table></div></section></div>
  <div class="stack"><section class="box"><h2>Cómo pagaron</h2>${K.hbar(Object.entries(por).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l, v })))}</section><section class="box"><h2>Lo más pedido</h2>${K.hbar(top, v => num(v, 0))}</section></div></div>`;
};
const recibo = (v, cab, alCerrar) => K.recibo({ cab, alCerrar, titulo: 'Cuenta N.º ' + v.id, t: v.t, datos: [['Atención', v.d], ['Atendió', v.mozo]], items: v.items.map(i => [`${i.q} ${i.n}`, sol(i.p * i.q)]), pie: [['Pago', v.medio], ...(v.vto ? [['Vuelto', sol(v.vto)]] : [])], total: sol(v.total) });

K.app({
  id: 'restaurante', negocio: 'Rocoto Azul', giro: 'restaurante', nav: 'top', semilla,
  logo: '<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#2f7bff"/><path d="M20 12c7-3 12 1 11 8-1 8-7 13-11 13S10 28 9 20c-1-7 4-11 11-8Z" fill="#fff"/><path d="M20 13c0-4 2-6 5-7" stroke="#8ee06b" stroke-width="3.4" stroke-linecap="round" fill="none"/></svg>',
  fin: 'Del salón a la cocina y a la caja, sin papelitos.',
  pasos: [{ id: 'pedir', t: 'Toque la mesa 4 y agregue unos platos.', v: 'mesa/4' }, { id: 'enviar', t: 'Envíe el pedido a cocina.', v: 'mesa/4' }, { id: 'listo', t: 'En Cocina, marque una comanda como lista.', v: 'cocina' }, { id: 'cobrar', t: 'Cobre la mesa 2 y vea el recibo.', v: 'mesa/2' }],
  vistas: { salon: { t: 'Salón', i: 'armchair', r: salon, n: () => Object.keys(K.s.pedidos).filter(lista).length }, mesa: { en: 'salon', r: mesa }, cocina: { t: 'Cocina', i: 'chef-hat', r: cocina, n: () => K.s.comandas.filter(c => c.est === 'pendiente').length }, carta: { t: 'Carta', i: 'book-open', r: carta }, caja: { t: 'Caja', i: 'wallet', r: caja } },
  acciones: {
    cat: v => { cat = v; K.pintar() },
    mas: v => { const [k, id] = v.split('|'), P = K.s.pedidos; if (!P[k]) P[k] = { d: 'Mesa ' + k, mozo: MOZOS[k % 3], per: 2, t: Date.now(), items: [] }; const i = P[k].items.find(x => x.id === id && !x.nota); i ? i.q++ : P[k].items.push({ id, q: 1, nota: '', env: 0 }); K.ok(); K.paso('pedir') },
    cant: v => { const [k, n, d] = v.split('|'), p = K.s.pedidos[k], i = p.items[n]; if (+d < 0 && i.q <= i.env) return K.toast('Ese plato ya está en cocina'); i.q += +d; if (!i.q) p.items.splice(n, 1); if (!p.items.length && k[0] !== 'L') delete K.s.pedidos[k]; K.ok() },
    nota: v => { const [k, n] = v.split('|'), i = K.s.pedidos[k].items[n]; K.modal({ t: 'Indicación para cocina', s: esc(plato(i.id).n), h: `<div class="seg">${NOTAS.map(x => `<button data-a="ponNota" data-v="${v}|${x}">${x}</button>`).join('')}</div><form data-f="nota"><input type="hidden" name="v" value="${v}"><label class="f">Otra indicación<input name="n" maxlength="50" value="${esc(i.nota)}"></label><button class="btn p">Guardar indicación</button></form>` }) },
    ponNota: v => { const [k, n, x] = v.split('|'); K.s.pedidos[k].items[n].nota = x; K.cerrar(); K.ok() },
    verped: () => document.getElementById('ped').scrollIntoView({ behavior: 'smooth', block: 'center' }),
    enviar: k => { const p = K.s.pedidos[k], its = p.items.filter(i => i.q > i.env).map(i => ({ id: i.id, q: i.q - i.env, nota: i.nota })); K.s.comandas.push({ id: K.s.nc++, k, d: p.d, est: 'pendiente', t: Date.now(), items: its }); p.items.forEach(i => i.env = i.q); K.ok(); K.paso('enviar'); K.toast('Pedido enviado a cocina') },
    avanza: id => { const c = K.s.comandas.find(x => x.id === +id); c.est = { pendiente: 'preparando', preparando: 'lista', lista: 'entregada' }[c.est]; K.ok(); if (c.est === 'lista') { K.paso('listo'); K.toast(`${c.d}: aviso enviado al mozo`) } },
    servir: k => { K.s.comandas.forEach(c => { if (c.k === k && c.est === 'lista') c.est = 'entregada' }); K.ok(); K.toast('Marcado como servido') },
    cobrar: k => {
      const p = K.s.pedidos[k]; K.cobrar({
        titulo: 'Cobrar ' + p.d.toLowerCase(), total: tot(p), dividir: true, detalle: K.plural(cuenta(p), 'producto', 'productos'), ok: (medio, c) => {
          const v = { id: 480 + K.s.ventas.length, t: Date.now(), d: p.d, items: p.items.map(i => ({ id: i.id, n: plato(i.id).n, p: plato(i.id).p, q: i.q })), total: tot(p), medio, mozo: p.mozo, vto: medio === 'Efectivo' && c.rec ? r2(c.rec - c.total) : 0 };
          K.s.ventas.push(v); K.s.comandas = K.s.comandas.filter(x => x.k !== k); delete K.s.pedidos[k]; K.ok(); K.paso('cobrar'); recibo(v, 'Cuenta cobrada', () => K.ir('salon'));
        }
      })
    },
    llevar: () => K.modal({ t: 'Nuevo pedido para llevar', h: `<form data-f="llevar"><label class="f">¿A nombre de quién?<input name="n" required maxlength="40" autocomplete="off"></label><button class="btn p">Elegir platos</button></form>` }),
    agotar: id => { const c = plato(id); c.ok = !c.ok; K.ok(); K.toast(c.ok ? `${c.n} vuelve a la carta` : `${c.n} figura como agotado`) },
    precio: (v, el) => { const n = parseFloat(v.replace(',', '.')); if (n > 0) { plato(el.dataset.id).p = r2(n); K.toast('Precio actualizado') } K.ok() },
    nuevoPlato: () => K.modal({ t: 'Agregar plato', h: `<form data-f="plato"><label class="f">Nombre<input name="n" required maxlength="50"></label><div class="f2"><label class="f">Sección<select name="c">${CATS.map(c => `<option>${c}</option>`).join('')}</select></label><label class="f">Precio en soles<input name="p" inputmode="decimal" required></label></div><button class="btn p">Agregar a la carta</button></form>` }),
    ver: id => recibo(K.s.ventas.find(v => v.id === +id)),
    cerrarCaja: () => { const e = K.s.ventas.filter(v => v.medio === 'Efectivo').reduce((a, v) => a + v.total, 0); K.modal({ t: 'Cerrar caja', s: 'Cuente el efectivo y compárelo con el sistema.', h: `<div class="kv"><div><span>Fondo inicial</span><b>${sol(200)}</b></div><div><span>Ventas en efectivo</span><b>${sol(e)}</b></div><div class="t"><span>Debe haber</span><span>${sol(e + 200)}</span></div></div><label class="f">Efectivo contado<input id="cont" inputmode="decimal" data-i="contar" data-e="${e + 200}"></label><div id="dif"></div>` }) }
  },
  entradas: { contar: (v, el) => { const n = parseFloat(v.replace(',', '.')), d = r2(n - el.dataset.e); K.$('#dif').innerHTML = isNaN(n) ? '' : d === 0 ? '<p class="note">La caja cuadra exacto.</p>' : `<p class="${d < 0 ? 'err' : 'note'}">${d < 0 ? 'Faltan' : 'Sobran'} ${sol(Math.abs(d))}</p>` } },
  formularios: {
    nota: d => { const [k, n] = d.v.split('|'); K.s.pedidos[k].items[n].nota = d.n.trim(); K.cerrar(); K.ok() },
    llevar: d => { const k = 'L' + K.s.nl++; K.s.pedidos[k] = { d: 'Para llevar ' + k.slice(1), mozo: 'Carla', per: 1, t: Date.now(), items: [], cli: d.n.trim() }; K.guardar(); K.ir('mesa/' + k) },
    plato: d => { const p = parseFloat(d.p.replace(',', '.')); if (!(p > 0)) return K.toast('Escriba un precio válido'); K.s.carta.push({ id: 'n' + Date.now(), n: d.n.trim(), c: d.c, p: r2(p), ok: true }); K.cerrar(); K.ok(); K.toast('Plato agregado a la carta') }
  }
});
