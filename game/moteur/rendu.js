/* ============================================================
   PixelGod — Rendu Canvas 2D
   Technique : un canvas hors écran de 1 pixel par tuile est tenu
   à jour (uniquement les tiles "sales"), puis blitté avec un zoom
   sans lissage → rapide même en 2048×2048. Les entités sont
   dessinées par-dessus, avec culling par la vue.
   ============================================================ */
window.PG = window.PG || {};

PG.Rendu = {
  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.mondeCanvas = document.createElement('canvas');
    this.mondeCtx = this.mondeCanvas.getContext('2d');
    this.claimsCanvas = document.createElement('canvas');
    this.claimsCtx = this.claimsCanvas.getContext('2d');
    this.derniereCarte = null;
  },

  /* Prépare les canvas hors écran pour une carte donnée */
  preparer(carte) {
    if (this.derniereCarte === carte) return;
    this.derniereCarte = carte;
    this.mondeCanvas.width = carte.l; this.mondeCanvas.height = carte.h;
    this.claimsCanvas.width = carte.l; this.claimsCanvas.height = carte.h;
    /* dessine toutes les tiles une première fois */
    const img = this.mondeCtx.createImageData(carte.l, carte.h);
    for (let i = 0; i < carte.terrain.length; i++) {
      const [r, g, b] = PG.rgbDeTile(carte.terrain[i], i % carte.l, (i / carte.l) | 0);
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
    this.mondeCtx.putImageData(img, 0, 0);
    carte.sales.clear();
  },

  /* Met à jour uniquement les tiles sales */
  flushSales(carte) {
    if (!carte.sales.size) return;
    /* on repeint tile par tile (fillRect 1px, suffisant) */
    for (const i of carte.sales) {
      const x = i % carte.l, y = (i / carte.l) | 0;
      this.mondeCtx.fillStyle = PG.couleurCSS(carte.terrain[i], x, y);
      this.mondeCtx.fillRect(x, y, 1, 1);
    }
    carte.sales.clear();
    /* recharge l'overlay des frontières si nécessaire */
    this._claimsSale = true;
  },

  /* Redessine l'overlay des frontières de royaumes */
  flushClaims(carte) {
    if (!this._claimsSale) return;
    this._claimsSale = false;
    this.claimsCtx.clearRect(0, 0, carte.l, carte.h);
    if (!PG.parametres.frontieres) return;
    const couleurs = {};
    for (const r of PG.monde.royaumes) couleurs[r.id + 1] = r.couleur;
    for (let y = 0; y < carte.h; y++) {
      for (let x = 0; x < carte.l; x++) {
        const c = carte.claims[y * carte.l + x];
        if (!c) continue;
        this.claimsCtx.fillStyle = couleurs[c] || '#888888';
        this.claimsCtx.fillRect(x, y, 1, 1);
      }
    }
  },

  /* Rendu complet d'une frame */
  dessiner() {
    const m = PG.monde, cam = PG.camera, carte = m.carte;
    if (!carte) return;
    this.preparer(carte);
    this.flushSales(carte);
    this.flushClaims(carte);
    const ctx = this.ctx;
    const W = this.canvas.width, H = this.canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, W, H);

    /* portion du monde visible */
    const vx = cam.x - W / (2 * cam.zoom), vy = cam.y - H / (2 * cam.zoom);
    const vw = W / cam.zoom, vh = H / cam.zoom;
    const sx = Math.max(0, Math.floor(vx)), sy = Math.max(0, Math.floor(vy));
    const sw = Math.min(carte.l - sx, Math.ceil(vw) + 1), sh = Math.min(carte.h - sy, Math.ceil(vh) + 1);
    if (sw > 0 && sh > 0) {
      ctx.drawImage(this.mondeCanvas, sx, sy, sw, sh,
        (sx - vx) * cam.zoom, (sy - vy) * cam.zoom, sw * cam.zoom, sh * cam.zoom);
      /* frontières (translucides) */
      ctx.globalAlpha = 0.28;
      ctx.drawImage(this.claimsCanvas, sx, sy, sw, sh,
        (sx - vx) * cam.zoom, (sy - vy) * cam.zoom, sw * cam.zoom, sh * cam.zoom);
      ctx.globalAlpha = 1;
    }

    const t = cam.zoom;

    /* incendies */
    ctx.fillStyle = '#ff9030';
    for (const i of m.feu.keys()) {
      const x = i % carte.l, y = (i / carte.l) | 0;
      if (x >= sx && x < sx + sw && y >= sy && y < sy + sh)
        ctx.fillRect((x - vx) * t, (y - vy) * t, t, t);
    }

    /* bâtiments et bannières des villages (si assez zoomé) */
    if (t >= 2) {
      for (const v of m.villages) {
        const r = m.royaume(v.royaume);
        if (v.x + v.rayon < vx || v.x - v.rayon > vx + vw || v.y + v.rayon < vy || v.y - v.rayon > vy + vh) continue;
        for (const b of v.batiments) PG.dessinerBatiment(ctx, b.type, (b.x - vx) * t, (b.y - vy) * t, t);
        if (t >= 4) PG.dessinerBanniere(ctx, (v.x - vx) * t + t * 0.4, (v.y - vy) * t, t, r ? r.couleur : '#fff', r ? r.banniere : '🏳️');
        if (t >= 8 && v.hp < 100) {
          ctx.fillStyle = '#301010';
          ctx.fillRect((v.x - vx) * t - t, (v.y - vy) * t - t * 2.2, t * 2, Math.max(2, t * 0.2));
          ctx.fillStyle = '#d04040';
          ctx.fillRect((v.x - vx) * t - t, (v.y - vy) * t - t * 2.2, t * 2 * (v.hp / 100), Math.max(2, t * 0.2));
        }
      }
    }

    /* créatures visibles */
    if (t >= 2 && PG.parametres.spritesDetailles) {
      const marge = 2;
      for (const c of m.creatures) {
        if (c.x < vx - marge || c.x > vx + vw + marge || c.y < vy - marge || c.y > vy + vh + marge) continue;
        PG.dessinerCreature(ctx, c, t);
      }
    } else if (t >= 1) {
      /* dézoomé : points de couleur */
      for (const c of m.creatures) {
        if (c.x < vx || c.x > vx + vw || c.y < vy || c.y > vy + vh) continue;
        ctx.fillStyle = c.hero ? '#ffd700' : (PG.especeParId(c.esp)?.couleur || '#ffffff');
        ctx.fillRect((c.x - vx) * t, (c.y - vy) * t, Math.max(1, t), Math.max(1, t));
      }
    }

    /* grille de tiles (option) */
    if (PG.parametres.grille && t >= 6) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = sx; x <= sx + sw; x++) { ctx.moveTo((x - vx) * t, 0); ctx.lineTo((x - vx) * t, H); }
      for (let y = sy; y <= sy + sh; y++) { ctx.moveTo(0, (y - vy) * t); ctx.lineTo(W, (y - vy) * t); }
      ctx.stroke();
    }

    /* sélection : créature suivie par l'inspecteur */
    if (PG.selection && PG.selection.type === 'creature') {
      const c = PG.selection.ref;
      if (c && m.creatures.includes(c)) {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.strokeRect((c.x - vx) * t - t * 0.6, (c.y - vy) * t - t * 0.6, t * 1.2, t * 1.2);
      }
    }

    /* curseur de pinceau */
    if (PG.outilActif && PG.souris && PG.souris.dans) {
      const r = (PG.taillePinceau / 2) * t;
      const mx = (PG.souris.x - vx) * t, my = (PG.souris.y - vy) * t;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mx - r, my - r, r * 2, r * 2);
    }
  }
};

