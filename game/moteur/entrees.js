/* ============================================================
   PixelGod — Entrées : souris (peindre, inspecter, déplacer la vue
   au glisser), molette (zoom), raccourcis clavier.
   L'outil actif (PG.outilActif) est fourni par la barre d'outils.
   ============================================================ */
window.PG = window.PG || {};

PG.entrees = {
  init(canvas) {
    this.canvas = canvas;
    this.glisse = false; this.dernierX = 0; this.dernierY = 0;
    this.peint = false;

    canvas.addEventListener('mousedown', (e) => this.sourisBas(e));
    window.addEventListener('mouseup', (e) => this.sourisHaut(e));
    canvas.addEventListener('mousemove', (e) => this.sourisBouge(e));
    canvas.addEventListener('mouseleave', () => { if (PG.souris) PG.souris.dans = false; });
    canvas.addEventListener('wheel', (e) => this.molette(e), { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('keydown', (e) => this.clavier(e));
  },

  pos(e) {
    const r = this.canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (this.canvas.width / r.width);
    const sy = (e.clientY - r.top) * (this.canvas.height / r.height);
    return { sx, sy, monde: PG.camera.ecranVersMonde(sx, sy) };
  },

  sourisBas(e) {
    const p = this.pos(e);
    if (e.button === 1 || e.button === 2 || (e.button === 0 && e.shiftKey)) {
      this.glisse = true; this.dernierX = e.clientX; this.dernierY = e.clientY;
      return;
    }
    if (e.button !== 0) return;
    /* téléportation en cours : le clic déplace la créature sélectionnée */
    if (PG.teleportEnCours) {
      const c = PG.teleportEnCours;
      if (PG.monde.creatures.includes(c)) {
        c.x = p.monde.x; c.y = p.monde.y;
        PG.notifier(`${c.nom} a été téléporté.`);
      }
      PG.teleportEnCours = null;
      return;
    }
    if (!PG.outilActif || PG.modeInspecteur) { PG.inspecter(p.monde.x | 0, p.monde.y | 0); return; }
    this.peint = true;
    PG.clicCarte(p.monde.x | 0, p.monde.y | 0);
  },

  sourisHaut() { this.glisse = false; this.peint = false; },

  sourisBouge(e) {
    const p = this.pos(e);
    PG.souris = { x: p.monde.x, y: p.monde.y, dans: true };
    if (this.glisse) {
      PG.camera.x -= (e.clientX - this.dernierX) / PG.camera.zoom;
      PG.camera.y -= (e.clientY - this.dernierY) / PG.camera.zoom;
      this.dernierX = e.clientX; this.dernierY = e.clientY;
      PG.camera.clamp(PG.monde.carte);
      return;
    }
    if (this.peint && PG.outilActif) PG.clicCarte(p.monde.x | 0, p.monde.y | 0);
  },

  /* Clic/glisser de peinture : zone de désastre dessinée, sinon outil */
  clicCarte(x, y) {
    if (PG.zoneDesastre) { PG.appliquerZoneDesastre(x, y); return; }
    PG.appliquerOutil(x, y);
  },

  molette(e) {
    e.preventDefault();
    const p = this.pos(e);
    PG.camera.zoomer(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.sx, p.sy);
    PG.camera.clamp(PG.monde.carte);
  },

  clavier(e) {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    switch (e.key) {
      case ' ': e.preventDefault(); PG.basculerPause(); break;
      case 'i': PG.modeInspecteur = !PG.modeInspecteur; PG.majBoutons(); break;
      case '+': PG.parametres.vitesse = PG.vitesseSuivante(1); PG.majBoutons(); break;
      case '-': PG.parametres.vitesse = PG.vitesseSuivante(-1); PG.majBoutons(); break;
    }
  }
};
