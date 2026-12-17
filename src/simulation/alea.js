/* ============================================================
   PixelGod — Aléatoire déterministe et bruit procédural
   RNG mulberry32 (reproductible via la graine) + bruit de valeur
   interpolé (fBm) pour la génération de terrain.
   ============================================================ */
window.PG = window.PG || {};

/* Transforme une chaîne en graine numérique (hash FNV-1a) */
PG.hashGraine = function (s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/* Générateur pseudo-aléatoire reproductible */
PG.Alea = class {
  constructor(graine) {
    let s = typeof graine === 'number' ? (graine >>> 0) : PG.hashGraine(String(graine));
    this.s = s || 1;
  }
  next() { /* renvoie un flottant [0,1) */
    let t = this.s += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); } /* entier inclusif */
  choix(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
};

/* RNG global du monde (non déterministe entre parties, déterministe dans un tick) */
PG.rng = new PG.Alea(Date.now() & 0xffffffff);

/* Bruit de valeur 2D à grille enveloppée (déterministe par graine) */
PG.creerBruit = function (graine, tailleGrille = 64) {
  const rng = new PG.Alea(graine);
  const g = new Float32Array(tailleGrille * tailleGrille);
  for (let i = 0; i < g.length; i++) g[i] = rng.next();
  const lissage = (t) => t * t * (3 - 2 * t); /* smoothstep */
  return function bruit(x, y) {
    const xf = ((x % tailleGrille) + tailleGrille) % tailleGrille;
    const yf = ((y % tailleGrille) + tailleGrille) % tailleGrille;
    const x0 = Math.floor(xf), y0 = Math.floor(yf);
    const x1 = (x0 + 1) % tailleGrille, y1 = (y0 + 1) % tailleGrille;
    const fx = lissage(xf - x0), fy = lissage(yf - y0);
    const a = g[y0 * tailleGrille + x0], b = g[y0 * tailleGrille + x1];
    const c = g[y1 * tailleGrille + x0], d = g[y1 * tailleGrille + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
};

/* fBm : superposition d'octaves de bruit */
PG.creerFbm = function (graine, octaves = 4, tailleGrille = 64) {
  const bruits = [];
  for (let o = 0; o < octaves; o++) bruits.push(PG.creerBruit(graine + o * 1013, tailleGrille << o));
  return function (x, y) {
    let v = 0, amp = 1, total = 0;
    for (let o = 0; o < octaves; o++) {
      v += bruits[o](x, y) * amp;
      total += amp;
      amp *= 0.5;
    }
    return v / total;
  };
};

/* Interpolation linéaire et serrage */
PG.lerp = (a, b, t) => a + (b - a) * t;
PG.clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
