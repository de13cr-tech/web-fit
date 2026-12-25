/* Letras que cargan el peso. Cada línea ocupa todo el ancho: si gana altura se angosta, si la pierde se ensancha.
   El eje de grosor sube con las sesiones hechas, así que el letrero también gana masa. */
(function (g) {
  'use strict';
  const CORTES = [50, 62, 75, 100, 125, 150], ALTO = 0.675;   // altura de mayúscula de Anybody, en em

  class Letrero {
    constructor(caja, lineas, { peso = 800, hueco = 7 } = {}) {
      this.caja = caja; this.peso = peso; this.hueco = hueco;
      caja.textContent = '';
      this.l = lineas.map(t => { const s = document.createElement('span'); s.textContent = t; caja.append(s); return { s, t, tilde: /[ÁÉÍÓÚÑ]/.test(t) ? 0.15 : 0 }; });
    }
    /* Ancho de cada línea, en em, para varios valores del eje de anchura. */
    medir() {
      const regla = document.createElement('span');
      regla.className = 'regla'; this.caja.append(regla);
      this.W = this.caja.clientWidth; this.H = this.caja.clientHeight;
      this.l.forEach(l => {
        regla.textContent = l.t;
        l.em = CORTES.map(c => { regla.style.fontVariationSettings = '"wdth" ' + c + ',"wght" ' + this.peso; return regla.getBoundingClientRect().width / 100; });
        l.min = this.W / l.em[CORTES.length - 1] * ALTO; l.max = this.W / l.em[0] * ALTO;
      });
      regla.remove();
      return this;
    }
    /* reparto: cuánto pesa cada línea. Se ajusta para llenar la altura sin salirse de lo que la letra permite. */
    pintar(reparto) {
      const L = this.l, n = L.length;
      if (!this.W) return;
      let libre = this.H - this.hueco * (n - 1), h = L.map(() => 0), fijas = new Set();
      const tilde = k => 1 + L[k].tilde / ALTO;
      for (let v = 0; v < n + 1; v++) {
        const total = L.reduce((t, _, k) => fijas.has(k) ? t : t + reparto[k] * tilde(k), 0);
        let cambio = false;
        L.forEach((l, k) => {
          if (fijas.has(k)) return;
          h[k] = libre * reparto[k] / total;
          const c = Math.max(l.min, Math.min(l.max, h[k]));
          if (c !== h[k]) { h[k] = c; fijas.add(k); libre -= c * tilde(k); cambio = true; }
        });
        if (!cambio) break;
      }
      L.forEach((l, k) => {
        const em = h[k] / ALTO, obj = this.W / em; let c = 0;
        while (c < CORTES.length - 2 && l.em[c + 1] < obj) c++;
        const w = CORTES[c] + (CORTES[c + 1] - CORTES[c]) * Math.max(0, Math.min(1, (obj - l.em[c]) / (l.em[c + 1] - l.em[c])));
        l.s.style.cssText = 'font-size:' + em.toFixed(2) + 'px;height:' + h[k].toFixed(2) + 'px;line-height:' + h[k].toFixed(2) + 'px;margin-top:' + ((k ? this.hueco : 0) + l.tilde * em).toFixed(2) +
          'px;font-variation-settings:"wdth" ' + w.toFixed(1) + ',"wght" ' + this.peso;
      });
    }
    /* s: 0 arriba, 1 abajo. El peso pasa de la primera línea a la última. */
    cargar(s) {
      const n = this.l.length;
      this.pintar(this.l.map((_, k) => { const p = n === 1 ? 0.5 : k / (n - 1); return 1 + 0.75 * (p * s + (1 - p) * (1 - s)) - 0.25 * (n > 2 && k > 0 && k < n - 1 ? 1 : 0); }));
    }
  }
  g.Letrero = Letrero;
})(window);
