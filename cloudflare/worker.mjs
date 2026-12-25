/* Sirve la web y guarda el registro. El registro nunca sale sin una sesión válida.
   Con ABIERTA = "si", la web se ve sin entrar y la sesión solo hace falta para compartir el historial;
   nada de lo que se sube es privado (version-publica.mjs). Con cualquier otro valor se cierra todo:
   1. /entrar está detrás de Cloudflare Access, que comprueba el correo.
   2. El Worker verifica esa comprobación y entrega una cookie propia, de larga duración, porque en una
      app instalada en iPhone volver a pasar por el inicio de sesión de Access no es confiable.
   3. Un dispositivo ya conectado puede dar un código de un solo uso para conectar otro.
      Sin ninguno conectado, el código se saca en la computadora con "npm run codigo".
   Si falta configurar Access, por /entrar no entra nadie. */
import { createRemoteJWKSet, jwtVerify } from 'jose';

const DIA = 86400000;
const DURACION = 390 * DIA;            // los navegadores limitan las cookies a 400 días; se renueva con el uso
const MEMORIA = 60000;                 // tiempo que un acceso ya comprobado se recuerda sin ir a la base
const CODIGO_MS = 10 * 60000;
const ALFABETO = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
const MAX_CUERPO = 1000000;
const PUBLICO = /^\/(acceso|manifest\.webmanifest|robots\.txt|iconos\/[\w.-]+|fuentes\/[\w.-]+)$/;

const vistos = new Map();              // hash de cookie → hasta cuándo confiar
const jwks = new Map();

export default {
  async fetch(req, env, ctx) {
    try { return proteger(await rutear(req, env, ctx)); }
    catch (e) { console.error(e); return proteger(json({ error: 'interno' }, 500)); }
  }
};

async function rutear(req, env, ctx) {
  const url = new URL(req.url), ruta = url.pathname, leer = req.method === 'GET' || req.method === 'HEAD';
  if (!leer && req.headers.get('Origin') !== url.origin) return json({ error: 'origen' }, 403);

  if (ruta === '/entrar' && leer) return entrar(req, env, url);
  if (ruta === '/vincular' && req.method === 'POST') return vincular(req, env, url);
  if (PUBLICO.test(ruta) && leer) return env.ASSETS.fetch(req);

  const acceso = await comprobar(req, env, ctx);
  if (!acceso && !(env.ABIERTA === 'si' && leer)) {
    if (leer && (req.headers.get('Accept') || '').includes('text/html')) return ir(url, '/acceso');
    return json({ error: 'sesion', abierta: env.ABIERTA === 'si' }, 401);
  }
  if (ruta.startsWith('/api/')) {
    if (req.method !== 'POST') return json({ error: 'metodo' }, 405);
    if (ruta === '/api/sync') return conCookie(await sincronizar(req, env), acceso);
    if (ruta === '/api/codigo') return crearCodigo(env);
    if (ruta === '/api/salir') return salir(req, env, acceso);
    return json({ error: 'ruta' }, 404);
  }
  if (!leer) return json({ error: 'metodo' }, 405);
  const r = await env.ASSETS.fetch(req);
  return ruta.startsWith('/anim/') ? parcial(req, r) : r;
}

/* ---------- Inicio de sesión ---------- */
async function entrar(req, env, url) {
  const token = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!env.TEAM_DOMAIN || !env.POLICY_AUD || !env.CORREO || !token) return pagina('El acceso con correo no está configurado. Usá un código de otro dispositivo.', 403);
  let correo;
  try {
    if (!jwks.has(env.TEAM_DOMAIN)) jwks.set(env.TEAM_DOMAIN, createRemoteJWKSet(new URL('/cdn-cgi/access/certs', env.TEAM_DOMAIN)));
    const { payload } = await jwtVerify(token, jwks.get(env.TEAM_DOMAIN), { issuer: env.TEAM_DOMAIN, audience: env.POLICY_AUD, algorithms: ['RS256'] });
    correo = payload.email;
  } catch (e) { console.warn('Access rechazado:', e.code || e.message); return pagina('No se pudo comprobar tu identidad.', 403); }
  if (typeof correo !== 'string' || correo.toLowerCase() !== env.CORREO.toLowerCase()) return pagina('Este correo no tiene acceso.', 403);
  return abrir(req, env, url);
}

