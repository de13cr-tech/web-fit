/* Regenera js/datos.js, la copia de la rutina que usa la web cuando se abre con doble clic
   (el navegador no deja leer archivos .json sueltos en ese modo).
   Uso, dentro de Seguimiento-fisico-web:  node herramientas/actualizar-datos.mjs
   Con una ruta al final trabaja sobre esa copia; así la usa cloudflare/preparar.mjs. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const raiz = process.argv[2] ? pathToFileURL(join(process.argv[2], '/')) : new URL('../', import.meta.url);
const leer = r => readFileSync(new URL(r, raiz), 'utf8').replace(/^\uFEFF/, '');
const datos = {
  rutina: JSON.parse(leer('data/rutina.json')),
  ejercicios: JSON.parse(leer('data/ejercicios.json')),
  progresion: leer('progresion-y-cambios.md'),
  perfil: leer('perfil-y-reglas.md')
};
writeFileSync(new URL('js/datos.js', raiz),
  '/* Generado por herramientas/actualizar-datos.mjs. No editar a mano: cambiá data/*.json o los .md y volvé a generarlo. */\n' +
  'window.DATOS = ' + JSON.stringify(datos, null, 1) + ';\n');
console.log('js/datos.js actualizado: ' + datos.ejercicios.ejercicios.length + ' ejercicios, ' + datos.rutina.dias.length + ' días.');
