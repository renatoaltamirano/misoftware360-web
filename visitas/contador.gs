/* Contador de visitas de misoftware360.com (Google Apps Script, no pide ningún permiso de la cuenta).
   Guarda solo totales por día: ni nombres, ni IP, ni identificadores. Se lee en misoftware360.com/visitas con la clave.
   Primera vez: ejecutar "preparar" (crea la clave y muestra el enlace) e Implementar como aplicación web, "Ejecutar como: yo", acceso "Cualquier usuario". */
const ORIGENES = ['directo', 'facebook', 'instagram', 'whatsapp', 'tiktok', 'google', 'linkedin', 'youtube', 'elcausa', 'otro'];
const PAGINA = /^(inicio|demos|agenda|demo:[a-z-]{2,20})$/, GUARDAR = 400, MAX_CLAVES = 120;
const P = PropertiesService.getScriptProperties();
const hoy = n => Utilities.formatDate(new Date(Date.now() - (n || 0) * 864e5), 'America/Lima', 'yyyy-MM-dd');
const res = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function preparar() {
  if (!P.getProperty('CLAVE')) P.setProperty('CLAVE', Utilities.getUuid().replace(/-/g, ''));
  Logger.log('Listo. Enlace para ver los números: https://misoftware360.com/visitas/#' + P.getProperty('CLAVE'));
}
function doGet() { return res({ ok: true }) }
function doPost(e) {
  let c; try { c = JSON.parse(e.postData.contents) } catch (x) { return res({ ok: false }) }
  if (!c || typeof c !== 'object') return res({ ok: false });
  if (c.clave !== undefined) return res(leer(c.clave));
  if (!['v', 'w', 'f', 'c'].includes(c.e) || typeof c.p !== 'string' || !PAGINA.test(c.p)) return res({ ok: false });
  return res({ ok: sumar([c.e + '|' + c.p].concat(c.e === 'v' && ORIGENES.includes(c.o) ? ['o|' + c.o] : [])) });
}
function sumar(claves) {
  const l = LockService.getScriptLock(); if (!l.tryLock(10000)) return false;
  try {
    const k = 'd' + hoy(), t = P.getProperty(k), d = t ? JSON.parse(t) : {};
    claves.forEach(x => { if (d[x] || Object.keys(d).length < MAX_CLAVES) d[x] = (d[x] || 0) + 1 });
    P.setProperty(k, JSON.stringify(d));
    if (!t) { const lim = 'd' + hoy(GUARDAR); P.getKeys().forEach(x => { if (/^d\d{4}-/.test(x) && x < lim) P.deleteProperty(x) }) }
    return true;
  } finally { l.releaseLock() }
}
function leer(clave) {
  const c = P.getProperty('CLAVE'); if (!c || clave !== c) return { ok: false, error: 'clave' };
  const a = P.getProperties(), dias = {}; Object.keys(a).forEach(k => { if (/^d\d{4}-/.test(k)) dias[k.slice(1)] = JSON.parse(a[k]) });
  return { ok: true, hoy: hoy(), dias: dias };
}
