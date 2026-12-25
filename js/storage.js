/* Persistencia. La interfaz solo usa estos métodos, todos asíncronos.
   El registro siempre se guarda primero en este navegador, así que se puede entrenar sin conexión.
   Si la web está publicada, además se sincroniza con el servidor (/api/sync) y todos los dispositivos comparten
   un solo historial. Si la misma sesión cambió en dos lados, queda la edición más reciente.
   Registro: { version, sesiones: [ {id, fecha, diaId, descarga, entradas, notas} ] }
   Cada serie guarda {peso, reps, rpe} o, en ejercicios por tiempo, {peso, segundos}. */
(function (g) {
  'use strict';
  const CLAVE = 'seguimiento-fisico:registro';
  const CLAVE_BORRADOR = 'seguimiento-fisico:borrador';
  const CLAVE_AJUSTES = 'seguimiento-fisico:ajustes';
  const CLAVE_SYNC = 'seguimiento-fisico:sync';   // { rev, ultima, marcas: { id: {m: modificado, b: borrada, p: pendiente} } }
  const LOTE = 100;

  function leer(clave, defecto) {
    const t = localStorage.getItem(clave);
    return t ? JSON.parse(t) : defecto;
  }
  const escribir = (clave, v) => localStorage.setItem(clave, JSON.stringify(v));
  const orden = (a, b) => (a.fecha + a.id).localeCompare(b.fecha + b.id);

  /* Acepta solo lo que la app sabe leer; lanza un error legible si el archivo no sirve. */
  function validar(datos) {
    if (!datos || !Array.isArray(datos.sesiones)) throw new Error('El archivo no tiene la lista «sesiones».');
    datos.sesiones.forEach((s, i) => {
      const donde = 'La sesión ' + (i + 1);
      if (!s || typeof s.id !== 'string' || !s.id) throw new Error(donde + ' no tiene id.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(s.fecha)) throw new Error(donde + ' no tiene una fecha válida.');
      if (typeof s.diaId !== 'string') throw new Error(donde + ' no dice qué día es.');
      if (!Array.isArray(s.entradas)) throw new Error(donde + ' no tiene ejercicios.');
      s.entradas.forEach(e => {
        if (!e || typeof e.exerciseId !== 'string' || !Array.isArray(e.series)) throw new Error(donde + ' tiene un ejercicio incompleto.');
        e.series.forEach(x => {
          for (const k of ['peso', 'reps', 'segundos', 'rpe']) {
            if (x[k] != null && !Number.isFinite(x[k])) throw new Error(donde + ' tiene un valor de ' + k + ' que no es un número.');
          }
        });
      });
    });
    return datos;
  }

  const base = () => leer(CLAVE, { version: 1, sesiones: [] });
  const marcas = () => leer(CLAVE_SYNC, { rev: 0, ultima: 0, marcas: {} });

  /* Anota qué cambió para enviarlo después. Siempre queda más reciente que la versión anterior. */
  function anotar(ids, borrada) {
    const y = marcas(), t = Date.now();
    ids.forEach(id => { y.marcas[id] = { m: Math.max(t, (y.marcas[id] ? y.marcas[id].m : 0) + 1), b: !!borrada, p: true }; });
    escribir(CLAVE_SYNC, y);
  }

  /* ---------- Sincronización ---------- */
  /* Marca para enviar lo guardado antes de sincronizar por primera vez y descarta marcas sin datos. */
  function cuadrar(y, reg) {
    const ids = new Set(reg.sesiones.map(s => s.id));
    ids.forEach(id => { if (!y.marcas[id]) y.marcas[id] = { m: 1, b: false, p: true }; });
    Object.keys(y.marcas).forEach(id => { if (!y.marcas[id].b && !ids.has(id)) delete y.marcas[id]; });
  }
  const estado = { modo: /^http/.test(g.location ? g.location.protocol : '') ? 'conectando' : 'local', pendientes: 0, ultima: 0 };
  const oyentes = [];
  let enCurso = null, otraVez = false;
  function avisar(modo, cambio) {
    const y = marcas();
    Object.assign(estado, { modo, ultima: y.ultima, pendientes: Object.values(y.marcas).filter(x => x.p).length });
    oyentes.forEach(f => f(estado, !!cambio));
  }
  async function pedir(ruta, datos) {
    return fetch(ruta, { method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'manual', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos || {}) });
  }
  async function vuelta() {
    const y = marcas(), reg = base();
    cuadrar(y, reg);
    const enviados = Object.keys(y.marcas).filter(id => y.marcas[id].p).slice(0, LOTE);
    const porId = new Map(reg.sesiones.map(s => [s.id, s]));
    const cambios = enviados.map(id => ({ id, modificado: y.marcas[id].m, borrada: y.marcas[id].b, datos: y.marcas[id].b ? null : porId.get(id) }));
    const r = await pedir('/api/sync', { desde: y.rev, cambios });
    if (r.type === 'opaqueredirect') return 'sin-sesion';
    // En la web abierta, un dispositivo que nunca se vinculó guarda su propio registro y no le falta nada.
    if (r.status === 401) return !y.ultima && (await r.json().catch(() => ({}))).abierta ? 'suelto' : 'sin-sesion';
    if ([404, 405, 501].includes(r.status)) return 'local';
    if (!r.ok) throw new Error('sync ' + r.status);
    const d = await r.json();

    // Se vuelve a leer: pudo guardarse algo mientras respondía el servidor.
    const z = marcas(), act = base(), mapa = new Map(act.sesiones.map(s => [s.id, s]));
    let cambio = false;
    cuadrar(z, act);
    cambios.forEach(c => { const m = z.marcas[c.id]; if (m && m.m === c.modificado) m.p = false; });
    d.cambios.forEach(c => {
      const m = z.marcas[c.id];
      if (m && (m.m > c.modificado || (m.m === c.modificado && !m.p))) return;
      if (c.borrada) mapa.delete(c.id); else mapa.set(c.id, c.datos);
      z.marcas[c.id] = { m: c.modificado, b: c.borrada, p: false };
      cambio = true;
    });
    if (cambio) escribir(CLAVE, Object.assign({}, act, { sesiones: [...mapa.values()].sort(orden) }));
    z.rev = d.rev; z.ultima = Date.now();
    escribir(CLAVE_SYNC, z);
    if (cambio) avisar(estado.modo, true);
    return d.mas || Object.values(z.marcas).some(m => m.p) ? 'seguir' : 'al-dia';
  }
  async function sincronizar() {
    if (estado.modo === 'local') return estado.modo;
    if (enCurso) { otraVez = true; return enCurso; }
    enCurso = (async () => {
      let modo = 'seguir';
      try { for (let i = 0; modo === 'seguir' && i < 50; i++) modo = await vuelta(); if (modo === 'seguir') modo = 'al-dia'; }
      catch (e) { modo = 'sin-conexion'; }
      enCurso = null;
      avisar(modo);
      if (otraVez) { otraVez = false; return modo === 'al-dia' ? sincronizar() : modo; }
      return modo;
    })();
    return enCurso;
  }

  g.storage = {
    async getLogs() { return base().sesiones.slice().sort(orden); },
    async saveSession(sesion) {
      const d = base();
      const i = d.sesiones.findIndex(s => s.id === sesion.id);
      if (i >= 0) d.sesiones[i] = sesion; else d.sesiones.push(sesion);
      d.sesiones.sort(orden);
      escribir(CLAVE, d); anotar([sesion.id]); sincronizar();
    },
    async deleteSession(id) {
      const d = base();
      d.sesiones = d.sesiones.filter(s => s.id !== id);
      escribir(CLAVE, d); anotar([id], true); sincronizar();
    },
    async exportAll() { return JSON.stringify(base(), null, 2); },
    /* modo 'combinar': conserva lo que hay y agrega lo del archivo (si el id coincide, gana el archivo).
       modo 'reemplazar': deja solo lo del archivo. */
    async importAll(texto, modo) {
      const nuevo = this.revisar(texto), antes = base().sesiones, ids = nuevo.sesiones.map(s => s.id);
      if (modo === 'combinar') {
        const porId = new Map(antes.map(s => [s.id, s]));
        nuevo.sesiones.forEach(s => porId.set(s.id, s));
        nuevo.sesiones = [...porId.values()];
      }
      nuevo.sesiones.sort(orden);
      escribir(CLAVE, Object.assign({ version: 1 }, nuevo));
      if (modo !== 'combinar') { const quedan = new Set(ids); anotar(antes.map(s => s.id).filter(id => !quedan.has(id)), true); }
      anotar(ids); sincronizar();
      return nuevo.sesiones.length;
    },
    revisar(texto) {
      let d;
      try { d = JSON.parse(texto); } catch (e) { throw new Error('El archivo no es un .json válido.'); }
      return validar(d);
    },
    async getDraft() { return leer(CLAVE_BORRADOR, null); },
    async saveDraft(b) { if (b) escribir(CLAVE_BORRADOR, b); else localStorage.removeItem(CLAVE_BORRADOR); },
    async getSettings() { return leer(CLAVE_AJUSTES, {}); },
    async saveSettings(a) { escribir(CLAVE_AJUSTES, a); },

    /* Solo en la versión publicada. modo: local | conectando | al-dia | sin-conexion | sin-sesion | suelto */
    estado, sincronizar,
    alCambiar(f) { oyentes.push(f); },
    async pedirCodigo() { const r = await pedir('/api/codigo'); if (!r.ok) throw new Error('código ' + r.status); return r.json(); },
    /* Cierra la sesión y borra de este dispositivo la copia del registro y de la app. */
    async salir(todos) {
      const r = await pedir('/api/salir', { todos: !!todos });
      if (!r.ok && r.status !== 401) throw new Error('salir ' + r.status);
      [CLAVE, CLAVE_SYNC, CLAVE_BORRADOR, CLAVE_AJUSTES].forEach(k => localStorage.removeItem(k));
      if (g.navigator.serviceWorker) for (const x of await g.navigator.serviceWorker.getRegistrations()) await x.unregister();
      if (g.caches) for (const k of await g.caches.keys()) await g.caches.delete(k);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
