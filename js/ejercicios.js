/* Ejercicios: mosaico de carteles con un cuerpo que filtra, y la ficha donde la figura se mueve con el dedo. */
(function () {
  'use strict';
  const { $, $$, esc, kg, guion } = App, L = logica;
  let filtro = null, fuera = false;
  const activos = () => [...App.EJ.values()].filter(e => e.enRutina !== false), dejados = () => [...App.EJ.values()].filter(e => e.enRutina === false);
  const diasDe = id => App.D.rutina.dias.filter(d => L.plan(d).some(p => p.exerciseId === id)).map(d => d.id);
  const nivelEn = (id, m) => { const q = App.musculos(id); return q.p.includes(m) ? 1 : q.s.includes(m) ? 0.45 : 0; };

  function tarjeta(e, i) {
    const f = FIGURAS[e.id], ancha = f && f.w / f.h > 1.45, [c, d] = [App.COLORES[0], App.COLORES[1], App.COLORES[2], [App.PAPEL, App.GENERAL[1]]][(i * 3 + (i >> 1)) % 4];
    return '<li class="' + (ancha ? 'ancha' : '') + '" data-r><a href="#/ejercicio/' + esc(e.id) + '" style="--c:' + c + ';--d:' + d + '"><i class="sol"></i>' + (f ? '<img src="figuras/' + esc(e.id) + '-m.webp" alt="" loading="lazy">' : '') + '<b>' + esc(App.corto(e.id)) + '</b></a></li>';
  }
  function mosaico() {
    const l = activos().filter(e => !filtro || nivelEn(e.id, filtro)).sort((a, b) => filtro ? nivelEn(b.id, filtro) - nivelEn(a.id, filtro) : 0), todos = [...App.EJ.keys()];
    return '<ul class="mosaico">' + l.map(e => tarjeta(e, todos.indexOf(e.id))).join('') + '</ul>' + (l.length ? '' : '<p>Ningún ejercicio de tu rutina apunta ahí.</p>') +
      (!filtro && dejados().length ? (fuera ? '<h2>Fuera de tu rutina</h2><p>Se conservan por tu historial.</p><ul class="mosaico">' + dejados().map(e => tarjeta(e, todos.indexOf(e.id))).join('') + '</ul>' : '<p><button type="button" class="texto" data-a="ver-fuera">Ver los ' + dejados().length + ' que salieron de la rutina</button></p>') : '');
  }
  const rotulo = () => filtro ? App.MUSCULO[filtro] : 'Tocá un músculo';

  App.vistas.ejercicios = function (vista) {
    App.pintar(App.GENERAL);
    vista.innerHTML = '<div class="hoja alta catalogo"><h1>Ejercicios</h1><div class="buscador">' + App.cuerpo(m => (m === filtro ? 1 : 0), true) + '<p aria-live="polite"><b>' + esc(rotulo()) + '</b><button type="button" class="texto" data-a="sin-filtro"' + (filtro ? '' : ' hidden') + '>Ver todos</button></p></div><div id="mosaico">' + mosaico() + '</div></div>';
    App.revelar(vista);
    const filtrar = m => {
      filtro = m === filtro ? null : m;
      $$('.mus', vista).forEach(g => { const on = g.dataset.m === filtro; g.classList.toggle('on', on); g.style.setProperty('--v', on ? 1 : 0); });
      App.transicion(() => { $('.buscador b', vista).textContent = rotulo(); $('[data-a=sin-filtro]', vista).hidden = !filtro; $('#mosaico').innerHTML = mosaico(); $$('[data-r]', $('#mosaico')).forEach(x => x.classList.add('visto')); });
    };
    App.acciones.musculo = g => { if ($('#mosaico')) filtrar(g.dataset.m); };
    App.acciones['sin-filtro'] = () => filtrar(filtro);
    /* Con mouse, la tarjeta que se señala hace el ejercicio. */
    if (App.conMouse() && !Escena.quieto()) {
      let viva = null, espera = 0;
      const soltar = () => { clearTimeout(espera); if (viva) { viva.e.cerrar(); viva.c.remove(); viva.i.style.visibility = ''; viva = null; } };
      vista.addEventListener('pointerover', o => {
        const t = o.target.closest && o.target.closest('.mosaico a'); if (viva && viva.t === t) return;
        soltar(); const i = t && $('img', t), id = t && t.getAttribute('href').split('/').pop(), en = id && App.prescripcion(id); if (!i) return;
        espera = setTimeout(async () => {
          const c = document.createElement('canvas'), x = new Escena(c); c.className = 'vivo'; t.insertBefore(c, i); viva = { t, c, i, e: x };
          if (await x.poner(id) && viva && viva.e === x) { i.style.visibility = 'hidden'; x.ritmo((en && en.tempo) || '2-0-2'); }
        }, 130);
      });
      vista.addEventListener('pointerleave', soltar); App.alSalir.push(soltar);
    }
    App.acciones['ver-fuera'] = () => { fuera = true; $('#mosaico').innerHTML = mosaico(); $$('[data-r]', $('#mosaico')).forEach(x => x.classList.add('visto')); };
  };

  const FASE = { baja: 'Bajá', pausa: 'Sostené', sube: 'Subí' };
  App.vistas.ejercicio = function (vista, id) {
    const e = App.EJ.get(id);
    if (!e) { location.replace('#/ejercicios'); vista.innerHTML = ''; return; }
    const usos = App.D.rutina.dias.flatMap(d => L.plan(d).filter(p => p.exerciseId === id).map(p => [d, p])), p0 = usos.length ? usos[0][1] : null;
    const s = p0 && App.sugerir(p0, false), h = L.historial(App.sesiones, id), ult = h[h.length - 1], b = App.borrador, enSesion = b && b.ej[id];
    const f = FIGURAS[id], tempo = p0 && p0.tempo, fs = f && tempo && 'BSP'.includes(f.t) ? Escena.fases(f.t, tempo) : null, q = App.musculos(id);
    const aqui = enSesion ? App.colorDia(b.diaId) : usos.length ? App.colorDia(usos[0][0].id) : App.GENERAL;
    App.pintar(aqui);
    vista.innerHTML = '<section class="ficha"><header class="s-tope"><a class="redondo" href="#/' + (enSesion ? 'sesion' : 'ejercicios') + '" aria-label="' + (enSesion ? 'Volver a la sesión' : 'Volver a los ejercicios') + '">' + App.icono.atras + '</a><p>' + (usos.length ? 'Día ' + [...new Set(usos.map(u => u[0].id))].join(' y ') : 'Fuera de tu rutina') + '</p><span class="redondo"></span></header>' +
      '<h1 class="oculto">' + esc(e.nombre) + '</h1><div class="letrero" aria-hidden="true"></div><div class="escena' + (f && f.w / f.h > 1.45 ? ' baja' : '') + '"><i class="sol"></i><canvas class="figura" role="img" aria-label="' + esc(e.nombre) + ' en movimiento"></canvas></div>' +
      (fs ? '<div class="tempo" aria-label="Tempo: ' + fs.map(x => FASE[x.n].toLowerCase() + ' ' + x.s + ' s').join(', ') + '">' + fs.map((x, i) => '<span style="flex:' + x.s + '" data-i="' + i + '"><i></i><b>' + FASE[x.n] + '</b><small>' + x.s + ' s</small></span>').join('') + '</div>' : '') +
      '<p class="mano">' + (f ? 'Movela con el ' + (App.conMouse() ? 'mouse.' : 'dedo.') : 'Este ejercicio todavía no tiene dibujo.') + '</p></section>' +
      '<div class="hoja"><section><h2>Cómo se hace</h2><ol class="pasos">' + e.tecnica.map(t => '<li data-r><span>' + esc(t) + '</span></li>').join('') + '</ol></section>' +
      '<section><h2>Errores comunes</h2><ul class="errores">' + e.errores.map(t => '<li data-r>' + App.icono.x + '<span>' + esc(t) + '</span></li>').join('') + '</ul><p class="cuidado" data-r>' + esc(e.seguridad) + '</p></section>' +
      '<section data-r><h2>Lo que trabaja</h2><div class="trabaja">' + App.cuerpo(m => nivelEn(id, m)) + '<ul>' + q.n.map(([t, d]) => '<li class="' + (/principal/.test(d) ? 'pr' : '') + '"><b>' + esc(t) + '</b>' + (d ? '<small>' + esc(d) + '</small>' : '') + '</li>').join('') + '</ul></div></section>' +
      (usos.length || ult ? '<section data-r><h2>En tu rutina</h2><dl class="dosis">' + usos.map(([d, p]) => '<div><dt>Día ' + esc(d.id) + '</dt><dd>' + App.dosis(p) + (p.rpe ? '<small>Terminá con ' + sobra(p.rpe) + ' de sobra</small>' : '') + '</dd></div>').join('') +
        (s ? '<div><dt>Próxima</dt><dd>' + (s.peso ? esc(App.carga(s.peso)) + (p0.cargaNota ? ', ' + esc(p0.cargaNota) : '') : 'Sin peso') + '<small>' + esc(s.texto) + '</small></dd></div>' : '') +
        (ult ? '<div><dt>Última</dt><dd>' + App.resumenSeries(ult.series) + '<small>' + App.fecha(ult.fecha, true) + '</small></dd></div>' : '') + '</dl>' + (ult ? '<a class="boton linea" href="#/progreso/' + esc(id) + '">Ver mi avance</a>' : '') + '</section>' : '') + '</div>';
    new Letrero($('.letrero', vista), App.renglones(App.corto(id)), { peso: 880, hueco: 6 }).medir().cargar(0.5);
    const esc1 = App.escena($('.figura', vista)), barras = $$('.tempo span', vista), total = fs ? fs.reduce((t, x) => t + x.s, 0) : 0;
    /* La barra de tempo acompaña a la figura: al ritmo se llena sola; con el dedo muestra dónde vas. */
    let faseViva = -1, t0 = 0;
    const andar = () => esc1.ritmo(tempo || '2-1-2', { alFase: x => { if (!fs) return; const i = fs.findIndex(y => y.n === x.n); if (x.nueva) { faseViva = i; t0 = performance.now(); barras.forEach((c, j) => { const l = $('i', c); l.getAnimations().forEach(a => a.cancel()); c.classList.toggle('va', j === i); if (j === i) l.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: x.s * 1000, fill: 'both' }); else l.style.transform = ''; }); } } });
    esc1.poner(id).then(ok => { if (ok) { andar(); esc1.tocable(andar); } });
    $('.figura', vista).addEventListener('pointerdown', () => { barras.forEach(c => { c.classList.remove('va'); $('i', c).getAnimations().forEach(a => a.cancel()); }); const m = $('.mano', vista); if (m && f) m.classList.add('usada'); });
    App.revelar(vista);
  };
  /* «7-8» → «2 o 3 repeticiones» */
  const sobra = r => { const n = r.split('-').map(x => 10 - x).reverse(); return n.length > 1 ? n[0] + ' o ' + n[1] + ' repeticiones' : App.plural(n[0], 'repetición', 'repeticiones'); };
})();
