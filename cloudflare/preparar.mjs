/* Junta en cloudflare/publico/ solo lo que la web necesita y arma el service worker.
   Todo lo que no está en esta lista (README, este folder, láminas con fotos, etc.) no se sube. */
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { CAMBIOS, PROHIBIDO } from './version-publica.mjs';

const aqui = fileURLToPath(new URL('.', import.meta.url)), raiz = join(aqui, '..'), salida = join(aqui, 'publico');
const abierta = JSON.parse(readFileSync(join(aqui, 'wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, '')).vars.ABIERTA === 'si';

const CARPETAS = { js: /\.js$/, fuentes: /\.woff2$/, data: /\.json$/, iconos: /\.png$/, figuras: /\.webp$/ };
const SUELTOS = ['index.html', 'acceso.html', 'estilos.css', 'manifest.webmanifest', 'progresion-y-cambios.md', 'perfil-y-reglas.md'];

rmSync(salida, { recursive: true, force: true });
mkdirSync(salida, { recursive: true });
let archivos = [...SUELTOS];
for (const [c, re] of Object.entries(CARPETAS)) {
  if (!existsSync(join(raiz, c))) continue;
  for (const f of readdirSync(join(raiz, c)).sort()) if (re.test(f)) archivos.push(c + '/' + f);
}
for (const f of archivos) cpSync(join(raiz, f), join(salida, f), { recursive: true });

if (abierta) for (const [f, cambios] of Object.entries(CAMBIOS)) {
  let t = readFileSync(join(salida, f), 'utf8').replace(/\r\n/g, '\n');
  for (const [de, a] of cambios) {
    const n = t.replace(de, a);
    if (n === t) throw new Error(f + ': no encontré «' + de + '». Revisá version-publica.mjs.');
    t = n;
  }
  writeFileSync(join(salida, f), t);
}
execFileSync(process.execPath, [join(raiz, 'herramientas', 'actualizar-datos.mjs'), salida], { stdio: 'inherit' });
if (abierta) for (const f of archivos) {
  const m = /\.(html|js|json|md|css|webmanifest)$/.test(f) && readFileSync(join(salida, f), 'utf8').match(PROHIBIDO);
  if (m) throw new Error(f + ' menciona «' + m[0] + '» y la web se publica sin inicio de sesión. No se publicó nada.');
}

let bytes = 0;
const lista = {};
for (const f of archivos) {
  bytes += statSync(join(salida, f)).size;
  if (f === 'acceso.html') continue;
  // Las hojas de cuadros pesan: se bajan después de abrir, sin demorar la instalación. Las miniaturas van de una vez.
  lista[f === 'index.html' ? '/' : '/' + f] = [createHash('sha256').update(readFileSync(join(salida, f))).digest('hex').slice(0, 12), /^figuras\/(?!.*-m\.webp)/.test(f) ? 0 : 1];
}
writeFileSync(join(salida, 'sw.js'), readFileSync(join(raiz, 'sw.js'), 'utf8').replace('/*LISTA*/{}', JSON.stringify(lista)));
writeFileSync(join(salida, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('publico/ listo: ' + archivos.length + ' archivos, ' + (bytes / 1048576).toFixed(1) + ' MB' + (abierta ? ', versión abierta: la puede ver cualquiera con la dirección.' : '.'));
