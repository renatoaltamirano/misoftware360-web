/* Base común de los demos de Mi Software 360: guardado en el navegador, navegación, ventanas, cobros, recibos y guía.
   Todo funciona sin servidor. Los datos son inventados y se renuevan solos cada día. */
const K = (() => {
  const WA = '51986788274', $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, d = 2) => Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sol = n => (n < 0 ? '-' : '') + 'S/\u00a0' + num(Math.abs(n));
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const ic = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(window.ICONOS || {})[n] || ''}</svg>`;
  const plural = (n, a, b) => `${num(n, 0)} ${n === 1 ? a : b}`;
  /* fechas */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dia = (n = 0) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d) };
  const deISO = s => new Date(s + 'T12:00:00');
  const mas = (s, n) => { const d = deISO(s); d.setDate(d.getDate() + n); return iso(d) };
  const entre = (a, b) => Math.round((deISO(b) - deISO(a)) / 864e5);
  const fecha = (s, o = { day: 'numeric', month: 'short' }) => deISO(s).toLocaleDateString('es-PE', o).replace('.', '');
  const fechaL = s => { const t = fecha(s, { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1) };
  const semana = s => deISO(s).toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '').slice(0, 3);
  const hora = t => new Date(t).toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit' }).replace(/\s/g, '\u00a0');
  const min = t => Math.max(0, Math.round((Date.now() - t) / 6e4));
  const hace = t => { const m = min(t); return m < 1 ? 'recién' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min` };
  const tHoy = (i, n) => { const a = new Date(); a.setHours(0, 5, 0, 0); const f = Date.now() - 4 * 6e4, s = Math.min(f, Math.max(+a, f - 9 * 36e5)); return s + (f - s) * (i + .5) / n };
  const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

  const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }, del: k => { try { localStorage.removeItem(k) } catch (e) { } } };
  let C, S, vm = null, tt, alc = null;
  const key = () => 'ms360-' + C.id;
  const limpiar = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 34);
  const neg = () => C.real ? C.negocio : limpiar(ls.get(key() + '-negocio')) || C.negocio;
  const guardar = () => { if (C.real) return C.real.guardar(); S._t = Date.now(); ls.set(key(), S) };
  const nuevo = () => { S = C.semilla(); S._d = dia(); S._p = {}; guardar(); K.s = S };
  const ruta = () => { const [v, ...a] = decodeURIComponent(location.hash.slice(1)).split('/'); return C.vistas[v] ? [v, a.join('/')] : [Object.keys(C.vistas)[0], ''] };
  const ir = v => { cerrar(); if (location.hash === '#' + v) pintar(true); else location.hash = v };
  const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
  const compartir = t => `https://wa.me/?text=${encodeURIComponent(t)}`;

  function franja() {
    if (C.real) return C.real.franja();
    const p = C.pasos, i = p.findIndex(x => !S._p[x.id]), n = p.filter(x => S._p[x.id]).length, x = p[i];
    return `<a class="who" href="../"><img src="../../img/logo-mark.png" alt=""><span><b>Mi Software 360</b><small>Demo con datos inventados</small></span></a>
    <div class="guide${x ? '' : ' fin'}" aria-live="polite"><div class="dots" aria-hidden="true">${p.map(y => `<i class="${S._p[y.id] ? 'on' : ''}"></i>`).join('')}</div>
    ${x ? `<span><b>Pruébelo${n ? '' : ' usted mismo'}:</b> ${x.t}</span><button data-a="_ir" data-v="${x.v}">Ir ahí</button>` : `<span><b>¡Listo!</b> ${C.fin}</span><a href="../../agenda/?demo=${C.id}">Agendar<em> una llamada</em></a>`}</div>
    <div class="sb"><button class="sbtn o" data-a="_op" aria-label="Opciones del demo">${ic('sliders-horizontal')}<span>Opciones</span></button><a class="sbtn k" target="_blank" rel="noopener" href="${wa(C.wa || `Hola Mi Software 360, vi el demo de ${C.giro} y quiero uno para mi negocio.`)}">Quiero uno así</a></div>`;
  }
  /* en el celular cada fila de una tabla se ve como ficha: aquí se le pone su título a cada dato */
  const fichas = () => document.querySelectorAll('.tw table:not(.fija)').forEach(t => { const h = [...t.querySelectorAll('th')].map(x => x.textContent.trim()), p = h.findIndex(Boolean); t.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach((c, i) => { if (i === p) c.classList.add('ti'); else if (h[i]) c.dataset.l = h[i]; else c.classList.add('ac') })) });
  function pintar(arriba) {
    const [v, a] = ruta(), V = C.vistas[v], act = document.activeElement, id = act && act.id, sel = id && act.selectionStart;
    $('.strip').innerHTML = franja();
    $('.nav').innerHTML = `<div class="brand">${C.logo}<span>${C.marca ? C.marca(esc(neg())) : esc(neg())}</span></div><nav class="links" aria-label="Secciones">${Object.entries(C.vistas).filter(([, x]) => x.i).map(([k, x]) => { const b = x.n && x.n(); return `<button data-a="_ir" data-v="${k}" ${k === (V.en || v) ? 'aria-current="page"' : ''}>${ic(x.i)}${x.t}${b ? `<span class="bdg">${b}</span>` : ''}</button>` }).join('')}</nav>`;
    document.body.dataset.v = v;
    $('main').innerHTML = V.r(a); fichas();
    document.title = C.real ? neg() : `${neg()} | Demo de ${C.giro} de Mi Software 360`;
    if (V.listo) V.listo(a);
    if (id && !vm) { const e = document.getElementById(id); if (e) { e.focus({ preventScroll: true }); if (sel != null) try { e.setSelectionRange(sel, sel) } catch (x) { } } }
    if (arriba) scrollTo(0, 0);
  }
  /* guardar y refrescar */
  const ok = () => { guardar(); pintar(); if (vm) refrescar() };
  const paso = id => { if (!C.real && !S._p[id]) { S._p[id] = 1; guardar(); if (window.medir && C.pasos.every(x => S._p[x.id])) medir('f'); $('.strip').innerHTML = franja() } };

  function modal(f, o = {}) { vm = { f, o }; const d = $('#dlg'); d.className = o.wide ? 'wide' : ''; refrescar(); if (!d.open) d.showModal(); d.scrollTop = 0 }
  function refrescar() {
    if (!vm) return; const d = $('#dlg'), act = document.activeElement, id = act && d.contains(act) && act.id, sel = id && act.selectionStart, y = d.scrollTop;
    const m = typeof vm.f === 'function' ? vm.f() : vm.f;
    if (!m) return cerrar();
    d.innerHTML = `<div class="dh"><div><h2 id="dt">${m.t}</h2>${m.s ? `<p class="sub">${m.s}</p>` : ''}</div><button class="x" data-a="_x" aria-label="Cerrar">${ic('x')}</button></div><div class="db">${m.h}</div>`; d.scrollTop = y;
    if (id) { const e = document.getElementById(id); if (e) { e.focus(); if (sel != null) try { e.setSelectionRange(sel, sel) } catch (x) { } } }
  }
  function cerrar() { vm = null; const d = $('#dlg'); if (d && d.open) d.close() }
  function toast(t) { const e = $('.toast'); clearTimeout(tt); try { e.hidePopover() } catch (x) { } e.textContent = t; e.hidden = false; try { e.showPopover() } catch (x) { } tt = setTimeout(() => { try { e.hidePopover() } catch (x) { } e.hidden = true }, 3200) }

  /* cobro con vuelto y cuenta dividida */
  let co;
  const MED = [['Efectivo', 'banknote'], ['Yape', 'smartphone'], ['Plin', 'smartphone'], ['Tarjeta', 'credit-card']];
  function cobrar(o) { co = { medio: 'Efectivo', rec: '', div: 1, ...o }; modal(vistaCobro) }
  function vistaCobro() {
    const c = co, rec = parseFloat(c.rec), falta = c.medio === 'Efectivo' && c.rec !== '' && !(rec >= c.total - .004);
    const sug = [...new Set([10, 20, 50, 100, 200].map(b => Math.ceil(c.total / b) * b))].filter(x => x > c.total).slice(0, 3);
    return {
      t: c.titulo || 'Cobrar', h: `<div class="pay"><div class="big">${sol(c.total)}</div>${c.detalle ? `<p class="mut">${c.detalle}</p>` : ''}</div>
      <div class="seg" role="group" aria-label="Medio de pago">${(c.medios || MED).map(([m, i]) => `<button data-a="_med" data-v="${m}" aria-pressed="${m === c.medio}">${ic(i)} ${m}</button>`).join('')}</div>
      ${c.medio === 'Efectivo' ? `<label class="f">¿Con cuánto paga?<input id="_rec" inputmode="decimal" data-i="_rec" value="${esc(c.rec)}" placeholder="${num(c.total)}"></label><div class="seg"><button data-a="_rq" data-v="${c.total}">Monto exacto</button>${sug.map(x => `<button data-a="_rq" data-v="${x}">S/ ${x}</button>`).join('')}</div>
      <div id="_vto">${vuelto()}</div>` : ''}
      ${c.dividir ? `<div class="row sp"><span class="b">Dividir la cuenta</span><span class="step"><button data-a="_div" data-v="-1" aria-label="Menos personas">−</button><b>${c.div}</b><button data-a="_div" data-v="1" aria-label="Más personas">+</button></span></div>${c.div > 1 ? `<p class="note">Cada persona paga <b>${sol(c.total / c.div)}</b></p>` : ''}` : ''}
      <button class="btn p w xl" id="_cok" data-a="_cobrar" ${falta ? 'disabled' : ''}>Cobrar ${sol(c.total)}</button>` };
  }
  const vuelto = () => { const r = parseFloat(co.rec); if (co.rec === '' || isNaN(r)) return ''; const v = r2(r - co.total); return v < 0 ? `<p class="err">Faltan ${sol(-v)}</p>` : `<p class="note">Vuelto: <b style="font-size:20px">${sol(v)}</b></p>` };

  /* recibo */
  function recibo(o) {
    const txt = [neg(), o.titulo, ...(o.datos || []).map(x => x.join(': ')), '', ...o.items.map(x => `${x[0]}  ${x[1]}`), '', ...(o.pie || []).map(x => x.join(': ')), `Total: ${o.total}`].join('\n').replace(/\u00a0/g, ' ');
    modal({
      t: o.cab || 'Recibo', h: `<div class="ticket" id="tk"><h3>${esc(neg())}</h3><p class="c">${esc(o.titulo)}</p><p class="c">${fecha(dia(), { day: 'numeric', month: 'long', year: 'numeric' })}, ${hora(o.t || Date.now())}</p><hr>
      ${(o.datos || []).length ? `<ul>${o.datos.map(x => `<li><span>${esc(x[0])}</span><span class="r">${esc(x[1])}</span></li>`).join('')}</ul><hr>` : ''}
      <ul>${o.items.map(x => `<li><span>${esc(x[0])}</span><span class="nw">${esc(x[1])}</span></li>`).join('')}</ul><hr>
      <ul>${(o.pie || []).map(x => `<li><span>${esc(x[0])}</span><span class="nw">${esc(x[1])}</span></li>`).join('')}<li class="tt"><span>Total</span><span class="nw">${esc(o.total)}</span></li></ul><hr>
      <p class="c sm">${C.real ? 'Nota interna, no es boleta ni factura' : 'Comprobante de demostración, sin valor tributario'}</p></div>
      <div class="f2"><a class="btn" target="_blank" rel="noopener" href="${compartir(txt)}">${ic('message-circle')} Enviar por WhatsApp</a><button class="btn" data-a="_print">${ic('printer')} Imprimir</button></div>
      <button class="btn p w" data-a="_x">${o.listo || 'Listo'}</button>` });
    alc = o.alCerrar || null;
  }

  const barras = (d, f = sol) => { const m = Math.max(...d.map(x => x.v), 1), tope = d.findIndex(x => x.v === m); return `<div class="bars">${d.map((x, i) => `<div tabindex="0" data-tip="${esc(x.t || x.l)}: ${f(x.v)}"><i style="--h:${(x.v / m).toFixed(3)}">${i === tope ? `<b>${f(x.v)}</b>` : ''}</i><span>${esc(x.l)}</span></div>`).join('')}</div>` };
  const hbar = (d, f = sol) => { const m = Math.max(...d.map(x => x.v), 1); return `<div class="hb">${d.map(x => `<div><span>${esc(x.l)}</span><b>${f(x.v)}</b><span class="meter"><i style="width:${x.v / m * 100}%"></i></span></div>`).join('')}</div>` };
  const step = (a, v, n) => `<span class="step"><button data-a="${a}" data-v="${v}|-1" aria-label="Quitar uno">−</button><b>${n}</b><button data-a="${a}" data-v="${v}|1" aria-label="Agregar uno">+</button></span>`;
  const seg = (a, ops, sel) => `<div class="seg" role="group">${ops.map(o => { const [k, l] = Array.isArray(o) ? o : [o, o]; return `<button data-a="${a}" data-v="${esc(k)}" aria-pressed="${k === sel}">${l}</button>` }).join('')}</div>`;
  const confirmar = (t, s, boton, f) => { K._cf = f; modal({ t, h: `<p>${s}</p><div class="f2"><button class="btn" data-a="_x">Cancelar</button><button class="btn p" data-a="_si">${boton}</button></div>` }) };

  let on = '';
  const linkNeg = () => { const u = new URL(location.href.split('#')[0]); u.search = C.q || ''; if (neg() !== C.negocio) u.searchParams.set('negocio', neg()); return u.href };
  const opciones = () => modal(() => ({
    t: 'Opciones del demo', h: `<form data-f="_neg"><label class="f">Nombre de su negocio<input id="_nn" name="n" maxlength="34" value="${neg() === C.negocio ? '' : esc(neg())}" placeholder="${esc(C.negocio)}" autocomplete="organization"><small>Escríbalo para ver el sistema como si ya fuera suyo.</small></label><button class="btn p">Usar este nombre</button></form>
    <button class="btn" data-a="_link">${ic('link')} Copiar el link de este demo</button>${on}
    <button class="btn" data-a="_reset">${ic('rotate-ccw')} Empezar de nuevo con los datos iniciales</button>
    <a class="btn" href="../">${ic('layout-grid')} Ver los demás demos</a>` }));

  const A = {
    _ir: v => ir(v), _x: cerrar, _op: () => { on = ''; opciones() },
    _med: v => { co.medio = v; refrescar() }, _rq: v => { co.rec = String(v); refrescar() }, _div: v => { co.div = Math.min(12, Math.max(1, co.div + +v)); refrescar() },
    _cobrar: () => { const c = co; cerrar(); c.ok(c.medio, c) },
    _print: () => { $('#print').innerHTML = $('#tk').outerHTML; window.print() },
    _si: () => { cerrar(); K._cf() },
    _reset: () => { nuevo(); if (C.alReiniciar) C.alReiniciar(); cerrar(); ir(Object.keys(C.vistas)[0]); pintar(true); toast('El demo volvió a sus datos iniciales') },
    _link: async () => { const l = linkNeg(); let bien = false; try { await navigator.clipboard.writeText(l); bien = true } catch (e) { } on = `<p class="note" style="overflow-wrap:anywhere">${bien ? 'Link copiado: ' : 'Copie este link: '}<b>${esc(l)}</b></p>`; refrescar() }
  };
  const F = { _neg: d => { ls.set(key() + '-negocio', limpiar(d.n)); cerrar(); pintar(); toast(limpiar(d.n) ? `Ahora el sistema es de ${neg()}` : 'Volvió el nombre de ejemplo') } };
  const I = { _rec: v => { co.rec = v.replace(',', '.').replace(/[^\d.]/g, ''); $('#_vto').innerHTML = vuelto(); const r = parseFloat(co.rec); $('#_cok').disabled = co.rec !== '' && !(r >= co.total - .004) } };

  function app(c) {
    C = c; if (C.real) { S = K.s = C.real.estado; Object.assign(A, C.real.acciones); Object.assign(F, C.real.formularios) } else { const q = new URLSearchParams(location.search).get('negocio'); if (q) ls.set(key() + '-negocio', limpiar(q));
    S = ls.get(key()); if (!S || S._d !== dia() || Date.now() - S._t > 6 * 36e5) nuevo(); K.s = S }
    if (C.alAbrir) C.alAbrir();
    document.body.insertAdjacentHTML('afterbegin', `<div class="strip"></div><div class="app ${C.nav}"><header class="nav"></header><main id="v" tabindex="-1"></main></div><dialog id="dlg" aria-labelledby="dt"></dialog><div class="toast" popover="manual" role="status" hidden></div><div id="print"></div>`);
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (b) { if (b.disabled) return; const f = A[b.dataset.a] || C.acciones[b.dataset.a]; if (f) f(b.dataset.v, b, e); return }
      if (e.target.id === 'dlg') { const r = e.target.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar() }
    });
    document.addEventListener('input', e => { const k = e.target.dataset.i; if (k) { (I[k] || C.entradas[k])(e.target.value, e.target); fichas() } });
    document.addEventListener('change', e => { const k = e.target.dataset.c; if (k) C.acciones[k](e.target.value, e.target) });
    document.addEventListener('submit', e => { const k = e.target.dataset.f; if (!k) return; e.preventDefault(); (F[k] || C.formularios[k])(Object.fromEntries(new FormData(e.target)), e.target) });
    $('#dlg').addEventListener('close', () => { if ($('#dlg').open) return; vm = null; const f = alc; alc = null; if (f) f() });
    addEventListener('hashchange', () => { cerrar(); pintar(true) });
    pintar();
  }
  return { app, $, esc, num, sol, r2, ic, plural, iso, dia, mas, entre, fecha, fechaL, semana, hora, min, hace, tHoy, azar, ir, ok, paso, modal, refrescar, cerrar, toast, cobrar, recibo, barras, hbar, step, seg, confirmar, compartir, neg, pintar, guardar, hayModal: () => !!vm };
})();