async function abrir(req, env, url) {
  const token = base64url(crypto.getRandomValues(new Uint8Array(32))), ahora = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM accesos WHERE vence < ?').bind(ahora),
    env.DB.prepare('INSERT INTO accesos (hash, creado, usado, vence, dispositivo) VALUES (?, ?, ?, ?, ?)')
      .bind(await sha(token), ahora, ahora, ahora + DURACION, (req.headers.get('User-Agent') || '').slice(0, 200))
  ]);
  const r = ir(url, '/');
  r.headers.append('Set-Cookie', cookie(token, DURACION));
  return r;
}

async function comprobar(req, env, ctx) {
  const token = (req.headers.get('Cookie') || '').match(/(?:^|;\s*)__Host-sesion=([\w-]{43})(?:;|$)/)?.[1];
  if (!token) return null;
  const hash = await sha(token), ahora = Date.now();
  if (vistos.get(hash) > ahora) return { token, hash };
  const f = await env.DB.prepare('SELECT usado FROM accesos WHERE hash = ? AND vence > ?').bind(hash, ahora).first();
  if (!f) { vistos.delete(hash); return null; }
  if (vistos.size > 100) vistos.clear();
  vistos.set(hash, ahora + MEMORIA);
  const renovar = ahora - f.usado > DIA;
  if (renovar) ctx.waitUntil(env.DB.prepare('UPDATE accesos SET usado = ?, vence = ? WHERE hash = ?').bind(ahora, ahora + DURACION, hash).run());
  return { token, hash, renovar };
}
function conCookie(r, acceso) {
  if (acceso.renovar) r.headers.append('Set-Cookie', cookie(acceso.token, DURACION));
  return r;
}
const cookie = (v, ms) => '__Host-sesion=' + v + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + Math.floor(ms / 1000);

async function salir(req, env, acceso) {
  const { todos } = await cuerpo(req);
  await (todos ? env.DB.batch([env.DB.prepare('DELETE FROM accesos'), env.DB.prepare('DELETE FROM codigos')])
    : env.DB.prepare('DELETE FROM accesos WHERE hash = ?').bind(acceso.hash).run());
  if (todos) vistos.clear(); else vistos.delete(acceso.hash);
  const r = json({ ok: true });
  r.headers.append('Set-Cookie', cookie('', 0));
  return r;
}

async function crearCodigo(env) {
  let c = '';
  while (c.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 240 && c.length < 8) c += ALFABETO[b % 30];
  await env.DB.batch([
    env.DB.prepare('DELETE FROM codigos'),
    env.DB.prepare('INSERT INTO codigos (hash, vence) VALUES (?, ?)').bind(await sha(c), Date.now() + CODIGO_MS)
  ]);
  return json({ codigo: c.slice(0, 4) + '-' + c.slice(4), minutos: CODIGO_MS / 60000 });
}

