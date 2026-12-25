/* Progreso: la pila de discos, los kilos movidos, el cuerpo trabajado, el avance por ejercicio, el historial y la copia. */
(function () {
  'use strict';
  const { $, $$, esc, kg, guion } = App, L = logica;
  let todas = false;

  const letraDisco = s => ({ letra: s.diaId, color: App.ficha(s.diaId), lleno: true, id: s.id });
  /* El bloque actual: hechas más lo que falta para completarlo. */
  function discos() {
    const ses = App.sesiones, n = ses.length, enBloque = n ? (n - 1) % App.META + 1 : 0, l = ses.slice(n - enBloque).map(letraDisco);
    for (let i = l.length; i < App.META; i++) l.push({ letra: '', lleno: false });
    return { l, enBloque, bloque: n ? Math.floor((n - 1) / App.META) + 1 : 1 };
  }

  function semanas() {
    const hoy = L.fechaLocal(), r = [];
    for (let i = 7; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i * 7); r.push({ kilos: L.sesionesSemana(App.sesiones, L.fechaLocal(d)).reduce((t, s) => t + App.kilos(s), 0), n: i }); }
    return { r, hoy };
  }
  /* Series por músculo en los últimos 7 días; los que ayudan cuentan media serie. */
  function volumen() {
    const hoy = L.fechaLocal(), v = {};
    App.sesiones.filter(s => { const d = L.diasEntre(s.fecha, hoy); return d >= 0 && d < 7; }).forEach(s => s.entradas.forEach(e => { const q = App.musculos(e.exerciseId); q.p.forEach(m => { v[m] = (v[m] || 0) + e.series.length; }); q.s.forEach(m => { v[m] = (v[m] || 0) + e.series.length / 2; }); }));
    return v;
  }

  function chispa(h) {
    if (h.length < 2) return '';
    const v = h.slice(-8).map(e => L.pesoMax(e) || L.total(e) / e.series.length), a = Math.min(...v), b = Math.max(...v);
    return '<span class="chispa" aria-hidden="true">' + v.map(x => '<i style="height:' + (b === a ? 60 : 30 + (x - a) / (b - a) * 70) + '%"></i>').join('') + '</span>';
  }

  App.htmlSync = function () {
    const e = storage.estado, falta = e.pendientes ? App.plural(e.pendientes, 'cambio', 'cambios') + ' por subir' : '';
    const t = { 'al-dia': ['Sincronizado', 'Celular y computadora comparten este historial.'], conectando: ['Conectando…', ''],
      'sin-conexion': ['Sin conexión' + (falta ? ', ' + falta : ''), 'Podés seguir entrenando: se sube solo cuando vuelva internet.'],
      suelto: ['Solo en este dispositivo', 'Tu registro se guarda aquí. Para verlo también en otro, conectalos una vez con un código.'],
      'sin-sesion': ['Falta iniciar sesión' + (falta ? ', ' + falta : ''), 'Lo que registrés queda en este dispositivo hasta que entrés de nuevo.'] }[e.modo];
    return '<h2>Tus dispositivos</h2><p><b>' + t[0] + '.</b> ' + t[1] + '</p><div class="acciones">' +
      (e.modo === 'suelto' ? '<a class="boton linea" href="/acceso">Escribir un código</a>' : e.modo === 'sin-sesion' ? '<a class="boton" href="/acceso">Iniciar sesión</a>' : e.modo === 'sin-conexion' ? '<button type="button" class="boton linea" data-a="sincronizar">Reintentar</button>' : '<button type="button" class="boton linea" data-a="vincular">Vincular otro</button><button type="button" class="texto" data-a="salir">Cerrar sesión</button>') + '</div>';
  };
  const filaSesion = s => '<li><a class="fila" href="#/registro/' + encodeURIComponent(s.id) + '"><span class="disco" style="--c:' + App.ficha(s.diaId) + '">' + esc(s.diaId) + '</span><span class="f-t"><b>' + App.fecha(s.fecha, true) + '</b><small>' + App.plural(s.entradas.reduce((n, e) => n + e.series.length, 0), 'serie', 'series') + (s.descarga ? ', semana suave' : '') + (s.notas ? ', ' + esc(s.notas.slice(0, 50)) : '') + '</small></span><span class="f-n chica">' + App.miles(App.kilos(s)) + '<small>kg</small></span></a></li>';

  App.vistas.progreso = function (vista, id) {
    if (id) return avance(vista, id);
    App.pintar(App.GENERAL);
    const ses = App.sesiones, { l, enBloque, bloque } = discos(), total = ses.reduce((t, s) => t + App.kilos(s), 0), sem = semanas(), maxS = Math.max(1, ...sem.r.map(x => x.kilos));
    const con = [...App.EJ.keys()].map(x => [x, L.historial(ses, x)]).filter(x => x[1].length), vol = volumen(), maxV = Math.max(8, ...Object.values(vol));
    const top = Object.entries(vol).filter(x => App.MUSCULO[x[0]]).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const sinCopia = App.ajustes.exportado ? ses.filter(s => s.id > App.ajustes.exportado).length : ses.length;
    vista.innerHTML = '<section class="pila"><h1><b>' + enBloque + '</b> <span>' + (enBloque === 1 ? 'disco' : 'discos') + ' de ' + App.META + (bloque > 1 ? '<small>bloque ' + bloque + '</small>' : '<small>uno por sesión</small>') + '</span></h1><canvas role="img" aria-label="' + enBloque + ' de ' + App.META + ' sesiones del bloque"></canvas></section>' +
      '<div class="hoja dos">' + (ses.length ?
        '<section data-r><h2>' + App.miles(total) + ' kg movidos</h2><div class="barras" role="img" aria-label="Kilos por semana, últimas 8 semanas: ' + sem.r.map(x => App.miles(x.kilos)).join(', ') + '">' + sem.r.map((x, i) => '<button type="button" data-a="barra" data-i="' + i + '" class="' + (i === 7 ? 'va' : '') + '" aria-label="' + (x.n ? 'Hace ' + App.plural(x.n, 'semana', 'semanas') : 'Esta semana') + ': ' + App.miles(x.kilos) + ' kg"><i style="--h:' + (x.kilos / maxS) + ';--n:' + i + '"></i></button>').join('') + '</div><p class="lectura" aria-live="polite"></p></section>' +
        '<section data-r><h2>Últimos 7 días</h2><div class="trabaja">' + App.cuerpo(m => Math.min(1, (vol[m] || 0) / maxV)) + (top.length ? '<ul>' + top.map(([m, n]) => '<li><b>' + App.MUSCULO[m] + '</b><small>' + kg(n) + ' series</small></li>').join('') + '</ul>' : '<p>Todavía sin series esta semana.</p>') + '</div></section>' +
        '<section><h2>Por ejercicio</h2><ul>' + con.map(([x, h]) => '<li data-r class="raya"><a class="fila" href="#/progreso/' + esc(x) + '">' + App.mini(x) + '<span class="f-t"><b>' + esc(App.corto(x)) + '</b><small>' + App.resumenSeries(h[h.length - 1].series) + '</small></span>' + chispa(h) + '</a></li>').join('') + '</ul></section>' +
        '<section><h2>Sesiones</h2><ul class="sesiones">' + ses.slice().reverse().slice(0, todas ? undefined : 6).map(filaSesion).join('') + '</ul>' + (ses.length > 6 && !todas ? '<button type="button" class="texto" data-a="todas">Ver las ' + ses.length + '</button>' : '') + '</section>'
        : '<section><h2>Acá se arma tu pila</h2><p>Cada sesión que guardés cae como un disco. Con ' + App.META + ' completás el primer bloque.</p><a class="boton" href="#/hoy">Ir a la de hoy</a></section>') +
      (storage.estado.modo === 'local' ? '' : '<section id="sync">' + App.htmlSync() + '</section>') +
      '<section><h2>Copia de seguridad</h2><p>' + (sinCopia && ses.length ? 'Tenés ' + App.plural(sinCopia, 'sesión', 'sesiones') + ' sin copia.' : ses.length ? 'Tu copia está al día.' : 'Si ya tenés un archivo, importalo.') + '</p><div class="acciones">' + (ses.length ? '<button type="button" class="boton" data-a="exportar">Exportar</button>' : '') + '<label class="boton linea">Importar<input class="oculto" type="file" id="importar" accept=".json,application/json"></label></div><p class="enlaces"><a class="texto" href="#/guia">Cuándo cambiar algo</a></p></section></div>';
    const lee = i => { const x = sem.r[i], p = $('.lectura', vista); if (!p) return; $$('.barras button', vista).forEach((b, j) => b.classList.toggle('va', j === i)); p.innerHTML = '<b>' + App.miles(x.kilos) + ' kg</b> ' + (x.n === 0 ? 'esta semana' : x.n === 1 ? 'la semana pasada' : 'hace ' + x.n + ' semanas'); };
    App.acciones.barra = b => lee(+b.dataset.i); if (ses.length) lee(7);
    new Pila($('.pila canvas', vista), l, { tinta: App.TINTA, alTocar: o => { location.hash = '#/registro/' + encodeURIComponent(o.id); } });
    $('#importar').onchange = importar;
    App.revelar(vista);
  };
  App.acciones.todas = () => { todas = true; App.redibujar(); };

  /* Columnas que se leen con el dedo. Una medida por gráfico. */
  function grafico(caja, puntos, unidad, techo) {
    const max = Math.max(techo || 0, ...puntos.map(p => p.v)), n = puntos.length;
    caja.innerHTML = '<p class="lectura" aria-live="polite"></p><div class="columnas" role="img" aria-label="De ' + kg(puntos[0].v) + ' a ' + kg(puntos[n - 1].v) + ' ' + unidad + '. El detalle está en la lista.">' + (techo ? '<em style="bottom:' + techo / max * 100 + '%"><span>techo ' + kg(techo) + ' kg</span></em>' : '') + puntos.map((p, i) => '<i class="' + (p.d ? 'suave' : '') + '" style="--h:' + Math.max(0.03, p.v / max) + ';--n:' + Math.min(i, 12) + '"></i>').join('') + '</div>';
    const l = $('.columnas', caja), c = $$('i', l), t = $('.lectura', caja); let antes = -1;
    const lee = i => { if (i === antes) return; antes = i; c.forEach((x, j) => x.classList.toggle('va', j === i)); const p = puntos[i]; t.innerHTML = '<b>' + kg(p.v) + ' ' + unidad + '</b> ' + App.fecha(p.f, true) + (p.d ? ', semana suave' : ''); };
    l.onpointermove = l.onpointerdown = e => { const x = e.clientX; let m = 0, d = Infinity; c.forEach((y, j) => { const r = y.getBoundingClientRect(), q = Math.abs(r.left + r.width / 2 - x); if (q < d) { d = q; m = j; } }); lee(m); };
    lee(n - 1);
  }
  function avance(vista, id) {
    if (!App.EJ.has(id)) { location.replace('#/progreso'); vista.innerHTML = ''; return; }
    const h = L.historial(App.sesiones, id), p = App.prescripcion(id), s = p && App.sugerir(p, false), seg = h.length && h[h.length - 1].series[0].segundos != null, conPeso = h.some(e => L.pesoMax(e) > 0);
    App.pintar(p ? App.colorDia(App.D.rutina.dias.find(d => L.plan(d).some(x => x.exerciseId === id)).id) : App.GENERAL);
    vista.innerHTML = '<div class="hoja alta dos"><header class="s-tope"><a class="redondo" href="#/progreso" aria-label="Volver al progreso">' + App.icono.atras + '</a><a class="texto" href="#/ejercicio/' + esc(id) + '">Ver la técnica</a></header><h1 class="oculto">' + esc(App.corto(id)) + '</h1><div class="letrero medio" aria-hidden="true"></div>' +
      (s ? '<section class="proxima"><p><b>' + (s.peso ? App.cargaCorta(s.peso) : 'Próxima') + '</b><span>' + esc(s.texto) + '</span></p>' + (s.escalera ? '<ol>' + s.escalera.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' : '') + '</section>' : '') +
      (h.length ? (conPeso ? '<section><h2>Kilos</h2><div id="g-carga"></div></section>' : '') + '<section><h2>' + (seg ? 'Segundos por serie' : 'Repeticiones por serie') + '</h2><div id="g-reps"></div></section>' +
        '<section><h2>Sesiones</h2><ul>' + h.slice().reverse().map(e => '<li class="raya"><a class="fila baja" href="#/registro/' + encodeURIComponent(e.sesionId) + '"><span class="f-t"><b>' + App.fecha(e.fecha, true) + '</b><small>' + App.resumenSeries(e.series) + (L.rpeMax(e) ? ', con ' + App.plural(10 - L.rpeMax(e), 'repetición', 'repeticiones') + ' de sobra' : '') + (e.descarga ? ', semana suave' : '') + '</small></span></a></li>').join('') + '</ul></section>'
        : '<section><p>Todavía no lo registraste.</p></section>') + '</div>';
    new Letrero($('.letrero', vista), App.renglones(App.corto(id)), { peso: 880, hueco: 6 }).medir().cargar(0.5);
    if (!h.length) return;
    const pt = f => h.slice(-16).map(e => ({ f: e.fecha, v: f(e), d: e.descarga }));
    if (conPeso) grafico($('#g-carga'), pt(L.pesoMax), 'kg', p ? L.techoDe(p, App.PR) : null);
    grafico($('#g-reps'), pt(e => Math.round(L.total(e) / e.series.length * 10) / 10), seg ? 's' : 'reps');
  }

  /* ---------- Una sesión guardada ---------- */
  App.vistas.registro = function (vista, id, extra) {
    const s = App.sesiones.find(x => x.id === id), recien = extra === 'lista';
    if (!s) { location.replace('#/progreso'); vista.innerHTML = ''; return; }
    const k = App.kilos(s), series = s.entradas.reduce((t, e) => t + e.series.length, 0), ids = new Set(s.entradas.map(e => e.exerciseId)), sn = L.senales(App.D.rutina, App.sesiones, L.fechaLocal());
    const prox = s.id === App.sesiones[App.sesiones.length - 1].id && !s.descarga ? sn.subir.concat(sn.dificultad).filter(x => ids.has(x.id)) : [], { l, enBloque } = discos();
    App.pintar(recien ? App.GENERAL : App.colorDia(s.diaId));
    vista.innerHTML = (recien ? '<section class="pila"><h1><b>' + enBloque + '</b> <span>' + (enBloque === 1 ? 'disco' : 'discos') + ' de ' + App.META + '<small>' + (enBloque === App.META ? '¡Bloque completo!' : 'el de hoy acaba de caer') + '</small></span></h1><canvas aria-hidden="true"></canvas></section>' : '') +
      '<div class="hoja' + (recien ? '' : ' alta') + '">' + (recien ? '' : '<header class="s-tope"><a class="redondo" href="#/progreso" aria-label="Volver al progreso">' + App.icono.atras + '</a></header>') +
      '<h' + (recien ? 2 : 1) + '>Día ' + esc(s.diaId) + ', ' + App.fecha(s.fecha, true) + '</h' + (recien ? 2 : 1) + '><p class="s-logro">' + (k ? '<b>' + App.miles(k) + ' kg</b> en ' : '') + App.plural(series, 'serie', 'series') + (s.descarga ? ', semana suave' : '') + '</p>' +
      '<section><ul>' + s.entradas.map(e => '<li data-r class="raya"><a class="fila" href="#/progreso/' + esc(e.exerciseId) + '">' + App.mini(e.exerciseId) + '<span class="f-t"><b>' + esc(App.corto(e.exerciseId)) + '</b><small>' + App.resumenSeries(e.series) + '</small></span></a></li>').join('') + '</ul>' + (s.notas ? '<p class="cuidado">' + esc(s.notas) + '</p>' : '') + '</section>' +
      (prox.length ? '<section><h2>La próxima vez</h2>' + App.htmlSenales(prox.map(x => [App.corto(x.id) + (x.peso ? ': ' + App.cargaCorta(x.peso) : ''), x.texto, x.id])) + '</section>' : '') +
      (recien ? '<section data-r><h2>Lo que sigue</h2><p>Comé una porción de proteína en las próximas horas y dormí bien: el músculo crece en el descanso.</p></section>' : '') +
      '<section class="acciones">' + (recien ? '<a class="boton" href="#/progreso">Ver mi progreso</a>' : '') + '<button type="button" class="boton linea" data-a="editar" data-id="' + esc(s.id) + '">Editar</button><button type="button" class="texto" data-a="borrar" data-id="' + esc(s.id) + '">Borrar</button></section></div>';
    if (recien) { new Pila($('.pila canvas', vista), l, { tinta: App.TINTA, nuevo: s.id }); }
    App.revelar(vista);
  };
  App.acciones.editar = (b, d) => {
    if (App.borrador && !App.borrador.editando) { App.abrir('Tenés una sesión abierta', '<p>Guardá o descartá el Día ' + esc(App.borrador.diaId) + ' en curso antes de editar otra.</p>', [{ texto: 'Ir a la sesión', hacer: () => { location.hash = '#/sesion'; } }]); return; }
    App.borrador = App.editarSesion(App.sesiones.find(s => s.id === d.id)); App.guardarBorrador(); location.hash = '#/sesion';
  };
  App.acciones.borrar = (b, d) => {
    const s = App.sesiones.find(x => x.id === d.id);
    storage.deleteSession(s.id).then(async () => {
      await App.recargar(); location.replace('#/progreso');
      App.aviso('Sesión borrada.', 8000, { texto: 'Deshacer', hacer: async () => { await storage.saveSession(s); await App.recargar(); App.redibujar(); } });
    }, () => App.aviso('No se pudo borrar.'));
  };

  /* ---------- Copia y dispositivos ---------- */
  App.acciones.exportar = async function () {
    const texto = await storage.exportAll(), a = document.createElement('a'), nombre = 'registro-ejercicio-' + L.fechaLocal() + '.json', archivo = new File([texto], nombre, { type: 'application/json' });
    // En una app instalada en iPhone las descargas no son confiables: se usa la hoja de compartir.
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try { await navigator.share({ files: [archivo] }); } catch (e) { if (e.name !== 'AbortError') App.aviso('No se pudo compartir el archivo.'); return; }
    } else {
      a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' })); a.download = nombre;
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }
    App.ajustes.exportado = App.sesiones[App.sesiones.length - 1].id; App.guardarAjustes();
    App.redibujar(); App.aviso('Copia exportada: ' + App.plural(App.sesiones.length, 'sesión', 'sesiones') + '.');
  };
  async function importar(ev) {
    const f = ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    let texto, d;
    try { texto = await f.text(); d = storage.revisar(texto); } catch (e) { App.abrir('No se pudo importar', '<p>' + esc(e.message) + '</p><p>Tu registro quedó como estaba.</p>'); return; }
    const hacer = modo => async () => {
      try { const n = await storage.importAll(texto, modo); await App.recargar(); App.olvidarEleccion(); App.redibujar(); App.aviso('Listo: ahora hay ' + App.plural(n, 'sesión', 'sesiones') + '.'); }
      catch (e) { App.aviso('No se pudo guardar lo importado. Tu registro quedó como estaba.', 7000); }
    };
    if (!App.sesiones.length) return hacer('reemplazar')();
    App.abrir('Importar ' + App.plural(d.sesiones.length, 'sesión', 'sesiones'), '<p>Aquí ya hay ' + App.plural(App.sesiones.length, 'sesión', 'sesiones') + '. Combinar conserva ambas listas. Reemplazar borra las de aquí y deja solo las del archivo.</p>',
      [{ texto: 'Combinar', hacer: hacer('combinar') }, { texto: 'Reemplazar', clase: 'linea', hacer: hacer('reemplazar') }]);
  }
  App.acciones.sincronizar = () => storage.sincronizar();
  App.acciones.vincular = () => storage.pedirCodigo().then(c => App.abrir('Vincular otro dispositivo', '<p>En el otro dispositivo abrí ' + esc(location.host) + '/acceso y escribí este código:</p><p class="codigo">' + esc(c.codigo) + '</p><p>Sirve una vez y vence en ' + c.minutos + ' minutos. No se lo pasés a nadie.</p>'), () => App.aviso('No se pudo crear el código. Revisá la conexión.'));
  App.acciones.salir = () => {
    const p = storage.estado.pendientes, cerrar = t => () => storage.salir(t).then(() => { location.href = '/acceso'; }, () => App.aviso('No se pudo cerrar la sesión. Revisá la conexión.'));
    App.abrir('Cerrar sesión', '<p>Se borra la copia de este dispositivo. Tu historial en línea no se toca.' + (p ? ' <b>Ojo: hay ' + App.plural(p, 'cambio', 'cambios') + ' sin subir que se perderían.</b>' : '') + '</p>',
      [{ texto: 'En este', hacer: cerrar(false) }, { texto: 'En todos', clase: 'linea', hacer: cerrar(true) }]);
  };

  /* ---------- Guía ---------- */
  App.vistas.guia = function (vista) {
    const cambios = App.secciones(App.D.progresion), cuidado = App.secciones(App.D.perfil), l = App.listaSenales(L.senales(App.D.rutina, App.sesiones, L.fechaLocal()));
    const bloque = s => '<details><summary>' + App.enLinea(s.titulo) + App.icono.mas + '</summary>' + App.markdown(s.cuerpo) + '</details>';
    App.pintar(App.COLORES[1]);
    vista.innerHTML = '<div class="hoja alta guia"><h1>Cuándo cambiar algo</h1><section>' + (l.length ? App.htmlSenales(l) : '<p>' + (App.sesiones.length ? 'Por ahora, nada: seguí sumando repeticiones con el mismo peso.' : 'Cuando registrés sesiones, acá te aviso qué subir o cambiar.') + '</p>') + '</section>' +
      '<section>' + cambios.map(bloque).join('') + '</section><section><h2>Cuidado</h2>' + cuidado.map(bloque).join('') + '</section>' + (App.cita ? '<blockquote>' + App.enLinea(App.cita.charAt(0).toUpperCase() + App.cita.slice(1)) + '</blockquote>' : '') + '</div>';
    App.revelar(vista);
  };
})();
