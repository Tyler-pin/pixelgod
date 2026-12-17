/* ============================================================
   PixelGod — Entrées : souris (peindre, inspecter, déplacer la vue
   ou tourner le globe), molette (zoom), raccourcis clavier.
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
    /* déplacement de la vue / rotation du globe */
    if (e.button === 1 || e.button === 2 || (e.button === 0 && e.shiftKey)) {
      this.glisse = true; this.dernierX = e.clientX; this.dernierY = e.clientY;
      return;
    }
    if (e.button !== 0) return;
    /* téléportation en cours : le clic déplace la créature sélectionnée */
    if (PG.teleportEnCours) {
      const tuile = PG.Globe.actif ? PG.Globe.ecranVersTuile(p.sx, p.sy) : { x: p.monde.x, y: p.monde.y };
      const c = PG.teleportEnCours;
      if (tuile && PG.monde.creatures.includes(c)) {
        c.x = tuile.x; c.y = tuile.y;
        PG.notifier(`${c.nom} a été téléporté.`);
      }
      PG.teleportEnCours = null;
      return;
    }
    if (!PG.outilActif || PG.modeInspecteur) {
      const tuile = PG.Globe.actif ? PG.Globe.ecranVersTuile(p.sx, p.sy) : { x: p.monde.x | 0, y: p.monde.y | 0 };
      if (tuile) PG.inspecter(tuile.x, tuile.y);
      return;
    }
    this.peint = true;
    this.clicCarteEcran(p);
  },

  sourisHaut() { this.glisse = false; this.peint = false; },

  sourisBouge(e) {
    const p = this.pos(e);
    PG.souris = { x: p.monde.x, y: p.monde.y, dans: true };
    if (this.glisse) {
      if (PG.Globe.actif) {
        /* tourne le globe (sens naturel) */
        PG.Globe.yaw -= (e.clientX - this.dernierX) / 300;
        PG.Globe.pitch = PG.clamp(PG.Globe.pitch + (e.clientY - this.dernierY) / 300, -1.35, 1.35);
      } else {
        PG.camera.x -= (e.clientX - this.dernierX) / PG.camera.zoom;
        PG.camera.y -= (e.clientY - this.dernierY) / PG.camera.zoom;
        PG.camera.clamp(PG.monde.carte);
      }
      this.dernierX = e.clientX; this.dernierY = e.clientY;
      return;
    }
    if (this.peint && PG.outilActif) this.clicCarteEcran(p);
  },

  /* Clic/glisser de peinture : zone de désastre dessinée, outil en
     mode Plan ou en mode Globe (raycast vers la sphère) */
  clicCarteEcran(p) {
    if (PG.Globe.actif) {
      const tuile = PG.Globe.ecranVersTuile(p.sx, p.sy);
      if (tuile) this.clicCarte(tuile.x, tuile.y);
      return;
    }
    this.clicCarte(p.monde.x | 0, p.monde.y | 0);
  },

  clicCarte(x, y) {
    if (PG.zoneDesastre) { PG.appliquerZoneDesastre(x, y); return; }
    PG.appliquerOutil(x, y);
  },

  molette(e) {
    e.preventDefault();
    if (PG.Globe.actif) {
      PG.Globe.zoom = PG.clamp(PG.Globe.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12),
        PG.Globe.zoomMin, PG.Globe.zoomMax);
      return;
    }
    const p = this.pos(e);
    PG.camera.zoomer(e.deltaY < 0 ? 1.15 : 1 / 1.15, p.sx, p.sy);
    PG.camera.clamp(PG.monde.carte);
  },

  clavier(e) {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    /* globe : flèches = rotation */
    if (PG.Globe.actif && e.key.startsWith('Arrow')) {
      if (e.key === 'ArrowLeft') PG.Globe.yaw -= 0.15;
      if (e.key === 'ArrowRight') PG.Globe.yaw += 0.15;
      if (e.key === 'ArrowUp') PG.Globe.pitch = PG.clamp(PG.Globe.pitch - 0.12, -1.35, 1.35);
      if (e.key === 'ArrowDown') PG.Globe.pitch = PG.clamp(PG.Globe.pitch + 0.12, -1.35, 1.35);
      e.preventDefault();
      return;
    }
    switch (e.key) {
      case ' ': e.preventDefault(); PG.basculerPause(); break;
      case 'g': case 'G': PG.Globe.basculer(); break;
      case 'i': case 'I': PG.modeInspecteur = !PG.modeInspecteur; PG.majBoutons(); break;
      case '+': case '=': PG.parametres.vitesse = PG.vitesseSuivante(1); PG.majBoutons(); break;
      case '-': PG.parametres.vitesse = PG.vitesseSuivante(-1); PG.majBoutons(); break;
    }
  }
};
