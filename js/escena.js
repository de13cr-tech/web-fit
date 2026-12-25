/* La figura. Cada ejercicio es una hoja de cuadros recortados (figuras/<id>.webp) que se dibuja en un canvas,
   así el movimiento sigue el tempo de la rutina o el dedo, no la velocidad de un video. */
(function (g) {
  'use strict';
  const quieto = () => g.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hojas = new Map();                 // id → Promise<ImageBitmap | HTMLImageElement>
  const MAX_HOJAS = 5;                     // cada hoja abierta ocupa unos 30 MB en el teléfono

  function hoja(id) {
    if (hojas.has(id)) { const p = hojas.get(id); hojas.delete(id); hojas.set(id, p); return p; }
    const p = new Promise((ok, mal) => {
      const i = new Image();
      i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i));
      i.onerror = () => { hojas.delete(id); mal(new Error(id)); };
      i.src = 'figuras/' + id + '.webp';
    });
    hojas.set(id, p);
    if (hojas.size > MAX_HOJAS) hojas.delete(hojas.keys().next().value);
    return p;
  }

  const suave = x => 0.5 - Math.cos(Math.PI * x) / 2;

  /* «3-0-1» → bajada, pausa y subida en segundos. */
  const leerTempo = t => { const n = String(t || '2-0-2').split('-').map(Number); return { baja: n[0] || 1, pausa: n[1] || 0, sube: n[2] || 1 }; };

  /* Fases de una repetición según cómo está dibujado el movimiento.
     «de» y «a» son posiciones en la hoja: 0 es el primer cuadro y 1 el último. */
  function fases(tipo, tempo) {
    const t = leerTempo(tempo), baja = (de, a) => ({ n: 'baja', s: t.baja, de, a }), sube = (de, a) => ({ n: 'sube', s: t.sube, de, a });
    const pausa = en => ({ n: 'pausa', s: t.pausa, de: en, a: en });
    const r = tipo === 'B' ? [baja(0, 1), pausa(1), sube(1, 0)] : tipo === 'P' ? [sube(0, 1), baja(1, 0), pausa(0)] : [sube(0, 1), pausa(1), baja(1, 0)];
    return r.filter(f => f.s > 0);
  }

  class Escena {
    constructor(canvas) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.id = null; this.s = 0; this.raf = 0; this.alPintar = null;
      this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(canvas);
    }
    medir() {
      const r = this.c.getBoundingClientRect(), w = this.c.clientWidth, h = this.c.clientHeight, d = Math.min(2, g.devicePixelRatio || 1);
      if (!w || !h || !r) return;
      if (this.c.width !== Math.round(w * d) || this.c.height !== Math.round(h * d)) { this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); }
      this.pintar(this.s);
    }
    async poner(id) {
      const f = g.FIGURAS[id];
      this.pedido = id;
      if (!f) { this.id = null; this.img = null; this.f = null; this.x.clearRect(0, 0, this.c.width, this.c.height); return false; }
      let img;
      try { img = await hoja(id); } catch (e) { return false; }
      if (this.pedido !== id) return false;      // se pidió otra mientras cargaba
      this.id = id; this.img = img; this.f = f; this.s = 0; this.medir();
      return true;
    }
    /* s: 0..1 en el movimiento; en las caminatas da la vuelta. */
    pintar(s) {
      this.s = s;
      if (this.alPintar) this.alPintar(s);
      const f = this.f, x = this.x, W = this.c.width, H = this.c.height;
      if (!f || !W) return;
      const vuelta = f.t === 'W', p = vuelta ? ((s % 1) + 1) % 1 * f.n : Math.max(0, Math.min(1, s)) * (f.n - 1);
      const i = Math.floor(p), j = vuelta ? (i + 1) % f.n : Math.min(f.n - 1, i + 1), mezcla = p - i;
      const piso = H * 0.035, k = Math.min(W * 0.98 / f.w, (H - piso) / f.h), w = f.w * k, h = f.h * k, ox = (W - w) / 2, oy = H - piso - h;
      x.clearRect(0, 0, W, H);
      const a = ox + f.a * w, b = ox + f.b * w, largo = Math.max(b - a, w * 0.24);
      /* Entre dos cuadros se funde solo en la mitad del camino y sumando luz: así no queda una silueta doble. */
      const m = j === i ? 0 : Math.max(0, Math.min(1, (mezcla - 0.25) * 2)), q = m * m * (3 - 2 * m);
      const cuadro = (n, alfa) => { x.globalAlpha = alfa; x.drawImage(this.img, (n % f.c) * f.w, Math.floor(n / f.c) * f.h, f.w, f.h, ox, oy, w, h); };
      if (q < 1) cuadro(i, 1 - q);
      if (q > 0) { x.globalCompositeOperation = 'lighter'; cuadro(j, q); }
      x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1;
      x.fillStyle = g.COLORES.sombra;
      x.beginPath(); x.ellipse((a + b) / 2, H - piso, largo * 0.52, Math.min(piso * 0.95, largo * 0.06), 0, 0, 7); x.fill();
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
    }
    /* Repite el ejercicio a su tempo. alFase({n, s, falta, rep}) avisa en cada segundo; alRep(n) al completar una. */
    ritmo(tempo, { alFase, alRep, rapido = 1 } = {}) {
      this.parar();
      if (!this.f) return;
      if (quieto() && !alRep) { this.pintar(this.f.t === 'W' ? 0 : 1); return; }
      const t0 = performance.now(), f = this.f;
      if (f.t === 'W') {
        const paso = t => { this.pintar((t - t0) / 1250 * rapido); this.raf = requestAnimationFrame(paso); };
        this.raf = requestAnimationFrame(paso); return;
      }
      if (f.t === 'K') {
        const paso = t => { const s = (t - t0) / 1000 * rapido; this.pintar(Math.min(1, s) * (0.86 + 0.14 * Math.cos((s - 1) * 1.6))); this.raf = requestAnimationFrame(paso); };
        this.raf = requestAnimationFrame(paso); return;
      }
      const fs = fases(f.t, tempo); let i = 0, ini = t0, rep = 1, seg = -1;
      const paso = t => {
        let fa = fs[i], dt = (t - ini) / 1000 * rapido;
        while (dt >= fa.s) {
          dt -= fa.s; ini += fa.s * 1000 / rapido; i++; seg = -1;
          if (i === fs.length) { i = 0; if (alRep) alRep(rep); rep++; }
          fa = fs[i];
          if (!this.raf) return;               // alRep pudo detener el ritmo
        }
        if (alFase && Math.floor(dt) !== seg) { seg = Math.floor(dt); alFase({ n: fa.n, s: fa.s, falta: fa.s - seg, rep, nueva: seg === 0 }); }
        this.pintar(fa.de + (fa.a - fa.de) * suave(Math.min(1, dt / fa.s)));
        this.raf = requestAnimationFrame(paso);
      };
      this.raf = requestAnimationFrame(paso);
    }
    parar() { cancelAnimationFrame(this.raf); this.raf = 0; }
    /* El dedo mueve la figura; al soltar, sigue sola después de un momento. */
    tocable(alSoltar) {
      const c = this.c; let x0 = null, s0 = 0, espera = 0;
      c.style.touchAction = 'pan-y'; c.style.cursor = 'grab';
      c.addEventListener('pointerdown', e => { if (!this.f) return; clearTimeout(espera); x0 = e.clientX; s0 = this.s; this.parar(); c.setPointerCapture(e.pointerId); });
      c.addEventListener('pointermove', e => {
        if (x0 == null) return;
        let s = s0 + (e.clientX - x0) / (c.clientWidth * 0.55);
        // al llegar a un extremo se vuelve a contar desde ahí: si el dedo regresa, la figura responde enseguida
        if (this.f.t !== 'W' && (s < 0 || s > 1)) { s = s < 0 ? 0 : 1; x0 = e.clientX; s0 = s; }
        this.pintar(s);
      });
      const fin = () => { if (x0 == null) return; x0 = null; espera = setTimeout(() => { if (c.isConnected) alSoltar(); }, 900); };
      c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    }
    cerrar() { this.parar(); this.ro.disconnect(); this.pedido = null; }
  }
  Escena.precargar = ids => ids.reduce((p, id) => p.then(() => (g.FIGURAS[id] ? hoja(id).catch(() => {}) : null)), Promise.resolve());
  Escena.fases = fases;
  Escena.quieto = quieto;
  g.Escena = Escena;
})(window);
