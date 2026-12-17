/* ============================================================
   PixelGod — Boucle de jeu
   requestAnimationFrame + accumulateur : la simulation tourne à
   un nombre fixe de pas par seconde (10 × vitesse), plafonné pour
   rester fluide à vitesse ×50.
   ============================================================ */
window.PG = window.PG || {};

PG.Boucle = {
  demarrer() {
    this.last = performance.now();
    this.acc = 0;
    this.pasParSeconde = 10;
    this.dernierRenduMinimap = 0;
    this.dernierRenduStats = 0;
    const etape = (t) => {
      const dt = Math.min(0.25, (t - this.last) / 1000);
      this.last = t;
      const vitesse = PG.parametres.vitesse;
      if (vitesse > 0 && PG.monde && PG.monde.carte) {
        this.acc += dt * this.pasParSeconde * vitesse;
        let n = Math.min(this.acc | 0, 50); /* plafond anti-freeze */
        this.acc -= n;
        while (n-- > 0) {
          PG.monde.pas();
          PG.traiterTNT(PG.monde);
        }
      }
      if (PG.Globe.actif) PG.Globe.dessiner();
      else PG.Rendu.dessiner();
      /* minimap et stats : rafraîchissement throttlé */
      if (t - this.dernierRenduMinimap > 500) { this.dernierRenduMinimap = t; PG.dessinerMinimap(); }
      if (t - this.dernierRenduStats > 1000) { this.dernierRenduStats = t; PG.mettreAJourStats(); }
      requestAnimationFrame(etape);
    };
    requestAnimationFrame(etape);
  }
};

/* TNT posée : compte à rebours puis explosion */
PG.traiterTNT = function (m) {
  if (!m.tnt || !m.tnt.length) return;
  for (let i = m.tnt.length - 1; i >= 0; i--) {
    const b = m.tnt[i];
    b.ttl--;
    if (b.ttl <= 0 || m.feu.has(m.carte.idx(b.x, b.y))) {
      m.tnt.splice(i, 1);
      PG.BOMBES.bombe.fonction(m, b.x, b.y, 4);
    }
  }
};
