/* La pila de discos: uno por sesión del bloque. Los hechos van llenos y los que faltan, huecos.
   Caen, chocan y se pueden lanzar con el dedo. */
(function (g) {
  'use strict';
  class Pila {
    /* discos: [{letra, color, lleno, id}] */
    constructor(canvas, discos, { tinta, alTocar, nuevo } = {}) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.tinta = tinta; this.alTocar = alTocar;
      this.medir();
      const r = Math.sqrt(this.w * this.h * 0.52 / Math.max(6, discos.length) / Math.PI);
      this.r = Math.min(r, this.w * 0.17);
      const porFila = Math.max(1, Math.floor(this.w / (this.r * 2.1)));
      this.d = discos.map((o, i) => {
        const tam = this.r * (o.lleno ? 1.08 : 0.94) * (0.92 + (i * 37 % 10) / 60), fila = Math.floor(i / porFila);
        return Object.assign({ r: tam, x: (i % porFila + 0.6) * this.r * 2.1, y: -this.r - fila * this.r * 2.3 - (o.id && o.id === nuevo ? this.h * 1.1 : 0), vx: ((i * 53) % 7 - 3) * 0.25, vy: 0, a: ((i * 29) % 10 - 5) / 9, va: 0 }, o);
      });
      if (g.Escena.quieto()) { for (let i = 0; i < 500; i++) this.avanzar(); this.pintar(); }
      this.eventos(); this.despertar();
      this.ro = new ResizeObserver(() => { const w = this.w; this.medir(); if (Math.abs(w - this.w) > 2) this.despertar(); else this.pintar(); });
      this.ro.observe(canvas);
    }
    medir() {
      const d = Math.min(2, g.devicePixelRatio || 1);
      this.w = this.c.clientWidth; this.h = this.c.clientHeight; this.dpr = d;
      this.c.width = Math.round(this.w * d); this.c.height = Math.round(this.h * d);
    }
    despertar() { this.calma = 0; if (!this.raf) this.raf = requestAnimationFrame(() => this.ciclo()); }
    ciclo() {
      this.raf = 0;
      if (!this.c.isConnected) { this.ro.disconnect(); return; }
      const mov = this.avanzar() + this.avanzar();
      this.pintar();
      this.calma = mov < 0.12 * this.d.length && !this.tomado ? this.calma + 1 : 0;
      if (this.calma < 40) this.raf = requestAnimationFrame(() => this.ciclo());
    }
    avanzar() {
      const D = this.d, n = D.length; let mov = 0;
      for (const o of D) {
        if (o === this.tomado) { o.vx = (this.px - o.x) * 0.35; o.vy = (this.py - o.y) * 0.35; } else { o.vy += 0.42; o.vx *= 0.995; o.vy *= 0.998; }
        o.x += o.vx; o.y += o.vy;
      }
      for (let k = 0; k < 5; k++) {
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const a = D[i], b = D[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r, q = dx * dx + dy * dy;
          if (q >= s * s || !q) continue;
          const l = Math.sqrt(q), nx = dx / l, ny = dy / l, m = (s - l) / 2, ma = a === this.tomado ? 0 : b === this.tomado ? 2 : 1, mb = 2 - ma;
          a.x -= nx * m * ma; a.y -= ny * m * ma; b.x += nx * m * mb; b.y += ny * m * mb;
          const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (v < 0) {
            const im = v * (v < -1.2 ? 0.62 : 0.5); a.vx += im * nx * ma; a.vy += im * ny * ma; b.vx -= im * nx * mb; b.vy -= im * ny * mb;
            const tg = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx; a.va += tg * 0.004; b.va += tg * 0.004;
          }
        }
        for (const o of D) {
          if (o.x < o.r) { o.x = o.r; if (o.vx < 0) o.vx *= -0.35; } else if (o.x > this.w - o.r) { o.x = this.w - o.r; if (o.vx > 0) o.vx *= -0.35; }
          if (o.y > this.h - o.r) { o.y = this.h - o.r; if (o.vy > 0) o.vy = o.vy > 1.4 ? -o.vy * 0.36 : 0; o.vx *= 0.985; o.va = o.va * 0.8 + o.vx / o.r * 0.2; }
        }
      }
      for (const o of D) { o.a += o.va; o.va *= 0.985; mov += Math.abs(o.vx) + Math.abs(o.vy) + Math.abs(o.va) * 10; }
      return mov;
    }
    pintar() {
      const x = this.x, t = this.tinta; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, this.w, this.h);
      x.textAlign = 'center'; x.textBaseline = 'alphabetic';
      for (const o of this.d) {
        x.save(); x.translate(o.x, o.y); x.rotate(o.a);
        x.beginPath(); x.arc(0, 0, o.r - (o.lleno ? 0 : 1.5), 0, 7);
        if (o.lleno) { x.fillStyle = o.color; x.fill(); } else { x.strokeStyle = t; x.globalAlpha = 0.42; x.lineWidth = 2; x.stroke(); }
        x.fillStyle = t; x.font = '900 ' + Math.round(o.r * 1.05) + 'px Anybody, sans-serif'; x.fillText(o.letra, 0, o.r * 0.36);
        x.restore();
      }
    }
    eventos() {
      const c = this.c, pos = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; let ini = null;
      c.style.touchAction = 'pan-y';
      c.addEventListener('pointerdown', e => {
        const [x, y] = pos(e), o = this.d.find(q => Math.hypot(q.x - x, q.y - y) < q.r);
        if (!o) return;
        ini = [x, y, performance.now()]; this.tomado = o; this.px = x; this.py = y; c.setPointerCapture(e.pointerId); this.despertar();
      });
      c.addEventListener('pointermove', e => { if (this.tomado) [this.px, this.py] = pos(e); });
      const fin = e => {
        const o = this.tomado; if (!o) return;
        const [x, y] = pos(e); this.tomado = null; this.despertar();
        if (e.type === 'pointerup' && Math.hypot(x - ini[0], y - ini[1]) < 8 && performance.now() - ini[2] < 400) { if (o.id && this.alTocar) this.alTocar(o); else { o.vy = -9; o.va = 0.2; } }
      };
      c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    }
  }
  g.Pila = Pila;
})(window);
