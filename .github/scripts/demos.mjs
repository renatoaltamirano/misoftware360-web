import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const D = 'demos/ver/fichas/';
const r = await fetch('https://kwanlkpdwlboilkoqdal.supabase.co/rest/v1/rpc/demos_publicos', { method: 'POST', headers: { 'content-type': 'application/json', apikey: 'sb_publishable_3g9rfV7ckQtOt7g5HYsbqg_MUYVOq60' }, body: '{}' });
if (!r.ok) throw new Error('No respondió: ' + r.status);
const L = JSON.parse(readFileSync(D + 'lista.json', 'utf8')); let n = 0;
for (const d of await r.json()) {
  if (!/^[a-z0-9-]{3,50}$/.test(d.id || '') || !d.titulo || L.some(x => x.id === d.id) || existsSync(D + d.id + '.json') || existsSync('demos/' + d.id + '/index.html')) continue; /* ya hay uno del mismo rubro */
  const { titulo, resumen, ...ficha } = d; delete ficha.precio; delete ficha.logo;
  writeFileSync(D + d.id + '.json', JSON.stringify(ficha)); L.push({ id: d.id, titulo, resumen, color: d.color, negocio: d.negocio }); n++;
}
writeFileSync(D + 'lista.json', JSON.stringify(L, null, 1)); console.log(n + ' demos nuevos');
