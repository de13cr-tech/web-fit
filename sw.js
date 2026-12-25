/* Deja la app disponible sin conexión. cloudflare/preparar.mjs escribe aquí la lista de archivos con su huella:
   al publicar, el teléfono baja solo lo que cambió. No se usa al abrir la web con doble clic. */
'use strict';
const LISTA = /*LISTA*/{};
const CACHE = 'rutina';
const clave = r => r + '?h=' + LISTA[r][0];
const RED = /^\/(api\/|cdn-cgi\/|entrar$|vincular$|acceso$)/;

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all(Object.keys(LISTA).filter(r => LISTA[r][1]).map(async r => { if (!(await c.match(clave(r)))) await bajar(c, r); }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), vigentes = new Set(Object.keys(LISTA).map(clave));
  for (const p of await c.keys()) { const u = new URL(p.url); if (!vigentes.has(u.pathname + u.search)) await c.delete(p); }
  await self.clients.claim();
})()));

/* La página lo pide cuando ya terminó de cargar: así los ejercicios se mueven también sin conexión. */
self.addEventListener('message', e => { if (e.data === 'figuras') e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const r of Object.keys(LISTA)) if (!LISTA[r][1] && !(await c.match(clave(r)))) await bajar(c, r).catch(() => {});
})()); });

async function bajar(c, ruta) {
  const r = await fetch(ruta, { cache: 'no-cache', credentials: 'same-origin' });
  if (!r.ok || r.redirected) throw new Error(ruta + ': ' + r.status);
  await c.put(clave(ruta), r.clone());
  return r;
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || RED.test(u.pathname)) return;
  const ruta = u.pathname === '/index.html' ? '/' : u.pathname;
  if (!LISTA[ruta]) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    return (await c.match(clave(ruta))) || bajar(c, ruta);
  })());
});
