/* Hoy: el cartel del día. La figura entrena a su tempo, las letras cargan el peso y se desliza entre días. */
(function () {
  'use strict';
  const { $, $$, esc, kg, guion } = App, L = logica;
  let elegido = null, suave = null, muestra = 0;

  /* Lo que se entrena, en una palabra por renglón: abre con el primer ejercicio y sigue con lo que ese día tiene de distinto. */
  let letreros = null;
  function palabras(dia) {
    if (!letreros) {
      letreros = {}; const usadas = new Set(), corto = t => t.replace(/\s*\(.*\)/, '').replace(/^Isquiotibiales$/, 'Isquios').toUpperCase();
      App.ORDEN.forEach(id => {
        const l = L.plan(App.DIAS.get(id)).map(p => ((App.EJ.get(p.exerciseId) || {}).grupos || []).map(corto)).filter(x => x.length);
        const r = l.length ? [l[0].find(t => !usadas.has(t)) || l[0][0]] : ['DÍA ' + id];
        for (const solo of [true, false]) for (const g of l) if (r.length < 3 && !r.includes(g[0]) && g[0].length < 12 && (!solo || !usadas.has(g[0]))) r.push(g[0]);
        r.forEach(t => usadas.add(t)); letreros[id] = r;
      });
    }
    return letreros[dia.id] || ['DÍA ' + dia.id];
  }
  const minutos = () => guion(L.enArranque(App.PR, App.sesiones, L.fechaLocal()) && App.PR.arranque.duracionMin ? App.PR.arranque.duracionMin : App.PR.duracionMin);

  function fila(p, desc) {
    const s = App.sugerir(p, desc);
    return '<li data-r><a class="fila" href="#/ejercicio/' + esc(p.exerciseId) + '">' + App.mini(p.exerciseId) +
      '<span class="f-t"><b>' + esc(App.corto(p.exerciseId)) + '</b><small>' + App.dosis(p, s.series) + '</small></span>' +
      App.cargaFila(p, s.peso) + '</a></li>';
  }
  const bloques = (dia, desc) => dia.superseries.map(s => s.ejercicios).concat(dia.cierre.map(e => [e]))
    .map(l => '<ol class="bloque' + (l.length > 1 ? ' juntos' : '') + '">' + l.map(p => fila(p, desc)).join('') + '</ol>').join('');

  App.listaSenales = sn => {
    const r = [];
    if (sn.descarga) r.push(['Toca una semana suave', 'El rendimiento bajó dos sesiones seguidas. Hacé 2 series y un escalón menos: activá «Semana suave» en Hoy y se ajusta solo.']);
    sn.subir.forEach(x => r.push([App.corto(x.id) + ': pasá a ' + App.carga(x.peso), x.texto, x.id]));
    sn.dificultad.forEach(x => r.push([App.corto(x.id) + ': aumentá la dificultad', x.texto, x.id]));
    if (sn.estancados.length) r.push(['Sin avance en 3 sesiones: ' + sn.estancados.map(App.corto).join(', '), 'Revisá primero sueño y comida. Si están bien, cambiá ese ejercicio por otro del mismo movimiento.']);
    return r;
  };
  App.htmlSenales = l => '<ul class="senales">' + l.map(([t, d, id]) => '<li data-r>' + (id ? '<a href="#/progreso/' + esc(id) + '">' : '<div>') + '<b>' + esc(t) + '</b><span>' + esc(d) + '</span>' + (id ? '</a>' : '</div>') + '</li>').join('') + '</ul>';

  /* En Safari de iPhone, y solo si todavía no está instalada. */
  function instalar() {
    const iphone = /iPhone|iPod/.test(navigator.userAgent), instalada = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    if (!iphone || instalada || storage.estado.modo === 'local' || App.ajustes.sinInstalar) return '';
    return '<section data-r><h2>Ponela en tu inicio</h2><p>Tocá Compartir y luego «Agregar a inicio». Queda como una app, a pantalla completa y sin conexión.</p><button type="button" class="texto" data-a="no-instalar">No mostrar más</button></section>';
  }
  App.acciones['no-instalar'] = () => { App.ajustes.sinInstalar = true; App.guardarAjustes(); App.redibujar(); };

  App.vistas.hoy = function (vista, _, __, op) {
    const hoy = L.fechaLocal(), ses = App.sesiones, sugerido = L.diaSugerido(App.D.rutina, ses), b = App.borrador;
    const diaId = elegido || (b && !b.editando ? b.diaId : sugerido), dia = App.DIAS.get(diaId) || App.D.rutina.dias[0], plan = L.plan(dia);
    const desc = suave == null ? L.enDescarga(ses, hoy) : suave, ult = ses[ses.length - 1], sem = L.sesionesSemana(ses, hoy), falta = App.PR.diasPorSemana;
    const seguidas = ult && L.diasEntre(ult.fecha, hoy) <= 1 && L.diasEntre(ult.fecha, hoy) >= 0;
    const ids = new Set(plan.map(p => p.exerciseId)), sn = App.listaSenales(L.senales(App.D.rutina, ses, hoy)), mias = sn.filter(x => !x[2] || ids.has(x[2]));
    App.pintar(App.colorDia(dia.id));
    if (!op.dia) muestra = 0;
    vista.innerHTML =
      '<section class="cartel' + (op.entrada ? ' estreno' : '') + '"><header class="tope"><p>' + (b && !b.editando && b.diaId === dia.id ? 'En curso' : dia.id === sugerido ? (seguidas ? 'Lo que sigue' : 'Hoy toca') : 'También podés') + '<small>' + minutos() + ' min</small></p>' +
      '<div class="dias" role="group" aria-label="Elegir día">' + App.ORDEN.map(d => '<button type="button" data-a="dia" data-d="' + esc(d) + '" aria-label="Día ' + esc(d) + '" aria-pressed="' + (d === dia.id) + '">' + esc(d) + '</button>').join('') + '</div></header>' +
      '<h1 class="oculto">Día ' + esc(dia.id) + ': ' + esc(palabras(dia).join(', ').toLowerCase()) + '</h1>' +
      '<div class="letrero" aria-hidden="true"></div><i class="sol" aria-hidden="true"></i><canvas class="figura" aria-hidden="true"></canvas>' +
      '<div class="pie">' + (b ? '<a class="boton grande" href="#/sesion">' + (b.editando ? 'Seguir editando' : 'Continuar') + '</a>' : '<button type="button" class="boton grande" data-a="empezar" data-d="' + esc(dia.id) + '">Empezar</button>') +
      '<button type="button" class="que-es" data-a="otra-muestra" aria-label="Ver el siguiente ejercicio del día"></button></div></section>' +
      '<div class="hoja dos">' +
      (storage.estado.modo === 'sin-sesion' ? '<section><h2>Falta iniciar sesión</h2><p>Lo que registrés queda en este dispositivo.</p><a class="boton linea" href="/acceso">Entrar</a></section>' : '') +
      '<section class="larga"><h2>El Día ' + esc(dia.id) + '</h2>' + bloques(dia, desc) +
      '<p class="nota">Los que van unidos se alternan: una serie de cada uno y descansás ' + App.DESCANSO + ' s.</p>' +
      '<label class="palanca"><input type="checkbox" data-c="suave"' + (desc ? ' checked' : '') + '><i></i><span><b>Semana suave</b> 2 series y un escalón menos</span></label></section>' +
      (mias.length ? '<section><h2>Hoy cambia algo</h2>' + App.htmlSenales(mias) + '</section>' : '') +
      '<section data-r><h2>Esta semana</h2><p class="semana">' + Array.from({ length: Math.max(falta, sem.length) }, (_, i) => '<span class="' + (sem[i] ? 'hecha" style="--c:' + App.colorDia(sem[i].diaId)[1] : '') + '">' + (sem[i] ? esc(sem[i].diaId) : '') + '</span>').join('') + '</p><p>' +
      (ult ? 'Última sesión: Día ' + esc(ult.diaId) + ', ' + App.hace(ult.fecha) + '.' + (seguidas ? ' Dejá un día de por medio: el músculo crece en el descanso.' : '') : 'Todavía no hay sesiones. Empezá con el peso más bajo de cada rango.') + '</p></section>' + instalar() +
      '<section data-r><h2>Antes de empezar</h2><p>Comé algo liviano una o dos horas antes y tené agua a mano. Si dormiste mal, dejá una repetición más de sobra.</p><p class="enlaces"><button type="button" class="texto" data-a="parar">Cuándo parar y consultar</button><a class="texto" href="#/guia">Cuándo cambiar algo</a></p></section></div>';

    const cartel = $('.cartel', vista), figura = $('.figura', vista), caja = $('.letrero', cartel), rot = $('.que-es', cartel);
    const masa = 560 + 340 * Math.min(1, ses.length / App.META), letras = new Letrero(caja, palabras(dia), { peso: Math.round(masa) }).medir();
    const escena = App.escena(figura); let turno = 0;
    escena.alPintar = s => {
      if (turno++ % 2) return;
      const f = escena.f, abajo = !f ? 0.5 : f.t === 'B' ? s : f.t === 'S' || f.t === 'P' ? 1 - s : f.t === 'W' ? 0.5 + Math.sin(s * 6.283) * 0.3 : 0.5;
      letras.cargar(abajo);
    };
    async function mostrar(i, salto) {
      muestra = i; const p = plan[i];
      rot.innerHTML = '<b>' + esc(App.corto(p.exerciseId)) + '</b><span>' + (i + 1) + ' de ' + plan.length + App.icono.sigue + '</span>';
      const hay = await escena.poner(p.exerciseId);
      if (!hay) { letras.cargar(0.5); return; }
      escena.pintar(0);
      if (salto && !Escena.quieto()) figura.animate([{ transform: 'translateY(-14%) scale(.94,1.06)' }, { transform: 'translateY(0) scale(1.05,.94)', offset: 0.45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
      escena.ritmo(p.tempo);
      Escena.precargar([plan[(i + 1) % plan.length].exerciseId]);
    }
    letras.cargar(0.5); mostrar(Math.min(muestra, plan.length - 1), false);
    App.acciones['otra-muestra'] = () => mostrar((muestra + 1) % plan.length, true);
    const alAncho = () => letras.medir().cargar(0.5); addEventListener('ancho', alAncho); App.alSalir.push(() => removeEventListener('ancho', alAncho));

    /* Deslizar entre días: letras, sol y figura viajan a distinta velocidad. */
    const capas = [[caja, 0.75], [$('.sol', cartel), 0.45], [figura, 1.25]], orden = App.ORDEN, k = orden.indexOf(dia.id);
    const mover = dx => capas.forEach(([c, v]) => { c.style.transform = dx ? 'translate3d(' + (dx * v).toFixed(1) + 'px,0,0)' : ''; });
    const animar = (de, a, ms, curva) => Promise.all(capas.map(([c, v]) => c.animate([{ transform: 'translate3d(' + de * v + 'px,0,0)' }, { transform: 'translate3d(' + a * v + 'px,0,0)' }], { duration: Escena.quieto() ? 1 : ms, easing: curva, fill: 'both' }).finished.catch(() => {})));
    async function ir(d, sentido, desde = 0) {
      elegido = d; const W = cartel.clientWidth;
      await animar(desde, -sentido * W, 190, 'cubic-bezier(.4,0,1,1)');
      App.redibujar();
      const n = $('.cartel'); if (n && n.entrar) n.entrar(sentido);
    }
    cartel.entrar = sentido => animar(sentido * cartel.clientWidth, 0, 420, 'cubic-bezier(.16,1.1,.3,1)').then(() => capas.forEach(([c]) => c.getAnimations().forEach(x => x.cancel())));
    App.acciones.dia = b2 => { const j = orden.indexOf(b2.dataset.d); if (j !== k) ir(b2.dataset.d, j > k ? 1 : -1).then(() => { const n = $('[data-d="' + b2.dataset.d + '"]'); if (n) n.focus({ preventScroll: true }); }); };
    App.teclas = { ArrowLeft: () => ir(orden[(k - 1 + orden.length) % orden.length], -1), ArrowRight: () => ir(orden[(k + 1) % orden.length], 1), ' ': () => $('.pie .boton', vista).click() };
    let x0 = null, y0 = 0, dx = 0, t0 = 0, vivo = false;
    cartel.addEventListener('pointerdown', e => { if (e.target.closest('.tope, .pie') || !e.isPrimary) return; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = e.timeStamp; vivo = false; });
    cartel.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!vivo) { if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return; vivo = true; cartel.setPointerCapture(e.pointerId); document.documentElement.classList.add('arrastra'); }
      mover(dx);
      const o = App.colorDia(orden[(k + (dx < 0 ? 1 : -1) + orden.length) % orden.length]), a = App.colorDia(dia.id), pr = Math.min(100, Math.abs(dx) / cartel.clientWidth * 130).toFixed(0), r = document.documentElement.style;
      r.setProperty('--fondo', 'color-mix(in oklab,' + o[0] + ' ' + pr + '%,' + a[0] + ')'); r.setProperty('--disco', 'color-mix(in oklab,' + o[1] + ' ' + pr + '%,' + a[1] + ')');
    });
    const soltar = e => {
      if (x0 == null) return; x0 = null; if (!vivo) return;
      document.documentElement.classList.remove('arrastra');
      const rapido = Math.abs(dx) / Math.max(1, e.timeStamp - t0) > 0.45, s = dx < 0 ? 1 : -1;
      mover(0);
      if (e.type === 'pointerup' && (Math.abs(dx) > cartel.clientWidth * 0.26 || rapido)) ir(orden[(k + s + orden.length) % orden.length], s, dx);
      else { App.pintar(App.colorDia(dia.id)); animar(dx, 0, 420, 'cubic-bezier(.2,1.4,.4,1)').then(() => capas.forEach(([c]) => c.getAnimations().forEach(a => a.cancel()))); }
      setTimeout(() => { vivo = false; }, 0);
    };
    cartel.addEventListener('pointerup', soltar); cartel.addEventListener('pointercancel', soltar);
    cartel.addEventListener('click', e => { if (vivo) { e.stopPropagation(); e.preventDefault(); } }, true);
    figura.addEventListener('click', () => App.acciones['otra-muestra']());

    $('[data-c=suave]', vista).onchange = e => { suave = e.target.checked; App.redibujar(); };
    App.revelar(vista);
  };
  App.acciones.empezar = (b, d) => {
    App.audio();
    const hoy = L.fechaLocal();
    App.borrador = App.nuevaSesion(d.d, suave == null ? L.enDescarga(App.sesiones, hoy) : suave); App.guardarBorrador();
    location.hash = '#/sesion';
  };
  App.olvidarEleccion = () => { elegido = null; suave = null; muestra = 0; };
})();
