/* ============================================================
   PixelGod — Sprites pixel générés en code
   Aucune image externe : chaque sprite est dessiné par des
   rectangles sur un canvas hors écran, mis en cache.
   Templates : humanoide, quadrupede, oiseau, poisson, blob, golem,
   dragon, serpent, insecte, fantome, crabe.
   ============================================================ */
window.PG = window.PG || {};

/* Dessine un pixel-art simple à partir d'une grille de chaînes.
   Chaque caractère = 1 pixel ; '.' = transparent.
   Palette : c = couleur principale, d = détail, e = œil, o = assombri */
PG.GRILLES = {
  humanoide: [
    '.oo.',
    '.ce.',
    'occc',
    'cccc',
    '.cc.',
    'o..o',
    'o..o'
  ],
  quadrupede: [
    '.......',
    'cc...cc',
    '.ccccc.',
    '.cdccc.',
    '.c...c.',
    '.o...o.'
  ],
  oiseau: [
    '..c..',
    '.cco',
    'ccccc',
    '.cdc.',
    '..d..',
    '..o..'
  ],
  poisson: [
    '...cc.',
    '.ccccc',
    'dcccce',
    '.ccccc',
    '...cc.'
  ],
  blob: [
    '..cc..',
    '.cccc.',
    'ccdccc',
    'cccccc',
    '.cccc.',
    '..oo..'
  ],
  golem: [
    '.cccc.',
    'cccccc',
    'cddcdc',
    'cccccc',
    'c....c',
    '.o..o.'
  ],
  dragon: [
    'c.....c..c',
    '.c...cccd',
    '.cccccccc',
    'cccccccccc',
    '.c.cc..c.',
    '..c...c..',
    '..o...o..'
  ],
  serpent: [
    '..cc',
    '..c.',
    '..cc',
    '...c',
    '..cc',
    '.dec'
  ],
  insecte: [
    'c.c.c',
    '.ccc.',
    'dcdcd',
    '.ccc.',
    'c.c.c'
  ],
  fantome: [
    '..cc..',
    '.cccc.',
    '.cece.',
    'cccccc',
    'cccccc',
    'c.cc.c'
  ],
  crabe: [
    'c.c.c.c',
    '.ccccc.',
    'cdddddc',
    'ccccccc',
    'c.c.c.c'
  ]
};

/* Cache : clé "espèce" → canvas hors écran (dessiné une seule fois) */
PG._cacheSprites = new Map();

PG.spriteEspece = function (especeId) {
  if (PG._cacheSprites.has(especeId)) return PG._cacheSprites.get(especeId);
  const esp = PG.especeParId(especeId);
  const grille = PG.GRILLES[esp?.template] || PG.GRILLES.humanoide;
  const px = 5; /* taille d'un pixel du sprite en px canvas */
  /* couleur assombrie pour les contours ('o') */
  const sombre = '#' + esp.couleur.slice(1).match(/../g)
    .map(h => PG.clamp(Math.round(parseInt(h, 16) * 0.55), 0, 255).toString(16).padStart(2, '0')).join('');
  const cv = document.createElement('canvas');
  cv.width = grille[0].length * px;
  cv.height = grille.length * px;
  const g = cv.getContext('2d');
  for (let y = 0; y < grille.length; y++) {
    for (let x = 0; x < grille[y].length; x++) {
      const ch = grille[y][x];
      if (ch === '.') continue;
      g.fillStyle = ch === 'c' ? esp.couleur : ch === 'd' ? esp.detail : ch === 'o' ? sombre : '#181820';
      g.fillRect(x * px, y * px, px, px);
    }
  }
  PG._cacheSprites.set(especeId, cv);
  return cv;
};

/* Dessine une créature sur le canvas principal.
   taille = pixels par tile ; un sprite couvre ~1 tile * esp.taille.
   La taille est toujours au moins `min` pixels pour rester lisible. */
PG.dessinerCreature = function (ctx, c, taille, min = 5) {
  const esp = PG.especeParId(c.esp);
  if (!esp) return;
  const sprite = PG.spriteEspece(c.esp);
  const t = Math.max(taille, min) * (esp.taille || 1);
  const w = t, h = t * (sprite.height / sprite.width);
  const x = c.x * taille - w / 2, y = c.y * taille - h / 2;
  /* ombre au sol */
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(c.x * taille, c.y * taille + h * 0.42, w * 0.32, Math.max(1, w * 0.12), 0, 0, Math.PI * 2);
  ctx.fill();
  /* aura dorée des héros */
  if (c.hero) {
    ctx.save();
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = Math.max(6, taille * 1.5);
    ctx.drawImage(sprite, x, y, w, h);
    ctx.restore();
    return;
  }
  ctx.drawImage(sprite, x, y, w, h);
  /* arme visible (petit pixel gris/brun à côté) */
  if (c.arme && c.arme !== 'armure' && taille >= 4) {
    ctx.fillStyle = c.arme === 'baton' ? '#8a5ad0' : (c.arme === 'arc' ? '#8a5a2a' : '#b8b8c0');
    ctx.fillRect(x + w - taille * 0.15, y + h * 0.15, Math.max(1, taille * 0.15), Math.max(1, taille * 0.45));
  }
  /* barre de vie si blessé */
  if (c.pv < c.pvMax && taille >= 6) {
    ctx.fillStyle = '#301010';
    ctx.fillRect(x, y - taille * 0.25, w, Math.max(1, taille * 0.1));
    ctx.fillStyle = '#40d040';
    ctx.fillRect(x, y - taille * 0.25, w * (c.pv / c.pvMax), Math.max(1, taille * 0.1));
  }
  /* marqueur de maladie */
  if (c.malade && taille >= 6) {
    ctx.fillStyle = '#a0e040';
    ctx.fillRect(x + w - taille * 0.2, y - taille * 0.2, taille * 0.2, taille * 0.2);
  }
};

/* Dessine un bâtiment de village */
PG.dessinerBatiment = function (ctx, type, x, y, taille) {
  const t = taille;
  if (type === 'mur') {
    ctx.fillStyle = '#9a9a92';
    ctx.fillRect(x, y, t, t * 0.6);
    ctx.fillStyle = '#78786f';
    ctx.fillRect(x, y + t * 0.6, t, t * 0.4);
    return;
  }
  /* cabane / maison : toit + corps, plus grand selon le niveau */
  const haut = type === 'maison' ? t * 1.4 : t * 1.0;
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x - t * 0.35, y + t - haut * 0.6, t * 0.8, haut * 0.6);
  ctx.fillStyle = '#a04a30';
  ctx.fillRect(x - t * 0.45, y + t - haut, t, haut * 0.42);
  if (type === 'maison') {
    ctx.fillStyle = '#e8d060';
    ctx.fillRect(x - t * 0.1, y + t - haut * 0.4, t * 0.22, t * 0.22);
  }
};

/* Dessine la bannière d'un village (mât + drapeau couleur royaume) */
PG.dessinerBanniere = function (ctx, x, y, taille, couleur, emoji) {
  const t = taille;
  ctx.fillStyle = '#50402a';
  ctx.fillRect(x - t * 0.4, y - t * 1.6, Math.max(1, t * 0.12), t * 1.8);
  ctx.fillStyle = couleur;
  ctx.fillRect(x - t * 0.28, y - t * 1.6, t * 0.55, t * 0.4);
  if (t >= 10) {
    ctx.font = `${Math.round(t * 0.5)}px sans-serif`;
    ctx.fillText(emoji, x + t * 0.1, y - t * 1.1);
  }
};