/* Couleur d'une tile en chaîne CSS (avec variation par position) */
PG.couleurCSS = (idx, x, y) => {
  const t = PG.TERRAINS[idx];
  const v = ((x * 73856093) ^ (y * 19349663)) & 0xffff;
  const d = ((v & 15) - 8) * 2.2;
  const hex = (v & 16) ? t.c1 : t.c2;
  const r = PG.clamp(parseInt(hex.slice(1, 3), 16) + d, 0, 255) | 0;
  const g = PG.clamp(parseInt(hex.slice(3, 5), 16) + d, 0, 255) | 0;
  const b = PG.clamp(parseInt(hex.slice(5, 7), 16) + d, 0, 255) | 0;
  return `rgb(${r},${g},${b})`;
};
PG.rgbDeTile = (idx, x, y) => {
  const t = PG.TERRAINS[idx];
  const v = ((x * 73856093) ^ (y * 19349663)) & 0xffff;
  const d = ((v & 15) - 8) * 2.2;
  const hex = (v & 16) ? t.c1 : t.c2;
  return [PG.clamp(parseInt(hex.slice(1, 3), 16) + d, 0, 255) | 0,
    PG.clamp(parseInt(hex.slice(3, 5), 16) + d, 0, 255) | 0,
    PG.clamp(parseInt(hex.slice(5, 7), 16) + d, 0, 255) | 0];
};
