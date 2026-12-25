/* Cuenta visitas sin cookies y sin identificar a nadie: solo suma números por día (visitas/contador.gs).
   No envía nada desde Europa, ni si el navegador pide no ser medido, ni desde los equipos del propio negocio.
   Eventos: v = página abierta, w = clic a nuestro WhatsApp, f = pasos del demo completados, c = cita agendada. */
(() => {
  const SERVICIO = 'https://script.google.com/macros/s/AKfycbxALkte-mFJA6eCvsPGvf4_c39ojeHVnPTDGyS5QuAkIabJ-XsXMqp9WyjpNjDlzegBgQ/exec';
  const n = navigator, zona = Intl.DateTimeFormat().resolvedOptions().timeZone || '', propio = /(^|\.)misoftware360\.com$/;
  let nuestro = false; try { nuestro = localStorage.getItem('ms-no-contar') === '1' } catch (e) { }
  const r = location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, ''), m = r.match(/^demos\/([a-z-]{2,20})$/);
  const pagina = r === '' ? 'inicio' : r === 'demos' || r === 'agenda' ? r : r === 'demo' ? 'demo:campana-ia' : m ? 'demo:' + m[1] : '';
  if (!SERVICIO || !pagina || nuestro || n.webdriver || n.globalPrivacyControl || n.doNotTrack === '1' || !propio.test(location.hostname) || /^(Europe|Arctic)\/|^Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)|^Asia\/Nicosia/.test(zona)) { window.medir = () => { }; return }
  /* de dónde llega: solo cuando viene de fuera de esta web */
  const origen = () => {
    const p = new URLSearchParams(location.search); let h = ''; try { h = new URL(document.referrer).hostname } catch (e) { }
    if (propio.test(h)) return '';
    const t = `${p.get('utm_source') || ''} ${h} ${p.has('gclid') ? 'google' : ''} ${p.has('ttclid') ? 'tiktok' : ''}`.toLowerCase();
    for (const [k, x] of [['instagram', /instagram|^ig /], ['whatsapp', /whatsapp|wa\.me/], ['tiktok', /tiktok/], ['linkedin', /linkedin|lnkd/], ['youtube', /youtu/], ['elcausa', /elcausa/], ['google', /google/], ['facebook', /facebook|^fb |messenger|fb\.me/]]) if (x.test(t)) return k;
    return p.has('fbclid') ? 'facebook' : h || p.get('utm_source') ? 'otro' : 'directo';
  };
  window.medir = (e, o) => { const d = JSON.stringify({ e, p: pagina, o }); try { if (!n.sendBeacon || !n.sendBeacon(SERVICIO, d)) fetch(SERVICIO, { method: 'POST', body: d, mode: 'no-cors', keepalive: true }) } catch (x) { } };
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href*="wa.me/51986788274"]'); if (a) window.medir('w') }, true);
  const abrir = () => window.medir('v', origen() || undefined);
  if (document.visibilityState === 'visible') abrir(); else document.addEventListener('visibilitychange', abrir, { once: true });
})();
