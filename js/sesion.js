/* La sesión guiada: calentamiento, serie, serie en marcha, descanso, final y planilla. Todo queda en el borrador. */
(function () {
  'use strict';
  const { $, $$, esc, kg, guion } = App, L = logica;
  let fase = null, vista = null, escena = null, relojes = [], hechasEnRonda = [];

  /* ---------- Borrador ---------- */
  /* Si el ejercicio ya no está en la rutina, se arma una pauta mínima para poder ver y editar lo registrado. */
  function pauta(id, dia, i, tiempo) {
    const p = (dia ? L.plan(dia).find(x => x.exerciseId === id) : null);
    if (p) return p;
    const q = App.prescripcion(id), base = q || Object.assign({ exerciseId: id, series: 3, porLado: false, cargaNota: '' }, tiempo || (tiempo == null && /plancha|carry/.test(id)) ? { tiempoSeg: '30' } : { repMin: 8, repMax: 15 });
    return Object.assign({}, base, { clave: '', grupo: 'x' + i });
  }
  const planDe = b => {
    const dia = App.DIAS.get(b.diaId), enPlan = dia ? L.plan(dia).filter(p => b.ej[p.exerciseId]) : [], ids = new Set(enPlan.map(p => p.exerciseId));
    return enPlan.concat(Object.keys(b.ej).filter(id => !ids.has(id)).map((id, i) => pauta(id, null, i, b.ej[id].tiempo)));
  };
  App.nuevaSesion = function (diaId, descarga) {
    const ahora = new Date(), fecha = L.fechaLocal(ahora);
    let id = fecha + 'T' + String(ahora.getHours()).padStart(2, '0') + ':' + String(ahora.getMinutes()).padStart(2, '0');
    if (App.sesiones.some(s => s.id === id)) id += ':' + String(ahora.getSeconds()).padStart(2, '0');
    const b = { id, fecha, diaId, descarga, notas: '', ej: {} };
    L.plan(App.DIAS.get(diaId)).forEach(p => {
      const s = App.sugerir(p, descarga);
      b.ej[p.exerciseId] = { meta: s.meta, texto: s.texto, rpe: null, series: Array.from({ length: s.series }, () => ({ peso: s.peso, n: null, hecho: false })) };
    });
    fase = null;
    return b;
  };
  App.editarSesion = function (s) {
    const b = { id: s.id, fecha: s.fecha, diaId: s.diaId, descarga: !!s.descarga, notas: s.notas || '', editando: true, ej: {} }, dia = App.DIAS.get(s.diaId);
    const previas = App.sesiones.filter(x => x.id !== s.id && (x.fecha + x.id) < (s.fecha + s.id));
    const actual = !!dia && s.entradas.every(e => L.plan(dia).some(p => p.exerciseId === e.exerciseId));
    const ids = (actual ? L.plan(dia).map(p => p.exerciseId) : s.entradas.map(e => e.exerciseId));
    ids.forEach((id, i) => {
      const g = s.entradas.find(e => e.exerciseId === id), t = !!g && g.series.some(x => x.segundos != null), p = pauta(id, dia, i, t), sg = App.sugerir(p, b.descarga, previas);
      const hechas = g ? g.series.map(x => ({ peso: x.peso == null ? null : x.peso, n: L.cantidad(x), hecho: true })) : [];
      while (actual && hechas.length < sg.series) hechas.push({ peso: hechas.length ? hechas[hechas.length - 1].peso : sg.peso, n: null, hecho: false });
      b.ej[id] = { meta: sg.meta, texto: '', rpe: g ? L.rpeMax(g) : null, tiempo: t, series: hechas };
    });
    fase = null;
    return b;
  };
  const esTiempo = p => L.objetivo(p).tipo === 'segundos';
  const tiempoDe = p => { const e = App.borrador.ej[p.exerciseId]; return e.tiempo != null ? e.tiempo : esTiempo(p); };
  const conteo = () => { let h = 0, t = 0; Object.values(App.borrador.ej).forEach(e => e.series.forEach(s => { t++; if (s.hecho) h++; })); return [h, t]; };
  function armar() {
    const b = App.borrador;
    const entradas = planDe(b).map(p => {
      const e = b.ej[p.exerciseId], t = tiempoDe(p);
      const series = e.series.filter(s => s.hecho).map(s => Object.assign(s.peso == null ? {} : { peso: s.peso }, lbDe(s.peso), t ? { segundos: s.n } : { reps: s.n }));
      if (e.rpe != null && series.length) series[series.length - 1].rpe = e.rpe;
      return { exerciseId: p.exerciseId, series };
    }).filter(e => e.series.length);
    return { id: b.id, fecha: b.fecha, diaId: b.diaId, descarga: b.descarga, entradas, notas: (b.notas || '').trim() };
  }
  async function guardar() {
    const b = App.borrador;
    if (!conteo()[0]) { App.aviso('Marcá al menos una serie antes de guardar.'); return; }
    const s = armar();
    try { await storage.saveSession(s); } catch (e) { App.aviso('No se pudo guardar. La sesión sigue abierta; exportá una copia desde Progreso.', 8000); return; }
    await storage.saveDraft(null);
    await App.recargar(); App.borrador = null; App.olvidarEleccion(); fase = null; hechasEnRonda = [];
    if (!b.editando) App.fanfarria();
    location.replace('#/registro/' + encodeURIComponent(s.id) + (b.editando ? '' : '/lista'));
  }

  /* ---------- Orden de las series ---------- */
  /* En cada bloque, una serie de cada ejercicio por ronda. */
  function pasos() {
    const b = App.borrador, r = [], grupos = [];
    planDe(b).forEach((p, i) => { const g = p.grupo === 'cierre' ? 'cierre' + i : p.grupo; let x = grupos.find(y => y.g === g); if (!x) grupos.push(x = { g, l: [] }); x.l.push(p); });
    grupos.forEach(({ l }, bloque) => {
      const rondas = Math.max(...l.map(p => b.ej[p.exerciseId].series.length));
      for (let i = 0; i < rondas; i++) l.forEach(p => { if (i < b.ej[p.exerciseId].series.length) r.push({ p, id: p.exerciseId, i, bloque, socios: l }); });
    });
    return r;
  }
  const serie = x => App.borrador.ej[x.id].series[x.i];
  const siguiente = (desde = -1) => { const l = pasos(); return l.slice(desde + 1).find(x => !serie(x).hecho) || l.find(x => !serie(x).hecho) || null; };
  const indice = x => pasos().findIndex(y => y.id === x.id && y.i === x.i);
  const metaDe = x => serie(x).n || App.borrador.ej[x.id].meta;
  const ultimaSerie = x => App.borrador.ej[x.id].series.every((s, i) => i === x.i || s.hecho);

  /* ---------- Piezas ---------- */
  function avance(x) {
    const b = App.borrador, vistos = new Set();
    return '<div class="avance" role="img" aria-label="' + conteo().join(' de ') + ' series hechas">' + pasos().filter(y => !vistos.has(y.id) && vistos.add(y.id)).map(y => '<span>' + b.ej[y.id].series.map((s, i) => '<i class="' + (s.hecho ? 'h' : '') + (x && x.id === y.id && x.i === i ? ' a' : '') + '"></i>').join('') + '</span>').join('') + '</div>';
  }
  /* Libras por lado de un peso que sale de los discos; se guardan junto a los kilos. */
  const lbDe = k => { const e = k ? L.escalon(k, L.escalones({ unaMancuerna: true }, App.PR)) : null; return e && e.lb ? { lb: e.lb } : null; };
  const opcionesPeso = (p, k) => {
    const l = L.escalones(p, App.PR), o = l.map(e => [e.kg, e.kg ? App.cargaCorta(e.kg) : 'Sin peso']);
    if (!L.escalon(k, l)) o.push([k, App.cargaCorta(k)]);
    return o.sort((a, b) => a[0] - b[0]).map(([v, t]) => '<option value="' + v + '"' + (Math.abs(v - k) <= 0.15 ? ' selected' : '') + '>' + esc(t) + '</option>').join('');
  };
  /* ¿Hay que mover discos antes de lo que sigue? */
  const cambiaCarga = x => { const h = hechasEnRonda.filter(y => App.borrador.ej[y.id]).map(y => serie(y).peso || 0), k = serie(x).peso; return !!k && !!h.length && !h.includes(k); };
  const tope = x => '<header class="s-tope"><a class="redondo" href="#/hoy" aria-label="Salir. La sesión queda guardada a medias">' + App.icono.x + '</a>' + avance(x) + '<button type="button" class="redondo" data-a="planilla" aria-label="Ver todas las series">' + App.icono.lista + '</button></header>';
  /* Valor con − y +, que también cambia arrastrando el número. El peso no es un número suelto: es la mancuerna armada. */
  const valor = (x, c, chico) => {
    const s = serie(x);
    if (c !== 'peso') return '<b>' + metaDe(x) + '</b><small>' + (tiempoDe(x.p) ? 's' : 'reps') + '</small>';
    if (chico) {
      const e = L.escalon(s.peso, L.escalones(x.p, App.PR));
      return !s.peso ? '<b>0</b><small>lb</small>' : e && e.lb ? '<b>' + kg(e.lb) + '</b><small>lb</small>' : '<b>' + kg(s.peso) + '</b><small>kg</small>';
    }
    const t = App.cargaTexto(x.p, s.peso);
    return App.mancuernas(x.p, s.peso) + '<strong>' + t.a + '</strong><small>' + t.b + '</small>';
  };
  const dial = (x, c, chico) => {
    const q = c === 'peso' ? 'peso' : tiempoDe(x.p) ? 'segundos' : 'repeticiones';
    return '<div class="dial' + (chico ? ' chico' : c === 'peso' ? ' armar' : '') + '" data-e="' + esc(x.id) + '" data-i="' + x.i + '" data-c="' + c + '"><button type="button" class="redondo" data-a="paso" data-d="-1" aria-label="Menos ' + q + '">' + App.icono.menos + '</button>' +
      '<div class="valor" aria-live="polite">' + valor(x, c, chico) + '</div><button type="button" class="redondo" data-a="paso" data-d="1" aria-label="Más ' + q + '">' + App.icono.mas + '</button></div>';
  };
  /* La mancuerna armada, en la pantalla de la serie. Al tocarla se abre para cargar o quitar discos. */
  const dentro = x => App.mancuernas(x.p, serie(x).peso) + '<b>' + App.cargaTexto(x.p, serie(x).peso).a + '</b>';
  const ficha = x => '<button type="button" class="ficha-peso" data-a="armar" aria-label="Peso: ' + esc(App.cargaTexto(x.p, serie(x).peso).a) + '. Cambiarlo">' + dentro(x) + '</button>';
  App.acciones.armar = () => {
    const x = fase.x, l = L.escalones(x.p, App.PR).filter(e => e.discos); App.audio();
    const d = App.abrir('Armá tu peso', dial(x, 'peso') + (l.length ? '<div class="escala" role="group" aria-label="Libras por lado">' + l.map(e => '<button type="button" data-kg="' + e.kg + '" aria-pressed="' + (L.escalon(serie(x).peso, [e]) != null) + '">' + kg(e.lb) + '</button>').join('') + '</div><p class="d-nota">Libras por lado. Los kilos son aproximados: suponen una barra de ' + kg(App.PR.equipo.barraKg || App.PR.equipo.barraKgSupuesta) + ' kg.</p>' : ''), [{ texto: 'Listo' }], 'hoja-peso');
    diales(d);
    $$('.escala button', d).forEach(b => { b.onclick = () => { const k = +b.dataset.kg, antes = serie(x).peso; if (Math.abs(k - antes) > 0.15) cambiar($('.dial', d), k > antes ? 1 : -1, k); }; });
  };
  const REBOTE = 'cubic-bezier(.2,1.5,.4,1)';
  function cambiar(caja, d, directo) {
    const id = caja.dataset.e, i = +caja.dataset.i, e = App.borrador.ej[id], s = e.series[i], p = planDe(App.borrador).find(y => y.exerciseId === id);
    const chico = caja.classList.contains('chico'), v = $('.valor', caja), pesa = caja.dataset.c === 'peso';
    if (pesa) {
      const antes = s.peso, l = L.escalones(p, App.PR), n = directo != null ? L.escalon(directo, l) : d > 0 ? L.arriba(antes, l) : L.abajo(antes, l);
      if (!n) {
        v.animate([{ transform: 'none' }, { transform: 'translateX(' + 7 * d + 'px)' }, { transform: 'none' }], { duration: 260, easing: REBOTE });
        App.aviso(d > 0 ? 'Es lo máximo que arman tus discos.' : 'Es lo mínimo que arman tus discos.', 2600); return;
      }
      s.peso = n.kg;
      if (d > 0 && n.kg > L.techoDe(p, App.PR) + 0.15) App.aviso('Pasa tu techo de ' + kg(L.techoDe(p, App.PR)) + ' kg por mano. Usalo solo si la técnica no cambia.', 5000);
      e.series.forEach((y, j) => { if (j > i && !y.hecho && y.peso === antes) y.peso = s.peso; });
    } else s.n = Math.max(1, (s.n || e.meta) + d * (tiempoDe(p) ? 5 : 1));
    v.innerHTML = valor({ id, i, p }, caja.dataset.c, chico);
    if (pesa && !chico) {
      if (!Escena.quieto()) $$('.lado', v).forEach(l => $$('i', l).forEach((o, j) => o.animate([{ transform: 'translateX(' + (l.classList.contains('izq') ? -1 : 1) * (34 + 12 * j) + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 45 * j, easing: REBOTE, fill: 'backwards' })));
      App.metal(d > 0);
      const f = $('.ficha-peso', vista); if (f) f.innerHTML = dentro({ id, i, p });
      $$('.escala button').forEach(y => y.setAttribute('aria-pressed', Math.abs(y.dataset.kg - s.peso) <= 0.15));
    } else {
      $('b', v).animate([{ transform: 'translateY(' + (d > 0 ? '' : '-') + '28%) scaleY(.7)' }, { transform: 'none' }], { duration: 240, easing: REBOTE });
      App.tono(d > 0 ? 520 : 390, 0.05, 0.08);
    }
    App.guardarBorrador();
  }
  App.acciones.paso = (b, d) => { App.audio(); cambiar(b.closest('.dial'), +d.d); };
  function diales(raiz) {
    $$('.valor', raiz).forEach(v => {
      let y0 = null, x0 = 0;
      v.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = 0; v.setPointerCapture(e.pointerId); });
      v.addEventListener('pointermove', e => { if (y0 == null) return; const n = Math.trunc((e.clientX - x0) / (v.closest('.armar') ? 44 : 18)); if (n !== y0) { cambiar(v.closest('.dial'), n > y0 ? 1 : -1); y0 = n; } });
      const fin = () => { y0 = null; }; v.addEventListener('pointerup', fin); v.addEventListener('pointercancel', fin);
    });
  }
  /* «¿Cuántas más podías?»: 0 a 5, y de ahí sale el RPE. */
  const reserva = id => { const r = App.borrador.ej[id].rpe; return '<div class="reserva" role="group" aria-label="Repeticiones que te quedaban"><span>¿Cuántas más podías?</span><div>' + [0, 1, 2, 3, 4, 5].map(n => '<button type="button" data-a="reserva" data-e="' + esc(id) + '" data-n="' + n + '" aria-pressed="' + (r != null && (r === 10 - n || (n === 5 && r < 5))) + '">' + n + (n === 5 ? '+' : '') + '</button>').join('') + '</div></div>'; };
  App.acciones.reserva = (b, d) => {
    const e = App.borrador.ej[d.e], v = 10 - d.n; e.rpe = e.rpe === v ? null : v; App.guardarBorrador();
    $$('button', b.parentElement).forEach(y => y.setAttribute('aria-pressed', e.rpe === 10 - y.dataset.n)); App.tono(440 + 60 * d.n, 0.07, 0.1);
    const p = planDe(App.borrador).find(y => y.exerciseId === d.e);
    if (e.rpe != null && e.rpe > L.rpeTope(p)) App.aviso('Fue más de lo que pide tu plan. La próxima dejá ' + App.plural(10 - L.rpeTope(p), 'repetición', 'repeticiones') + ' de sobra.', 5500);
  };
  const luego = (f, ms) => { const t = setTimeout(f, ms); relojes.push(t); return t; };
  function parar() { relojes.splice(0).forEach(t => { clearTimeout(t); clearInterval(t); }); if (escena) { escena.cerrar(); escena = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function poner(html, clase, colores) {
    parar(); App.pintar(colores); vista.innerHTML = '<section class="ses ' + clase + '">' + html + '</section>'; scrollTo(0, 0); diales(vista);
    return $('.ses', vista);
  }
  const color = () => App.colorDia(App.borrador.diaId);

  /* ---------- Pantallas ---------- */
  const PANTALLAS = {
    calentar() {
      const raiz = poner(tope() + '<h1>Calentá 5 minutos</h1><ul class="calienta">' + App.CALENTAMIENTO.map((c, i) => '<li style="--n:' + i + '"><button type="button" aria-pressed="false"><i>' + App.icono.ok + '</i><span>' + esc(c) + '</span></button></li>').join('') + '</ul>' +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="calentado">Vamos</button></div>', 'v-calentar', color());
      $$('.calienta button', raiz).forEach(b => { b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); App.audio(); if (v) App.tono(440 + $$('[aria-pressed=true]', raiz).length * 55, 0.12, 0.14); }; });
    },

    serie({ x }) {
      const b = App.borrador, e = b.ej[x.id], s = serie(x);
      const h = L.historial(App.sesiones.filter(y => y.id !== b.id), x.id), ult = h[h.length - 1], n = App.corto(x.id);
      const raiz = poner(tope(x) + '<p class="s-sub">Serie ' + (x.i + 1) + ' de ' + e.series.length + (x.p.porLado ? ', por lado' : '') + '</p>' +
        '<h1 class="oculto">' + esc(n) + '</h1><div class="letrero" aria-hidden="true"></div><div class="escena"><i class="sol"></i><canvas class="figura" aria-hidden="true"></canvas><a class="redondo tecnica" href="#/ejercicio/' + esc(x.id) + '" aria-label="Ver la técnica">?</a></div>' +
        '<div class="diales">' + (s.peso != null ? ficha(x) : '') + dial(x, 'n') + '</div>' +
        '<p class="pista">' + (x.i === 0 ? esc(e.texto) : '') + (ult && x.i === 0 ? ' <span>Última vez: ' + App.resumenSeries(ult.series) + '.</span>' : '') + (x.i ? (x.p.cargaNota && s.peso ? 'Peso: ' + esc(x.p.cargaNota) + '. ' : '') + 'Exhalá en el esfuerzo.' : '') + '</p>' +
        (App.conMouse() ? '<p class="teclas">Con el teclado: ↑ y ↓ cambian las repeticiones y la barra espaciadora empieza.</p>' : '') +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="marcha">Empezar</button><button type="button" class="boton linea" data-a="ya">Ya la hice</button></div>', 'v-serie', color());
      const ren = App.renglones(n), l = $('.letrero', raiz); new Letrero(l, ren, { peso: 850, hueco: 6 }).medir().cargar(0.5);
      escena = new Escena($('.figura', raiz)); escena.poner(x.id).then(ok => { if (ok) escena.ritmo(x.p.tempo); });
      const sig = siguiente(indice(x)); if (sig) Escena.precargar([sig.id]);
    },

    /* La serie en marcha: el número y la palabra se pasan el peso mientras la figura marca el tempo. */
    marcha({ x }) {
      const t = tiempoDe(x.p), meta = metaDe(x), o = L.objetivo(x.p), lados = x.p.porLado ? 2 : 1, tipo = (FIGURAS[x.id] || {}).t || 'B';
      const raiz = poner(tope(x) + '<h1 class="oculto">' + esc(App.corto(x.id)) + ' en marcha</h1><i class="sol"></i><div class="letrero" aria-hidden="true"></div><canvas class="figura" aria-hidden="true"></canvas><p class="m-meta" aria-live="off"></p>' +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="termine">Terminé</button><button type="button" class="redondo borde" data-a="volver-serie" aria-label="Volver sin anotar">' + App.icono.atras + '</button>' + App.botonSonido() + '</div>', 'v-marcha', color());
      const caja = $('.letrero', raiz), sol = $('.sol', raiz), fig = $('.figura', raiz), pie = $('.m-meta', raiz);
      let lado = 1, hechas = 0, previas = null, letras, palabra = '', activo = true; const marca = fase;
      escena = new Escena(fig);
      const textos = (n, p) => { palabra = p; letras = new Letrero(caja, p ? [p, String(n)] : [String(n)], { peso: 900, hueco: 8 }).medir(); letras.cargar(0.35); };
      const crece = f => { sol.style.transform = 'scale(' + (0.42 + 0.58 * Math.min(1, f)).toFixed(3) + ')'; };
      const rotulo = () => { pie.textContent = (t ? 'Meta ' + meta + ' s' : 'Meta ' + meta) + (lados > 1 ? ', lado ' + lado + ' de 2' : ''); };
      marca.contar = () => (previas == null || !hechas ? (lado === 2 ? previas : hechas) : t ? Math.min(previas, hechas) : Math.min(previas, hechas));
      function fin() { activo = false; if (fase === marca) anotar(x, marca.contar()); }
      function ladoListo() {
        if (lado < lados) {
          previas = hechas; hechas = 0; lado = 2; escena.parar(); rotulo(); App.tono(660, 0.3, 0.2); App.decir('Cambiá de lado');
          textos('DE LADO', 'CAMBIÁ'); crece(0); fig.classList.add('espejo'); luego(() => { if (fase === marca) contarAtras(3); }, 1800);
        } else fin();
      }
      const PAL = { baja: 'BAJÁ', pausa: 'SOSTENÉ', sube: 'SUBÍ' }, NOTA = { baja: 330, pausa: 415, sube: 494 };
      function arrancar() {
        if (t || tipo === 'W' || tipo === 'K') {
          const t0 = Date.now(), pal = tipo === 'W' ? 'CAMINÁ' : 'AGUANTÁ', rango = o.tipo === 'segundos' ? o.min : meta; textos(1, pal); escena.ritmo(x.p.tempo);
          relojes.push(setInterval(() => {
            const s = Math.floor((Date.now() - t0) / 1000); if (s === hechas || !activo) return; hechas = s; crece(s / meta);
            if (s >= meta) { ladoListo(); return; }
            textos(s, pal); if (s === rango && rango < meta) { App.tono(587, 0.25, 0.2); App.decir('Ya cumpliste el mínimo'); } else if (s % 10 === 0) App.tono(440, 0.08, 0.12);
          }, 200));
          return;
        }
        textos(1, tipo === 'S' || tipo === 'P' ? 'SUBÍ' : 'BAJÁ');
        escena.ritmo(x.p.tempo, {
          alFase: f => { if (f.nueva) { textos(hechas + 1, PAL[f.n]); App.tono(NOTA[f.n], 0.11, 0.16); if (navigator.vibrate) navigator.vibrate(12); } },
          alRep: () => { hechas++; crece(hechas / meta); if (hechas >= meta) { escena.parar(); ladoListo(); } else App.decir(String(hechas)); }
        });
        let par = 0; escena.alPintar = s => { if (letras && par++ % 2) letras.cargar(tipo === 'B' ? 1 - s : s); };
      }
      function contarAtras(n) {
        if (fase !== marca) return;
        relojes.forEach(clearInterval); relojes = [];
        if (!n) { App.tono(784, 0.3, 0.22); App.decir('Dale'); arrancar(); return; }
        textos(n, ''); App.tono(392, 0.12, 0.18); App.decir(String(n)); luego(() => contarAtras(n - 1), 850);
      }
      crece(0); rotulo();
      escena.poner(x.id).then(() => { escena.pintar(0); contarAtras(3); });
    },

    /* Descanso: el color del día va subiendo como agua. Cuando llena la pantalla, toca la siguiente. */
    descanso({ x, t0, seg }) {
      const raiz = poner('<i class="agua" aria-hidden="true"><svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 40V20C100 0 200 0 300 20S500 40 600 20 800 0 900 20 1100 40 1200 20V40z"/></svg></i>' +
        tope(x) + '<h1 class="s-sub">Descansá</h1><div class="letrero" role="timer" aria-label="Tiempo de descanso"></div>' + ronda() +
        '<div class="sigue">' + App.mini(x.id) + '<p>Sigue<b>' + esc(App.corto(x.id)) + '</b>' + (serie(x).peso ? App.carga(serie(x).peso) : 'Serie ' + (x.i + 1)) + '</p></div>' + (cambiaCarga(x) ? '<p class="arma">' + App.mancuernas(x.p, serie(x).peso) + '<span>Aprovechá para armar el peso.</span></p>' : '') +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="seguir">Seguir</button><button type="button" class="boton linea" data-a="mas-tiempo">+15 s</button></div>', 'v-descanso', color());
      const agua = $('.agua', raiz), caja = $('.letrero', raiz); let antes = null;
      const nivel = () => { const p = (Date.now() - t0) / 1000 / fase.seg; agua.getAnimations().forEach(a => a.cancel()); agua.animate([{ transform: 'translateY(' + (100 - Math.min(1, p) * 100) + '%)' }, { transform: 'translateY(0)' }], { duration: Math.max(1, (1 - p) * fase.seg * 1000), fill: 'both' }); };
      fase.nivel = nivel; nivel();
      const tic = () => {
        const q = Math.max(0, Math.ceil(fase.seg - (Date.now() - t0) / 1000)); if (q === antes) return; antes = q;
        const l = new Letrero(caja, [Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0')], { peso: 900 }).medir(); l.cargar(0.5);
        if (q === 10) { App.tono(587, 0.2, 0.18); App.decir('Diez segundos. Sigue ' + App.corto(x.id)); } else if (q && q <= 3) App.tono(392, 0.1, 0.16);
        if (!q) { App.fanfarria(); ir({ tipo: 'serie', x: siguiente(indice(x) - 1) || x }); }
      };
      relojes.push(setInterval(tic, 200)); tic();
    },

    final() {
      const s = armar(), k = App.kilos(s), n = s.entradas.reduce((t, e) => t + e.series.length, 0);
      const raiz = poner(tope() + '<h1 class="oculto">Terminaste</h1><div class="letrero" aria-hidden="true"></div><p class="s-logro">' + (k ? '<b>' + App.miles(k) + ' kg</b> movidos en ' : '') + App.plural(n, 'serie', 'series') + '</p>' + ronda() +
        '<label class="notas">Notas<textarea rows="2" placeholder="Sueño, molestias, cómo te sentiste">' + esc(App.borrador.notas) + '</textarea></label>' +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="guardar">Guardar</button></div>', 'v-final', [color()[1], color()[0]]);
      new Letrero($('.letrero', raiz), ['¡LISTO!'], { peso: 900 }).medir().cargar(0.5);
      $('textarea', raiz).oninput = e => { App.borrador.notas = e.target.value; App.guardarBorrador(); };
    },

    planilla() {
      const b = App.borrador, ed = b.editando, [h, t] = conteo();
      const raiz = poner('<header class="s-tope">' + (ed ? '<button type="button" class="redondo" data-a="descartar" aria-label="Cancelar los cambios">' + App.icono.x + '</button>' : '<button type="button" class="redondo" data-a="seguir-guia" aria-label="Volver a la sesión guiada">' + App.icono.atras + '</button>') +
        '<h1>Día ' + esc(b.diaId) + (ed ? ', ' + App.fecha(b.fecha) : '') + '</h1>' + (ed ? '<span class="redondo"></span>' : App.botonSonido()) + '</header>' +
        planDe(b).map(p => {
          const e = b.ej[p.exerciseId], tt = tiempoDe(p);
          return '<article class="planilla"><a href="#/ejercicio/' + esc(p.exerciseId) + '">' + App.mini(p.exerciseId) + '<b>' + esc(App.corto(p.exerciseId)) + '</b></a><ol>' + e.series.map((s, i) => '<li class="' + (s.hecho ? 'hecha' : '') + '" data-e="' + esc(p.exerciseId) + '" data-i="' + i + '">' +
            (s.peso == null ? '' : '<label class="elige"><select data-c="peso" aria-label="Peso, serie ' + (i + 1) + '">' + opcionesPeso(p, s.peso) + '</select></label>') +
            '<label><input data-c="n" inputmode="numeric" autocomplete="off" value="' + (s.n == null ? '' : s.n) + '" placeholder="' + e.meta + '" aria-label="' + (tt ? 'Segundos' : 'Repeticiones') + ', serie ' + (i + 1) + '"><span>' + (tt ? 's' : 'reps') + '</span></label>' +
            '<button type="button" class="redondo" data-a="marcar" aria-pressed="' + s.hecho + '" aria-label="Serie ' + (i + 1) + ' hecha">' + App.icono.ok + '</button></li>').join('') + '</ol>' + (p.rpe || !tt ? reserva(p.exerciseId) : '') + '</article>';
        }).join('') +
        '<div class="p-datos"><label>Fecha<input type="date" value="' + esc(b.fecha) + '" max="' + L.fechaLocal() + '"></label><label class="notas">Notas<textarea rows="2" placeholder="Sueño, molestias, cómo te sentiste">' + esc(b.notas) + '</textarea></label></div>' +
        '<div class="s-pie"><button type="button" class="boton grande" data-a="guardar">' + (ed ? 'Guardar cambios' : 'Terminar y guardar') + '</button></div><p class="centro"><span id="cuenta">' + h + ' de ' + t + ' series</span>' + (ed ? '' : ' · <button type="button" class="texto" data-a="descartar">Descartar la sesión</button>') + '</p>', 'v-planilla', color());
      $('[type=date]', raiz).onchange = e => { if (e.target.value) { b.fecha = e.target.value; App.guardarBorrador(); } };
      $('textarea', raiz).oninput = e => { b.notas = e.target.value; App.guardarBorrador(); };
      raiz.addEventListener('focusin', e => { if (e.target.matches('input[data-c]')) e.target.select(); });
      raiz.addEventListener('change', e => {
        const li = e.target.closest('li[data-e]'); if (!li || !e.target.dataset.c) return;
        const ej = b.ej[li.dataset.e], i = +li.dataset.i, s = ej.series[i], v = parseFloat(e.target.value.replace(',', '.')), ok = Number.isFinite(v) && v >= 0;
        if (e.target.dataset.c === 'peso') {
          const antes = s.peso; s.peso = +e.target.value;
          ej.series.forEach((y, j) => { if (j > i && !y.hecho && y.peso === antes) { y.peso = s.peso; $('li[data-e="' + li.dataset.e + '"][data-i="' + j + '"] [data-c=peso]', raiz).value = String(y.peso); } });
        } else { s.n = ok && v > 0 ? Math.round(v) : null; e.target.value = s.n == null ? '' : s.n; s.hecho = s.n != null; pintarFila(li, s); }
        App.guardarBorrador();
      });
    }
  };
  function pintarFila(li, s) { li.classList.toggle('hecha', s.hecho); $('button', li).setAttribute('aria-pressed', s.hecho); $('[data-c=n]', li).value = s.n == null ? '' : s.n; $('#cuenta').textContent = conteo().join(' de ') + ' series'; }

  /* Lo que se acaba de hacer, para corregirlo sin salir. */
  function ronda() {
    const l = hechasEnRonda.filter(x => App.borrador.ej[x.id] && serie(x) && serie(x).hecho);
    return l.length ? '<div class="ronda">' + l.map(x => '<article><p>' + esc(App.corto(x.id)) + '</p><div class="diales">' + dial(x, 'n', true) + (serie(x).peso != null ? dial(x, 'peso', true) : '') + '</div>' + (ultimaSerie(x) && !tiempoDe(x.p) ? reserva(x.id) : '') + '</article>').join('') + '</div>' : '';
  }

  /* ---------- Pasar de una a otra ---------- */
  function ir(f, tipo) { App.transicion(() => { fase = f; PANTALLAS[f.tipo](f); }, tipo); }
  function anotar(x, n) {
    const s = serie(x); if (!n) { ir({ tipo: 'serie', x }); return; }
    s.n = n; s.hecho = true; App.guardarBorrador();
    if (hechasEnRonda.length && (hechasEnRonda[0].i !== x.i || hechasEnRonda[0].bloque !== x.bloque)) hechasEnRonda = [];
    hechasEnRonda = hechasEnRonda.filter(y => y.id !== x.id).concat(x);
    const sig = siguiente(indice(x));
    if (!sig) { App.fanfarria(); ir({ tipo: 'final' }); return; }
    const sigueRonda = sig.bloque === x.bloque && sig.i === x.i;
    if (sigueRonda) { App.aviso('Anotado: ' + (s.peso ? App.cargaCorta(s.peso) + ' × ' : '') + s.n + (tiempoDe(x.p) ? ' s' : '') + '. Sin parar.', 2600); App.decir('Sigue ' + App.corto(sig.id)); ir({ tipo: 'serie', x: sig }); }
    else { $('#aviso').hidden = true; App.tono(523, 0.3, 0.2); ir({ tipo: 'descanso', x: sig, t0: Date.now(), seg: App.DESCANSO }); }
  }
  const empezarGuia = () => { const x = siguiente(); return x ? { tipo: 'serie', x } : { tipo: 'final' }; };

  Object.assign(App.acciones, {
    calentado() { App.audio(); App.borrador.caliente = true; App.guardarBorrador(); ir(empezarGuia(), 'circulo'); },
    marcha() { App.audio(); ir({ tipo: 'marcha', x: fase.x }, 'circulo'); },
    ya() { App.audio(); anotar(fase.x, metaDe(fase.x)); },
    termine() { const n = fase.contar ? fase.contar() : 0; anotar(fase.x, n); },
    'volver-serie'() { ir({ tipo: 'serie', x: fase.x }); },
    seguir() { App.audio(); ir({ tipo: 'serie', x: fase.x }, 'circulo'); },
    'mas-tiempo'() { fase.seg += 15; fase.nivel(); App.tono(494, 0.08, 0.1); },
    planilla() { ir({ tipo: 'planilla' }); },
    'seguir-guia'() { hechasEnRonda = []; ir(empezarGuia()); },
    guardar,
    marcar(b) {
      const li = b.closest('li'), e = App.borrador.ej[li.dataset.e], s = e.series[+li.dataset.i]; s.hecho = !s.hecho; if (s.hecho && s.n == null) s.n = e.meta;
      App.guardarBorrador(); pintarFila(li, s); App.audio(); if (s.hecho) App.tono(587, 0.1, 0.12);
    },
    descartar() {
      const b = App.borrador, salir = () => { App.borrador = null; storage.saveDraft(null); fase = null; hechasEnRonda = []; location.replace(b.editando ? '#/registro/' + encodeURIComponent(b.id) : '#/hoy'); };
      if (b.editando || !conteo()[0]) salir();
      else App.abrir('¿Descartar esta sesión?', '<p>Se pierden las ' + App.plural(conteo()[0], 'serie que marcaste', 'series que marcaste') + '.</p>', [{ texto: 'Seguir entrenando' }, { texto: 'Descartar', clase: 'linea', hacer: salir }]);
    }
  });

  App.vistas.sesion = function (v) {
    vista = v;
    if (!App.borrador) { location.replace('#/hoy'); v.innerHTML = ''; return; }
    if (App.borrador.editando) fase = { tipo: 'planilla' };
    else if (!fase || fase.tipo === 'marcha' || (fase.x && (!App.borrador.ej[fase.x.id] || (fase.tipo === 'serie' && serie(fase.x).hecho)))) fase = !App.borrador.caliente && !conteo()[0] ? { tipo: 'calentar' } : fase && fase.tipo === 'marcha' ? { tipo: 'serie', x: fase.x } : empezarGuia();
    PANTALLAS[fase.tipo](fase);
    App.alSalir.push(parar);
    const paso = d => { const c = fase && fase.tipo === 'serie' && $('.dial[data-c=n]', vista); if (c) cambiar(c, d); };
    App.teclas = { ' ': () => { const b = $('.s-pie .grande', vista); if (b && fase.tipo !== 'planilla') b.click(); }, ArrowUp: () => paso(1), ArrowDown: () => paso(-1) };
    const alAncho = () => { if (fase && fase.tipo !== 'marcha' && fase.tipo !== 'descanso') PANTALLAS[fase.tipo](fase); }; addEventListener('ancho', alAncho); App.alSalir.push(() => removeEventListener('ancho', alAncho));
    const oculto = () => { if (document.hidden && fase && fase.tipo === 'marcha' && !tiempoDe(fase.x.p)) { fase = { tipo: 'serie', x: fase.x }; PANTALLAS.serie(fase); } };
    document.addEventListener('visibilitychange', oculto); App.alSalir.push(() => document.removeEventListener('visibilitychange', oculto));
  };
})();
