/* Reglas de progresion-y-cambios.md convertidas en cálculo. pr es rutina.programa. Sin interfaz: solo datos de entrada y salida. */
(function (g) {
  'use strict';
  const DIA_MS = 86400000;
  const num = n => String(Math.round(n * 100) / 100).replace('.', ',');
  const RPE_MUY_FACIL = 5;      // «te sobran más de 4»: 5 o más de reserva
  const REPS_TOPE_TECHO = 30;   // en el techo de carga, «más repeticiones, hasta 30 por serie»
  const ESCALERA = [
    'Pasá a la versión a una pierna o un brazo.',
    'Sumá repeticiones, hasta 30 por serie, terminando cerca del límite.',
    'Conseguí más discos cuando lo anterior ya no alcance.'
  ];

  const aDia = f => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) / DIA_MS; };
  const diasEntre = (a, b) => aDia(b) - aDia(a);
  const fechaLocal = (d = new Date()) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  /* Todas las prescripciones de un día, en orden: superseries y cierre. */
  function plan(dia) {
    const r = [];
    dia.superseries.forEach(s => s.ejercicios.forEach((e, i) => r.push(Object.assign({ clave: s.grupo + (i + 1), grupo: s.grupo }, e))));
    dia.cierre.forEach((e, i) => r.push(Object.assign({ clave: 'Cierre ' + (i + 1), grupo: 'cierre' }, e)));
    return r;
  }

  /* «30-40» → [30, 40]; «30» → [30, 30] */
  const rango = t => { const n = String(t).split('-').map(Number); return [n[0], n[n.length - 1]]; };

  function objetivo(p) {
    if (p.tiempoSeg) { const [a, b] = rango(p.tiempoSeg); return { tipo: 'segundos', min: a, max: b }; }
    if (p.reps) { const [a, b] = rango(p.reps); return { tipo: 'reps', min: a, max: b }; }
    return { tipo: 'reps', min: p.repMin, max: p.repMax };
  }

  /* Kilos máximos: los ejercicios de una sola mancuerna pueden juntar discos y pasar el techo por mano. */
  const techoDe = (p, pr) => (p.unaMancuerna && pr.techoUnaMancuernaKg) || pr.techoMancuernaKg;
  /* Pesos que se pueden armar con los discos que hay, de menor a mayor: [{ kg, lb, discos, otra }].
     discos: los de cada lado; otra: los de la segunda mancuerna cuando se arma distinta. Sin equipo en los datos, de a 1 kg. */
  function escalones(p, pr) {
    const q = pr.equipo, r = q
      ? (p.unaMancuerna ? q.escalonesUnaMancuerna : q.escalonesDosMancuernas).map(e => ({ kg: e.kg, lb: e.lbPorLado, discos: e.discos || e.mancuerna1, otra: e.mancuerna2 && String(e.mancuerna2) !== String(e.mancuerna1) ? e.mancuerna2 : null }))
      : Array.from({ length: techoDe(p, pr) }, (_, i) => ({ kg: i + 1 }));
    return p.cargaKgMin === 0 ? [{ kg: 0, lb: 0, discos: [] }].concat(r) : r;
  }
  const CERCA = 0.15;
  /* El escalón exacto de un peso anotado, o null si no sale de estos discos (por ejemplo, 10 kg de antes). */
  const escalon = (kg, l) => l.find(e => Math.abs(e.kg - kg) <= CERCA) || null;
  const arriba = (kg, l) => l.find(e => e.kg > kg + CERCA) || null;
  const abajo = (kg, l) => l.filter(e => e.kg < kg - CERCA).pop() || null;
  /* El peso que se puede armar sin pasarse más de medio kilo. */
  const ajustar = (kg, l) => l.filter(e => e.kg <= kg + 0.5).pop() || l[0];
  /* «5 + 2,5 lb por lado», o los kilos cuando el peso no sale de los discos. */
  function carga(kg, pr) {
    if (!kg) return 'sin peso';
    const e = pr.equipo && escalon(kg, escalones({ unaMancuerna: true }, pr));
    return e ? e.discos.map(num).join('\u00a0+\u00a0') + '\u00a0lb por lado' : num(kg) + ' kg';
  }
  /* Los registros guardan también las libras: si se corrige el peso de la barra, los kilos se recalculan. */
  function alDia(sesiones, pr) {
    if (!pr.equipo) return sesiones;
    const l = escalones({ unaMancuerna: true }, pr);
    sesiones.forEach(s => s.entradas.forEach(e => e.series.forEach(x => { const k = x.lb && l.find(y => y.lb === x.lb); if (k) x.peso = k.kg; })));
    return sesiones;
  }
  /* Extremo alto del RPE pedido: «8-9» → 9. */
  const rpeTope = p => (p.rpe ? rango(p.rpe)[1] : 8);
  const inicioBloque = (pr, sesiones) => pr.fechaInicio || (sesiones.length ? sesiones[0].fecha : null);
  /* Las primeras semanas van con menos series. */
  function enArranque(pr, sesiones, hoy) {
    if (!pr.arranque) return false;
    const i = inicioBloque(pr, sesiones);
    return !i || diasEntre(i, hoy) < pr.arranque.semanas * 7;
  }

  /* Historial de un ejercicio, del más viejo al más reciente. */
  function historial(sesiones, id) {
    const r = [];
    sesiones.forEach(s => s.entradas.forEach(e => {
      if (e.exerciseId === id && e.series.length) r.push({ sesionId: s.id, fecha: s.fecha, diaId: s.diaId, descarga: !!s.descarga, series: e.series });
    }));
    return r;
  }

  const pesoBase = e => Math.min(...e.series.map(s => s.peso || 0));
  const pesoMax = e => Math.max(...e.series.map(s => s.peso || 0));
  const cantidad = s => (s.segundos != null ? s.segundos : s.reps) || 0;
  const total = e => e.series.reduce((t, s) => t + cantidad(s), 0);
  const rpeMax = e => { const r = e.series.map(s => s.rpe).filter(x => x != null); return r.length ? Math.max(...r) : null; };
  const mejoro = (a, b) => pesoBase(b) > pesoBase(a) || (pesoBase(b) === pesoBase(a) && total(b) > total(a));

  /* Qué hacer hoy en un ejercicio según lo último registrado. op: { descarga, hoy } */
  function sugerir(p, sesiones, pr, op = {}) {
    const o = objetivo(p), conPeso = p.cargaKgMin != null, techo = techoDe(p, pr), rTope = rpeTope(p);
    const todos = conPeso ? escalones(p, pr) : [], E = todos.filter(e => e.kg <= techo + CERCA);
    const h = historial(sesiones, p.exerciseId).filter(e => !e.descarga);
    const ult = h[h.length - 1], u = o.tipo === 'segundos' ? ' s' : '', nombre = k => carga(k, pr);
    const inicio = enArranque(pr, sesiones, op.hoy || fechaLocal()), series = !op.descarga && inicio ? Math.min(p.series, pr.arranque.series) : p.series;
    let r;
    if (!ult) {
      const e = conPeso && (E.find(x => x.lb && x.lb === p.discosPorLadoLb) || ajustar(p.cargaKgMin, E));
      r = { accion: 'inicio', peso: e ? e.kg : null, meta: o.min, texto: 'Primera vez: arrancá con ' + o.min + u + ' y buena técnica.' };
    } else {
      const peso = conPeso ? ajustar(Math.min(pesoBase(ult), techo), E).kg : null;
      const sube = conPeso ? arriba(peso, E) : null, baja = conPeso ? abajo(peso, E) : null;
      const completa = ult.series.length >= Math.min(p.series, pr.arranque ? pr.arranque.series : p.series);
      const rpe = rpeMax(ult), enRpe = rpe == null || rpe <= rTope;
      const min = Math.min(...ult.series.map(cantidad));
      const tope = completa && min >= o.max;
      const cortas = ult.series.filter(s => cantidad(s) < o.min).length;
      if (sube && tope && enRpe) {
        r = { accion: 'subir', peso: sube.kg, meta: o.min, texto: 'Llegaste al tope en todas las series: pasá a ' + nombre(sube.kg) + ' y volvé a ' + o.min + '.' };
      } else if (sube && inicio && completa && min >= o.min && rpe != null && rpe <= RPE_MUY_FACIL) {
        r = { accion: 'subir', peso: sube.kg, meta: o.min, texto: 'Te sobraron más de 4 repeticiones: pasá a ' + nombre(sube.kg) + '.' };
      } else if (tope && enRpe && !conPeso && /^flexiones/.test(p.exerciseId)) {
        r = { accion: 'dificultad', peso, meta: o.min, texto: 'Ya hacés ' + min + ': bajá la altura del apoyo y volvé a ' + o.min + '.' };
      } else if (tope && enRpe && o.tipo === 'reps') {
        r = {
          accion: 'dificultad', peso, meta: Math.min(REPS_TOPE_TECHO, min + 1), escalera: ESCALERA,
          texto: min >= REPS_TOPE_TECHO ? 'Ya hacés ' + min + (conPeso ? ' con ' + nombre(peso) : '') + '. ' + ESCALERA[0]
            : (conPeso ? 'Es lo más pesado de tu plan: sumá' : 'Sumá') + ' repeticiones, hasta ' + REPS_TOPE_TECHO + '.'
        };
      } else if (tope && enRpe) {
        r = { accion: 'dificultad', peso, meta: o.max, texto: 'Dominás el tiempo máximo: mantené la postura estricta.' };
      } else if (tope) {
        r = { accion: 'consolidar', peso, meta: o.max, texto: 'Llegaste al tope, pero muy cerca del límite. Repetí el peso hasta que te ' + (10 - rTope === 1 ? 'quede 1 repetición' : 'queden ' + (10 - rTope) + ' repeticiones') + ' de sobra.' };
      } else if (baja && cortas >= 2) {
        r = { accion: 'bajar', peso: baja.kg, meta: Math.max(o.min, Math.round((o.min + o.max) / 2)), texto: 'La última vez no llegaste a ' + o.min + ': volvé a ' + nombre(baja.kg) + ' una semana más.' };
      } else {
        const m = Math.max(o.min, Math.min(o.max, min + 1));
        r = { accion: 'sumar', peso, meta: m, texto: (peso ? 'Mismo peso' : 'Seguí igual') + ': buscá ' + m + u + ' en cada serie.' };
      }
    }
    r.series = series;
    if (op.descarga) {
      const e = r.peso ? abajo(ult ? ajustar(Math.min(pesoBase(ult), techo), E).kg : r.peso, E) : null;
      r.accion = 'descarga'; r.series = Math.min(2, p.series); r.meta = o.min; r.escalera = null;
      if (e) r.peso = e.kg; else if (ult && conPeso) r.peso = ajustar(Math.min(pesoBase(ult), techo), E).kg;
      r.texto = 'Semana suave: 2 series' + (e ? ' y un escalón menos' : '') + ', misma técnica.';
    }
    return r;
  }

  const kg = num;

  /* Día que sigue en el orden A→B→C. */
  function diaSugerido(rutina, sesiones) {
    const orden = rutina.programa.ordenSemanal, ult = sesiones[sesiones.length - 1];
    if (!ult) return orden[0];
    return orden[(orden.indexOf(ult.diaId) + 1) % orden.length];
  }

  /* ¿Seguimos dentro de una semana de descarga ya empezada? Cuenta 7 días desde su primera sesión. */
  function enDescarga(sesiones, hoy) {
    let inicio = null;
    sesiones.forEach(s => { if (s.descarga && (!inicio || diasEntre(inicio, s.fecha) >= 7)) inicio = s.fecha; });
    return !!inicio && diasEntre(inicio, hoy) >= 0 && diasEntre(inicio, hoy) < 7;
  }

  /* Días desde que empezó el bloque y desde la última sesión. */
  function relojes(rutina, sesiones, hoy) {
    if (!sesiones.length) return null;
    return { diasBloque: Math.max(0, diasEntre(inicioBloque(rutina.programa, sesiones), hoy)), diasDesdeUltima: diasEntre(sesiones[sesiones.length - 1].fecha, hoy) };
  }

  function estancado(p, sesiones, pr) {
    const h = historial(sesiones, p.exerciseId).filter(e => !e.descarga);
    if (h.length < 4) return false;
    const u = h.slice(-4), o = objetivo(p), ult = u[3], min = Math.min(...ult.series.map(cantidad));
    if (p.cargaKgMin != null && !arriba(pesoBase(ult), escalones(p, pr).filter(e => e.kg <= techoDe(p, pr) + CERCA)) && min >= REPS_TOPE_TECHO) return false;
    if (p.cargaKgMin == null && min >= o.max) return false;
    return !mejoro(u[0], u[1]) && !mejoro(u[0], u[2]) && !mejoro(u[0], u[3]);
  }

  /* Bajó: menos peso, o el mismo peso con al menos una repetición menos por serie. Subir de peso nunca cuenta como bajar. */
  const promedio = e => total(e) / e.series.length;
  const empeoro = (a, b) => pesoBase(b) < pesoBase(a) || (pesoBase(b) === pesoBase(a) && promedio(a) - promedio(b) >= (b.series[0].segundos != null ? 3 : 1));
  /* ¿El rendimiento cayó en varios ejercicios en cada una de las últimas n sesiones? */
  function bajando(sesiones, n) {
    const normales = sesiones.filter(s => !s.descarga);
    if (normales.length <= n) return false;
    return normales.slice(-n).every(s => {
      let peor = 0, comparados = 0;
      s.entradas.forEach(e => {
        const antes = historial(normales.slice(0, normales.indexOf(s)), e.exerciseId).pop();
        if (!antes || !e.series.length) return;
        comparados++; if (empeoro(antes, e)) peor++;
      });
      return peor >= 2 && peor * 2 >= comparados;
    });
  }

  /* Señales de la guía: subir peso, aumentar dificultad, semana suave y cambiar un ejercicio. */
  function senales(rutina, sesiones, hoy) {
    const r = { subir: [], dificultad: [], estancados: [], descarga: false };
    if (!sesiones.length) return r;
    const pr = rutina.programa, vistos = new Set();
    rutina.dias.forEach(d => plan(d).forEach(p => {
      if (vistos.has(p.exerciseId)) return;
      vistos.add(p.exerciseId);
      const s = sugerir(p, sesiones, pr, { hoy });
      if (s.accion === 'subir') r.subir.push({ id: p.exerciseId, peso: s.peso, texto: s.texto });
      if (s.accion === 'dificultad' && objetivo(p).tipo === 'reps') r.dificultad.push({ id: p.exerciseId, texto: s.texto });
      if (estancado(p, sesiones, pr)) r.estancados.push(p.exerciseId);
    }));
    const ult = sesiones[sesiones.length - 1];
    r.descarga = !ult.descarga && !enDescarga(sesiones, hoy) && diasEntre(ult.fecha, hoy) < 10 && bajando(sesiones, (pr.descarga && pr.descarga.sesionesBajando) || 2);
    return r;
  }

  /* Lunes a domingo de la semana de «hoy». */
  function sesionesSemana(sesiones, hoy) {
    const n = aDia(hoy), lunes = n - ((new Date(n * DIA_MS).getUTCDay() + 6) % 7);
    return sesiones.filter(s => aDia(s.fecha) >= lunes && aDia(s.fecha) < lunes + 7);
  }

  g.logica = { plan, objetivo, historial, sugerir, diaSugerido, enDescarga, enArranque, inicioBloque, techoDe, escalones, escalon, arriba, abajo, carga, alDia, rpeTope, bajando, relojes, senales, sesionesSemana, diasEntre, fechaLocal, pesoBase, pesoMax, cantidad, total, rpeMax, kg, ESCALERA };
})(typeof window !== 'undefined' ? window : globalThis);
