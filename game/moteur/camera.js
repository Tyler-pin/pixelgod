/* ============================================================
   PixelGod — Caméra : position (x, y en tuiles du centre), zoom
   (pixels par tuile), conversions écran ↔ monde, clamp aux bords.
   ============================================================ */
window.PG = window.PG || {};

PG.Camera = class {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0; this.y = 0;
    this.zoom = 4;           /* pixels par tuile */
    this.zoomMin = 0.5; this.zoomMax = 40;
  }
  /* Centre la caméra sur le monde */
  centrer(carte) {
    this.x = carte.l / 2; this.y = carte.h / 2;
    const ajuste = Math.min(this.canvas.width, this.canvas.height) / Math.max(carte.l, carte.h);
    this.zoomMin = Math.min(0.5, ajuste);
    this.zoom = Math.max(this.zoomMin, ajuste);
  }
  clamp(carte) {
    const mx = this.canvas.width / (2 * this.zoom), my = this.canvas.height / (2 * this.zoom);
    this.x = PG.clamp(this.x, Math.min(mx, carte.l / 2), Math.max(carte.l - mx, carte.l / 2));
    this.y = PG.clamp(this.y, Math.min(my, carte.h / 2), Math.max(carte.h - my, carte.h / 2));
  }
  /* Coordonnées écran (px canvas) → tuiles du monde */
  ecranVersMonde(sx, sy) {
    return {
      x: this.x + (sx - this.canvas.width / 2) / this.zoom,
      y: this.y + (sy - this.canvas.height / 2) / this.zoom
    };
  }
  zoomer(facteur, sx, sy) {
    const avant = this.ecranVersMonde(sx, sy);
    this.zoom = PG.clamp(this.zoom * facteur, this.zoomMin, this.zoomMax);
    const apres = this.ecranVersMonde(sx, sy);
    this.x += avant.x - apres.x;
    this.y += avant.y - apres.y;
  }
};
