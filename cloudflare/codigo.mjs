/* Da un código de un solo uso para entrar a la web sin pasar por el correo.
   Usa la sesión de Cloudflare de esta computadora. Vence en 10 minutos, o en un día con --dia.
   Con --local lo hace en la base de prueba. */
import { createHash, randomInt } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ALFABETO = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';     // el mismo de worker.mjs
const c = Array.from({ length: 8 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('');
const hash = createHash('sha256').update(c).digest('base64url'), dia = process.argv.includes('--dia'), vence = Date.now() + (dia ? 1440 : 10) * 60000;
const wrangler = fileURLToPath(new URL('./node_modules/wrangler/bin/wrangler.js', import.meta.url));

execFileSync(process.execPath, [wrangler, 'd1', 'execute', 'rutina', process.argv.includes('--local') ? '--local' : '--remote', '--yes',
  '--command', `DELETE FROM codigos; INSERT INTO codigos (hash, vence) VALUES ('${hash}', ${vence});`],
{ cwd: fileURLToPath(new URL('.', import.meta.url)), stdio: ['ignore', 'ignore', 'inherit'] });
console.log('\n  Código: ' + c.slice(0, 4) + '-' + c.slice(4) + '\n  Sirve una vez y vence en ' + (dia ? 'un día' : '10 minutos') + '.\n');
