/* Rutas, toques y arranque. */
(async function () {
  'use strict';
  const { $, $$ } = App, S = storage, vista = $('#vista'), menu = $('#menu'), dialogo = $('#dialogo');
  const SECCION = { ejercicio: 'ejercicios', registro: 'progreso', sesion: 'hoy', guia: 'progreso' };
  const partes = h => h.replace(/^#\/?/, '').split('/').map(decodeURIComponent);

  App.ruta = function (opciones = {}) {
    const [r = '', id, extra] = partes(location.hash), nombre = App.vistas[r] ? r : 'hoy';
    App.limpiar();
    if (dialogo.open) dialogo.close();
    document.body.dataset.vista = nombre;
    App.vistas[nombre](vista, id, extra, opciones);
    const sec = SECCION[nombre] || nombre;
    $$('a', menu).forEach((x, i) => { const es = x.dataset.ruta === sec; if (es) { x.setAttribute('aria-current', 'page'); menu.style.setProperty('--i', i); } else x.removeAttribute('aria-current'); });
    App.cuidarPantalla();
    const h = $('h1', vista); document.title = (h ? h.textContent + ' · ' : '') + 'Rutina';
  };
  App.redibujar = () => { const y = scrollY; App.ruta({ quieta: true }); scrollTo(0, y); };

  /* Cada cambio de dirección elige su transición. Volver atrás recupera la altura donde estabas. */
  let anterior = location.hash, ultimaY = 0; const alturas = {};
  addEventListener('scroll', () => { ultimaY = scrollY; }, { passive: true });
  const cambiar = () => {
    const de = partes(anterior)[0] || 'hoy', a = partes(location.hash)[0] || 'hoy';
    if (anterior !== location.hash) alturas[anterior] = ultimaY;
    const vuelve = { ejercicio: 'ejercicios', registro: 'progreso' }[de] === a, y = vuelve ? alturas[location.hash] || 0 : 0;
    anterior = location.hash;
    App.transicion(() => { App.ruta(); scrollTo(0, y); }, vuelve ? 'simple' : a === 'ejercicio' || a === 'sesion' || a === 'registro' ? 'circulo' : 'simple');
  };
  addEventListener('hashchange', cambiar);

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]');
    if (b && App.acciones[b.dataset.a]) App.acciones[b.dataset.a](b, b.dataset);
  });
  /* Teclado, cuando no se está escribiendo ni hay algo enfocado que ya lo use. */
  document.addEventListener('keydown', e => {
    const t = App.teclas && App.teclas[e.key], en = document.activeElement;
    if (!t || e.repeat && e.key === ' ' || e.ctrlKey || e.metaKey || e.altKey || dialogo.open || (en && en.matches('input,textarea,select,a,button'))) return;
    e.preventDefault(); App.toque = null; t();
  });
  addEventListener('ancho', () => { if (!['hoy', 'sesion'].includes(document.body.dataset.vista) && !dialogo.open) App.redibujar(); });
  App.acciones.parar = () => App.abrir(App.paraConsultar.titulo, App.markdown(App.paraConsultar.cuerpo));
  dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });

  await Promise.all([App.cargar(), document.fonts ? Promise.all([document.fonts.load('900 40px Anybody'), document.fonts.load('400 16px "Instrument Sans"')]).catch(() => {}) : null]);
  document.body.classList.add('lista');
  App.ruta({ entrada: true });

  /* Llegó algo del servidor o cambió la conexión. Una sesión a medias no se redibuja. */
  let modoPrevio = S.estado.modo;
  S.alCambiar(async (e, cambio) => {
    const otroModo = modoPrevio !== e.modo; modoPrevio = e.modo;
    if (cambio) await App.recargar();
    const v = document.body.dataset.vista;
    if (v === 'sesion' || dialogo.open) return;
    if (cambio || (v === 'hoy' && otroModo && e.modo === 'sin-sesion')) App.redibujar();
    else if ($('#sync')) { if (e.modo === 'local') App.redibujar(); else $('#sync').innerHTML = App.htmlSync(); }
  });
  let tSync = 0;
  const traer = () => { if (!document.hidden && Date.now() - tSync > 15000) { tSync = Date.now(); S.sincronizar(); } };
  addEventListener('online', () => S.sincronizar());
  document.addEventListener('visibilitychange', traer);
  addEventListener('storage', async e => { if (e.key && e.key.endsWith(':registro')) { await App.recargar(); if (document.body.dataset.vista !== 'sesion') App.redibujar(); } });
  let ancho = innerWidth, tRe;
  addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(tRe); tRe = setTimeout(() => dispatchEvent(new Event('ancho')), 120); });
  traer();
  if (window.isSecureContext && /^http/.test(location.protocol) && navigator.serviceWorker) {
    navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(r => setTimeout(() => { if (r.active) r.active.postMessage('figuras'); }, 4000)).catch(e => console.warn('Sin modo sin conexión:', e.message));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  }
})();