async function vincular(req, env, url) {
  if (Number(req.headers.get('Content-Length')) > 1000) return pagina('Código no válido.', 400);
  const f = new URLSearchParams(await req.text()), c = (f.get('codigo') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Se borra al leerlo: sirve una sola vez.
  const ok = c.length === 8 && await env.DB.prepare('DELETE FROM codigos WHERE hash = ? AND vence > ? RETURNING hash').bind(await sha(c), Date.now()).first();
  return ok ? abrir(req, env, url) : pagina('Ese código no sirve o ya venció. Pedí otro desde Progreso.', 403);
}

/* ---------- Registro ---------- */
async function sincronizar(req, env) {
  const b = await cuerpo(req), desde = Number.isSafeInteger(b.desde) && b.desde > 0 ? b.desde : 0, lista = Array.isArray(b.cambios) ? b.cambios : [];
  const tope = Date.now() + DIA;
  if (lista.length > 200) return json({ error: 'muchos' }, 413);
  for (const c of lista) {
    const datosOk = c && (c.borrada ? c.datos == null : c.datos && typeof c.datos === 'object' && c.datos.id === c.id && Array.isArray(c.datos.entradas));
    if (!datosOk || typeof c.id !== 'string' || !c.id || c.id.length > 60 || !Number.isSafeInteger(c.modificado) || c.modificado < 0 || c.modificado > tope) return json({ error: 'datos' }, 400);
  }
  if (lista.length) {
    const filas = lista.map(c => ({ id: c.id, m: c.modificado, b: c.borrada ? 1 : 0, d: c.borrada ? null : JSON.stringify(c.datos) }));
    await env.DB.prepare(
      "INSERT INTO registro (id, datos, modificado, borrada, rev) " +
      "SELECT j.value ->> 'id', j.value ->> 'd', j.value ->> 'm', j.value ->> 'b', (SELECT COALESCE(MAX(rev), 0) FROM registro) + j.key + 1 FROM json_each(?1) AS j WHERE true " +
      'ON CONFLICT (id) DO UPDATE SET datos = excluded.datos, modificado = excluded.modificado, borrada = excluded.borrada, rev = excluded.rev WHERE excluded.modificado > registro.modificado'
    ).bind(JSON.stringify(filas)).run();
  }
  const LIMITE = 300;
  const { results } = await env.DB.prepare('SELECT id, datos, modificado, borrada, rev FROM registro WHERE rev > ? ORDER BY rev LIMIT ?').bind(desde, LIMITE).all();
  return json({
    rev: results.length ? results[results.length - 1].rev : desde, mas: results.length === LIMITE,
    cambios: results.map(f => ({ id: f.id, modificado: f.modificado, borrada: !!f.borrada, datos: f.datos ? JSON.parse(f.datos) : null }))
  });
}

/* ---------- Utilidades ---------- */
async function cuerpo(req) {
  const t = await req.text();
  if (t.length > MAX_CUERPO) throw new Error('cuerpo demasiado grande');
  const v = JSON.parse(t || '{}');
  return v && typeof v === 'object' ? v : {};
}
const json = (v, status = 200) => new Response(JSON.stringify(v), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const ir = (url, ruta) => new Response(null, { status: 303, headers: { Location: new URL(ruta, url).href, 'Cache-Control': 'no-store' } });
const base64url = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const sha = async t => base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))));
const pagina = (texto, status) => new Response('<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rutina</title><body style="font:18px/1.5 system-ui,sans-serif;background:#ff5b3a;color:#1b1012;margin:0;padding:15vh 24px"><p>' + texto + '</p><p><a style="color:#1b1012" href="/acceso">Volver</a></p>', { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

/* Safari solo reproduce video si el servidor responde a los pedidos por partes. */
async function parcial(req, r) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('Range') || '');
  if (!m || r.status !== 200) return r;
  const b = await r.arrayBuffer(), a = Number(m[1]), z = Math.min(m[2] ? Number(m[2]) : b.byteLength - 1, b.byteLength - 1), h = new Headers(r.headers);
  if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + b.byteLength } });
  h.set('Content-Range', 'bytes ' + a + '-' + z + '/' + b.byteLength); h.set('Content-Length', String(z - a + 1));
  return new Response(b.slice(a, z + 1), { status: 206, headers: h });
}

function proteger(r) {
  const s = new Response(r.body, r), h = s.headers;
  h.set('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'same-origin');
  h.set('X-Robots-Tag', 'noindex, nofollow');
  h.set('Strict-Transport-Security', 'max-age=31536000');
  if (h.get('Cache-Control') !== 'no-store') h.set('Cache-Control', 'private, no-cache');
  if (/^video\//.test(h.get('Content-Type') || '')) h.set('Accept-Ranges', 'bytes');
  return s;
}
