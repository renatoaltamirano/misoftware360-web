/* Da a cada demo por ficha su propio link: demos/<id>/. Se corre después de agregar fichas: node .github/scripts/links.mjs
   Uso para el demo de un cliente (sin listar): pagina({ ruta:'demos/', ficha:'cochera', titulo, texto, cambios:{ negocio:'...' }, og, oculto:true }) */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const e = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pagina = ({ url, titulo, texto, ficha, cambios = {}, id, raiz, og, color, oculto }) => `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(titulo)} | Mi Software 360</title>
<meta name="description" content="${e(texto)}">
${oculto ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(texto)}">
<meta property="og:image" content="https://misoftware360.com/${og}">
<meta property="og:url" content="https://misoftware360.com/${url}">
<meta name="theme-color" content="${color}">
<link rel="icon" href="${raiz}img/favicon.png">
<link rel="stylesheet" href="${raiz}fonts/inter.css">
<link rel="stylesheet" href="${raiz}demos/kit/kit.css">
<link rel="stylesheet" href="${raiz}demos/kit/motor.css?v=5">
</head>
<body>
<div class="fallo" id="espera"><p class="mut">Abriendo su demo…</p></div>
<script src="${raiz}demos/kit/iconos.js"></script>
<script src="${raiz}demos/kit/kit.js?v=4"></script>
<script src="${raiz}demos/kit/motor.js?v=5"></script>
<script>
fetch('${raiz}demos/ver/fichas/${ficha}.json').then(r => r.json()).then(d => { document.getElementById('espera').remove(); Motor.abrir(Object.assign(d, ${JSON.stringify({ ...cambios, id, limpio: true })})) })
  .catch(() => { document.getElementById('espera').innerHTML = '<h1>No se pudo abrir</h1><p class="mut">Revise su conexión y vuelva a cargar la página.</p>' });
</script>
<script src="${raiz}medir.js" defer></script>
</body>
</html>
`;
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  let n = 0; const LISTA = 'demos/ver/fichas/lista.json', L = JSON.parse(readFileSync(LISTA, 'utf8')), F = { id: 'escuela-de-futbol', titulo: 'Escuela de fútbol', resumen: 'Renovaciones, asistencia desde la cancha y cuánto le deja cada sede.', color: '#16a34a' };
  for (const x of [...L, F]) {
    const d = `demos/${x.id}/`; x.link = 1; if (existsSync(`demos/${x.id}.webp`)) x.img = 1;
    if (existsSync(d + 'index.html') && !readFileSync(d + 'index.html', 'utf8').includes('Motor.abrir')) continue; /* hecho a mano */
    mkdirSync(d, { recursive: true });
    writeFileSync(d + 'index.html', pagina({ url: d, titulo: `${x.titulo}: pruebe el demo`, texto: x.resumen, ficha: x.id, id: x.id, raiz: '../../', og: existsSync(d + 'og.jpg') ? d + 'og.jpg' : 'img/og.jpg', color: x.color })); n++;
  }
  writeFileSync(LISTA, JSON.stringify(L, null, 1)); console.log(n + ' links');
}
