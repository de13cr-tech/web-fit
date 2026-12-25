/* Base común: datos, estado, textos, avisos, sonido y transiciones. Las pantallas se registran en App.vistas. */
(function (g) {
  'use strict';
  const L = g.logica, S = g.storage;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kg = L.kg, guion = t => String(t).replace(/(\d)-(\d)/g, '$1–$2');

  /* Un color por día, según su lugar en la semana. Si la rutina cambia de días, los colores siguen alcanzando. */
  const { tinta: TINTA, papel: PAPEL, dias: COLORES, general: GENERAL, fichas: FICHAS } = g.COLORES;

  /* Está en rutina.md, no en los .json. */
  const CALENTAMIENTO = ['20 círculos de brazos', '10 bisagras de cadera', '10 sentadillas al aire', '10 «gato-camello»', '60–90 s marchando en el sitio',
    'Una serie ligera, con la mitad del peso, del primer ejercicio de piernas y del primero de empuje'];

  const App = { $, $$, esc, kg, guion, TINTA, PAPEL, COLORES, GENERAL, CALENTAMIENTO, vistas: {}, acciones: {}, sesiones: [], borrador: null, ajustes: {}, alSalir: [] };

  /* ---------- Datos ---------- */
  App.cargar = async function () {
    let D = g.DATOS;
    if (location.protocol.startsWith('http')) {
      try {
        const leer = async (r, tipo) => { const x = await fetch(r, { cache: 'no-cache' }); if (!x.ok) throw new Error(r); return x[tipo](); };
        const [rutina, ejercicios, progresion, perfil] = await Promise.all([
          leer('data/rutina.json', 'json'), leer('data/ejercicios.json', 'json'), leer('progresion-y-cambios.md', 'text'), leer('perfil-y-reglas.md', 'text')]);
        D = { rutina, ejercicios, progresion, perfil };
      } catch (e) { console.warn('Uso la copia incluida en js/datos.js:', e.message); }
    }
    App.D = D;
    App.EJ = new Map(D.ejercicios.ejercicios.map(e => [e.id, e]));
    App.DIAS = new Map(D.rutina.dias.map(d => [d.id, d]));
    App.ORDEN = D.rutina.programa.ordenSemanal;
    const pr = App.PR = D.rutina.programa;
    App.DESCANSO = pr.descansoSeg || 75;
    App.META = (parseInt(pr.duracionBloqueRango, 10) || 8) * pr.diasPorSemana;   // discos de la pila: un bloque completo
    App.cita = (D.progresion.match(/^>\s?(?:Recordá:\s*)?(.*)$/m) || [])[1];
    App.paraConsultar = secciones(D.perfil).find(s => /parar/i.test(s.titulo));
    try { App.sesiones = L.alDia(await S.getLogs(), App.PR); App.borrador = await S.getDraft(); App.ajustes = await S.getSettings(); }
    catch (e) { App.aviso('Este navegador no deja guardar datos. Podés ver la rutina, pero no se va a registrar nada.', 9000); }
    if (App.borrador && !App.DIAS.has(App.borrador.diaId)) App.borrador = null;
  };
  App.recargar = async () => { App.sesiones = L.alDia(await S.getLogs(), App.PR); };
  App.guardarBorrador = () => S.saveDraft(App.borrador).catch(() => App.aviso('No se pudo guardar el avance en este navegador.'));
  App.guardarAjustes = () => S.saveSettings(App.ajustes).catch(() => {});

  /* ---------- Textos ---------- */
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
  const SEMANA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  App.nombre = id => (App.EJ.get(id) || { nombre: id }).nombre;
  App.corto = id => App.nombre(id).replace(/\s*\(.*\)$/, '');
  App.fecha = (f, conDia) => {
    const [a, m, d] = f.split('-').map(Number), hoy = L.fechaLocal();
    const base = d + ' ' + MESES[m - 1] + (f.slice(0, 4) !== hoy.slice(0, 4) ? ' ' + a : '');
    return conDia ? SEMANA[new Date(a, m - 1, d).getDay()] + ' ' + base : base;
  };
  App.hace = f => { const n = L.diasEntre(f, L.fechaLocal()); return n <= 0 ? 'hoy' : n === 1 ? 'ayer' : 'hace ' + n + ' días'; };
  App.plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
  App.dosis = (p, series) => {
    const o = L.objetivo(p), r = o.min === o.max ? o.min : o.min + '–' + o.max;
    return (series || p.series) + ' × ' + r + (o.tipo === 'segundos' ? ' s' : '') + (p.porLado ? ' por lado' : '');
  };
  App.resumenSeries = series => {
    if (new Set(series.map(s => s.peso)).size === 1) {
      const p = series[0].peso;
      return (p != null ? App.cargaCorta(p) + ' × ' : '') + series.map(L.cantidad).join(', ') + (series[0].segundos != null ? ' s' : '');
    }
    return series.map(s => (s.peso != null ? App.cargaCorta(s.peso) + ' × ' : '') + L.cantidad(s) + (s.segundos != null ? ' s' : '')).join(' · ');
  };
  /* ---------- Discos ---------- */
  App.carga = k => L.carga(k, App.PR);
  App.cargaCorta = k => App.carga(k).replace(' por lado', '');
  const LADO = d => d.map((lb, i) => '<i class="d' + String(lb).replace('.', '') + '" style="--i:' + i + '"></i>').join('');
  const barra = d => '<span class="barra"><span class="lado izq">' + LADO(d) + '</span><span class="lado">' + LADO(d) + '</span></span>';
  const dosManos = p => /^2/.test((App.EJ.get(p.exerciseId) || {}).equipo || '');
  /* La mancuerna armada, o las dos cuando el ejercicio lleva dos. */
  App.mancuernas = (p, k) => {
    const e = L.escalon(k, L.escalones(p, App.PR)) || L.escalon(k, L.escalones({ unaMancuerna: true }, App.PR));
    return !e || !e.discos ? '' : '<span class="barras-m" aria-hidden="true">' + (dosManos(p) ? barra(e.discos) + barra(e.otra || e.discos) : barra(e.discos)) + '</span>';
  };
  /* «5 + 2,5 lb por lado» y debajo los kilos aproximados. Si las dos mancuernas se arman distinto, se dice cómo. */
  App.cargaTexto = (p, k) => {
    const e = L.escalon(k, L.escalones(p, App.PR)), otra = e && e.otra && dosManos(p) ? e.otra : null;
    return k ? { a: App.carga(k), b: otra ? 'una con ' + e.discos.map(kg).join(' + ') + ', la otra con ' + otra.map(kg).join(' + ') : e && e.lb ? '≈ ' + kg(k) + ' kg' + (dosManos(p) ? ' cada una' : '') : 'no sale de tus discos' } : { a: 'Sin peso', b: 'solo tu cuerpo' };
  };
  App.cargaFila = (p, k) => { if (!k) return ''; const e = L.escalon(k, L.escalones(p, App.PR)); return '<span class="f-n">' + (e ? '<span class="barras-m" aria-hidden="true">' + barra(e.discos) + '</span>' : '') + '<span class="f-c">' + App.cargaCorta(k) + '</span></span>'; };
  /* Nombre en 1 a 3 renglones parejos, para el letrero. */
  App.renglones = (t, max = 3) => {
    const p = t.toUpperCase().split(' '), n = Math.min(max, p.length, Math.max(1, Math.ceil(t.length / 11)));
    let mejor = [t.toUpperCase()], nota = Infinity;
    (function cortar(i, r) {
      if (r.length === n) { if (i === p.length) { const l = r.map(x => x.length), v = Math.max(...l) * 2 - Math.min(...l); if (v < nota) { nota = v; mejor = r; } } return; }
      for (let j = i + 1; j <= p.length - (n - r.length - 1); j++) cortar(j, r.concat(p.slice(i, j).join(' ')));
    })(0, []);
    return mejor;
  };
  /* Kilos movidos: peso × repeticiones × mancuernas × lados. Los ejercicios por tiempo no suman. */
  const porId = id => { for (const d of App.D.rutina.dias) { const p = L.plan(d).find(x => x.exerciseId === id); if (p) return p; } return null; };
  App.prescripcion = porId;
  App.kilos = s => s.entradas.reduce((t, e) => {
    const x = App.EJ.get(e.exerciseId), p = porId(e.exerciseId), f = (x && /^2/.test(x.equipo) ? 2 : 1) * (p && p.porLado ? 2 : 1);
    return t + e.series.reduce((u, r) => u + (r.peso || 0) * (r.reps || 0) * f, 0);
  }, 0);
  App.miles = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');

  /* ---------- Markdown mínimo para los .md del folder ---------- */
  const enLinea = App.enLinea = t => esc(t.replace(/\s*\(ver `[^`]+`\)/g, '')).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  App.markdown = t => {
    const out = []; let lista = null, par = [];
    const cerrarPar = () => { if (par.length) { out.push('<p>' + enLinea(par.join(' ')) + '</p>'); par = []; } };
    const cerrar = () => { cerrarPar(); if (lista) { out.push('</' + lista + '>'); lista = null; } };
    t.split(/\r?\n/).forEach(l => {
      let m;
      if (!l.trim()) { cerrarPar(); return; }
      if (/^---+$/.test(l.trim())) { cerrar(); return; }
      if ((m = l.match(/^(#{1,4})\s+(.*)/))) { cerrar(); const n = Math.max(3, m[1].length); out.push('<h' + n + '>' + enLinea(m[2]) + '</h' + n + '>'); return; }
      if ((m = l.match(/^>\s?(.*)/))) { cerrar(); out.push('<blockquote>' + enLinea(m[1]) + '</blockquote>'); return; }
      if ((m = l.match(/^(?:([-*])|\d+\.)\s+(.*)/))) {
        cerrarPar(); const tipo = m[1] ? 'ul' : 'ol';
        if (lista !== tipo) { cerrar(); out.push('<' + tipo + '>'); lista = tipo; }
        out.push('<li>' + enLinea(m[2]) + '</li>'); return;
      }
      if (lista && !par.length) cerrar();
      par.push(l.trim());
    });
    cerrar();
    return out.join('');
  };
  /* Parte un .md por sus «##». Las secciones dirigidas a quien construye la app no se muestran. */
  const secciones = App.secciones = md => md.split(/^## /m).slice(1).map(s => {
    const n = s.indexOf('\n');
    return { titulo: s.slice(0, n).trim().replace(/\s*\((?:mostrar|ventana)[^)]*\)/, '').replace(/^\d+\.\s*/, ''), cuerpo: s.slice(n + 1) };
  }).filter(s => !/\bla app\b/.test(s.titulo));

  /* ---------- Músculos ---------- */
  App.MUSCULO = { chest: 'Pecho', 'upper-back': 'Espalda', 'lower-back': 'Espalda baja', trapezius: 'Trapecio', deltoids: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps', forearm: 'Antebrazos',
    abs: 'Abdomen', obliques: 'Oblicuos', gluteal: 'Glúteos', quadriceps: 'Cuádriceps', hamstring: 'Isquios', adductors: 'Aductores', calves: 'Pantorrillas', tibialis: 'Tibiales' };
  const DE_GRUPO = [[/cu[áa]dr/i, 'quadriceps'], [/gl[úu]te/i, 'gluteal'], [/isquio/i, 'hamstring'], [/pantorr/i, 'calves'], [/pecho/i, 'chest'], [/tr[íi]ceps/i, 'triceps'], [/b[íi]ceps|braquial/i, 'biceps'],
    [/hombro|delto/i, 'deltoids'], [/trapecio/i, 'trapezius'], [/espalda/i, 'upper-back'], [/antebrazo/i, 'forearm'], [/oblicuo/i, 'obliques'], [/core|abd/i, 'abs']];
  App.musculos = id => {
    if (g.MUSCULOS[id]) return g.MUSCULOS[id];
    const l = ((App.EJ.get(id) || {}).grupos || []), s = l.map(t => (DE_GRUPO.find(x => x[0].test(t)) || [])[1]).filter(Boolean);
    return { p: s.slice(0, 1), s: s.slice(1), n: l.map((t, i) => [t, i ? '' : 'principal']) };
  };
  /* Silueta de frente y de espaldas. nivel(slug) → 0..1; tocable: cada músculo responde al dedo. */
  App.cuerpo = (nivel, tocable) => {
    const C = g.CUERPO, lado = (l, borde, vb, t) => '<svg viewBox="' + vb + '" role="img" aria-label="' + t + '"><path class="silueta" d="' + borde + '"/>' + l.map(m => {
      const v = nivel(m.s), activo = tocable && App.MUSCULO[m.s];
      return '<g class="mus' + (v ? ' on' : '') + '" data-m="' + m.s + '"' + (activo ? ' data-a="musculo"' : '') + ' style="--v:' + v + '">' + m.d.map(d => '<path d="' + d + '"/>').join('') + '</g>';
    }).join('') + '</svg>';
    return '<div class="cuerpos">' + lado(C.frente, C.bordeFrente, '40 60 644 1310', 'Músculos de frente') + lado(C.atras, C.bordeAtras, '764 60 644 1310', 'Músculos de espaldas') + '</div>';
  };

  /* Miniatura recortada sobre un disco. */
  App.mini = (id, clase = '') => '<span class="mini ' + clase + (g.FIGURAS[id] ? '' : ' sin') + '">' + (g.FIGURAS[id] ? '<img src="figuras/' + esc(id) + '-m.webp" alt="" loading="lazy">' : esc(App.corto(id)[0])) + '</span>';

  /* ---------- Avisos y diálogos ---------- */
  let tAviso;
  App.aviso = (texto, ms = 4000, accion) => {
    const a = $('#aviso');
    a.innerHTML = '<span>' + esc(texto) + '</span>' + (accion ? '<button type="button">' + esc(accion.texto) + '</button>' : '');
    a.hidden = false; a.classList.remove('entra'); void a.offsetWidth; a.classList.add('entra');
    if (accion) $('button', a).onclick = () => { a.hidden = true; accion.hacer(); };
    clearTimeout(tAviso); tAviso = setTimeout(() => { a.hidden = true; }, ms);
  };
  App.abrir = (titulo, cuerpo, botones = [], clase = '') => {
    const d = $('#dialogo');
    d.className = clase;
    d.innerHTML = '<div class="d-cab"><h2 id="dialogo-titulo">' + esc(titulo) + '</h2><button type="button" class="redondo" data-cerrar aria-label="Cerrar">' + App.icono.x + '</button></div><div class="d-cuerpo">' + cuerpo + '</div>' +
      (botones.length ? '<div class="d-pie">' + botones.map((b, i) => '<button type="button" class="boton ' + (b.clase || '') + '" data-b="' + i + '">' + esc(b.texto) + '</button>').join('') + '</div>' : '');
    $('[data-cerrar]', d).onclick = () => d.close();
    $$('[data-b]', d).forEach(b => { b.onclick = () => { d.close(); const f = botones[b.dataset.b].hacer; if (f) f(); }; });
    if (!d.open) d.showModal();
    return d;
  };

  App.sugerir = (p, descarga, sesiones = App.sesiones) => L.sugerir(p, sesiones, App.PR, { descarga, hoy: L.fechaLocal() });

  App.icono = {
    x: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    sigue: '<svg class="i chico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg>',
    atras: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>',
    mas: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
    menos: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg>',
    lista: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
    ok: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.500l5.500 5.500L20 6.500"/></svg>',
    sonido: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h4l5 4.500v-14l-5 4.500zM16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11"/></svg>',
    voz: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11h-9l-5 4v-4H4zM8.500 9.500h7M8.500 12.500h4"/></svg>',
    mudo: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h4l5 4.500v-14l-5 4.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/></svg>'
  };

  /* ---------- Sonido y voz ---------- */
  let audio = null;
  App.audio = () => {                       // hay que llamarlo dentro de un toque para que iPhone lo permita
    if (!audio && g.AudioContext) audio = new AudioContext();
    if (audio && audio.state === 'suspended') audio.resume();
  };
  App.modoSonido = () => App.ajustes.sonido || 'sonido';
  App.tono = (hz, dur = 0.12, vol = 0.18, cuando = 0) => {
    if (!audio || App.modoSonido() === 'mudo') return;
    try {
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + cuando;
      o.type = 'triangle'; o.frequency.value = hz;
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* sin sonido */ }
  };
  /* Disco que entra en la barra (o sale): golpe seco y cola metálica. */
  App.metal = entra => { App.tono(entra ? 1240 : 930, 0.05, 0.1); App.tono(entra ? 1870 : 1390, 0.16, 0.05, 0.035); App.tono(196, 0.07, 0.16); if (navigator.vibrate) navigator.vibrate(14); };
  App.fanfarria = () => { [392, 523, 659, 784].forEach((h, i) => App.tono(h, 0.28, 0.2, i * 0.11)); if (navigator.vibrate) navigator.vibrate([60, 60, 120]); };
  App.decir = t => {
    if (App.modoSonido() !== 'voz' || !g.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices();
    u.voice = v.find(x => /^es[-_](CR|MX|US|419|CO)/i.test(x.lang)) || v.find(x => /^es/i.test(x.lang)) || null; u.lang = u.voice ? u.voice.lang : 'es-MX'; u.rate = 1.15;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  App.botonSonido = () => { const m = App.modoSonido(); return '<button type="button" class="redondo" data-a="sonido" aria-label="' + { sonido: 'Sonido encendido', voz: 'Voz encendida', mudo: 'En silencio' }[m] + '. Tocá para cambiar">' + App.icono[m] + '</button>'; };
  App.acciones.sonido = b => {
    const m = { sonido: 'voz', voz: 'mudo', mudo: 'sonido' }[App.modoSonido()]; App.ajustes.sonido = m; App.guardarAjustes(); App.audio();
    b.outerHTML = App.botonSonido(); App.aviso({ sonido: 'Con sonido', voz: 'Con voz: cuenta las repeticiones', mudo: 'En silencio' }[m], 1800); if (m === 'voz') App.decir('Uno'); else App.tono(660);
  };

  /* La pantalla se queda encendida mientras se entrena. */
  let pantalla = null, pidiendo = false;
  App.cuidarPantalla = async () => {
    const debe = !document.hidden && !!App.borrador && !App.borrador.editando && document.body.dataset.vista === 'sesion';
    if (!navigator.wakeLock || pidiendo) return;
    if (!debe) { if (pantalla) pantalla.release().catch(() => {}); pantalla = null; return; }
    if (pantalla && !pantalla.released) return;
    pidiendo = true;
    try { pantalla = await navigator.wakeLock.request('screen'); } catch (e) { pantalla = null; }
    pidiendo = false;
  };
  document.addEventListener('visibilitychange', App.cuidarPantalla);

  /* ---------- Color y cambio de pantalla ---------- */
  App.pintar = ([fondo, disco]) => {
    const r = document.documentElement;
    r.style.setProperty('--fondo', fondo); r.style.setProperty('--disco', disco);
    $('meta[name=theme-color]').content = fondo;
  };
  App.colorDia = id => COLORES[Math.max(0, App.ORDEN.indexOf(id)) % COLORES.length];
  App.ficha = id => FICHAS[Math.max(0, App.ORDEN.indexOf(id)) % FICHAS.length];   // el disco con la letra del día
  App.colorEj = id => { const i = [...App.EJ.keys()].indexOf(id); return COLORES[(i < 0 ? 0 : i * 5 + Math.floor(i / 4)) % 4]; };
  App.toque = null;                         // último punto tocado: de ahí nace el círculo
  addEventListener('pointerdown', e => { App.toque = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  /* tipo: circulo (crece desde el toque), sube, simple */
  App.transicion = (fn, tipo = 'simple') => {
    const r = document.documentElement;
    if (!document.startViewTransition || Escena.quieto() || document.hidden) { fn(); return Promise.resolve(); }
    const [x, y] = App.toque || [innerWidth / 2, innerHeight / 2];
    r.style.setProperty('--tx', x + 'px'); r.style.setProperty('--ty', y + 'px'); r.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
    r.dataset.tr = tipo;
    const t = document.startViewTransition(fn);
    t.ready.catch(() => {});                // otra transición la reemplazó
    return t.finished.catch(() => {}).then(() => { delete r.dataset.tr; });
  };
  /* Suelta lo que dejó andando la pantalla anterior. */
  App.limpiar = () => { App.teclas = null; App.alSalir.splice(0).forEach(f => f()); };
  App.conMouse = () => g.matchMedia('(hover:hover) and (pointer:fine)').matches;
  App.escena = canvas => { const e = new Escena(canvas); App.alSalir.push(() => e.cerrar()); return e; };
  /* Aparece al entrar en pantalla. */
  App.revelar = raiz => {
    if (Escena.quieto() || !g.IntersectionObserver) return;
    const o = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); o.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
    $$('[data-r]', raiz).forEach((e, i) => { e.style.setProperty('--n', i % 4); o.observe(e); }); App.alSalir.push(() => o.disconnect());
  };

  g.App = App;
})(window);
