/* ============================================================
   PixelGod — Désastres et destructions
   Chaque désastre est une fonction (monde, x, y, rayon) jouable
   depuis la barre d'outils ou les événements divins.
   ============================================================ */
window.PG = window.PG || {};

PG.DESASTRES = {
  foudre: { nom:'Foudre', fonction(m, x, y) {
    PG.allumerFeu(m, x, y);
    for (const c of m.creatures.slice())
      if ((c.x|0) === x && (c.y|0) === y && !PG.estImmune(c, 'feu'))
        PG.blesser(m, c, 120, 'foudre');
  }},
  meteorite: { nom:'Météorite', fonction(m, x, y, r = 6) {
    const carte = m.carte;
    carte.peindreDisque(x, y, r, PG.T.lave);
    carte.peindreDisque(x, y, r + 2, PG.T.volcan);
    PG.incendie(m, x, y, r + 4);
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < (r + 3) ** 2 && !PG.estImmune(c, 'feu'))
        PG.blesser(m, c, 999, 'meteorite');
    m.stats.catastrophes++;
  }},
  tremblement: { nom:'Tremblement de terre', fonction(m, x, y, r = 12) {
    const carte = m.carte;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r || !carte.dans(x + dx, y + dy)) continue;
      if (PG.rng.chance(0.12)) {
        const i = carte.idx(x + dx, y + dy);
        /* fissures : la terre s'ouvre sur de l'eau ou devient colline */
        if (carte.altitude[i] > 180) carte.peindre(x + dx, y + dy, PG.T.colline);
        else carte.peindre(x + dx, y + dy, carte.altitude[i] > 100 ? PG.T.marais : PG.T.eau);
      }
    }
    /* les bâtiments tombent en ruine */
    for (const v of monde_villagesSegure(m)) {
      if ((v.x - x) ** 2 + (v.y - y) ** 2 < r * r) {
        v.hp -= 60;
        if (v.hp <= 0) PG.detruireVillage(m, v);
      }
    }
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < r * r && PG.rng.chance(0.4))
        PG.blesser(m, c, 60, 'seisme');
  }},
  eruption: { nom:'Éruption volcanique', fonction(m, x, y, r = 4) {
    m.carte.peindreDisque(x, y, r, PG.T.volcan);
    m.carte.peindreDisque(x, y, Math.max(1, r - 2), PG.T.lave);
    /* coulées : quelques branches de lave */
    for (let b = 0; b < 5; b++) {
      let cx = x, cy = y, ang = PG.rng.next() * Math.PI * 2;
      for (let p = 0; p < r * 4; p++) {
        cx += Math.cos(ang) + PG.rng.range(-0.4, 0.4);
        cy += Math.sin(ang) + PG.rng.range(-0.4, 0.4);
        m.carte.peindre(cx | 0, cy | 0, PG.T.lave);
      }
    }
    PG.incendie(m, x, y, r * 3);
    m.stats.catastrophes++;
  }},
  tsunami: { nom:'Tsunami', fonction(m, x, y, r = 14) {
    const carte = m.carte;
    /* l'eau envahit la côte puis se retire partiellement */
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > r || !carte.dans(x + dx, y + dy)) continue;
      const i = carte.idx(x + dx, y + dy);
      const t = carte.terrain[i];
      if (d < r * 0.5 && !PG.TERRAINS[t].eau && carte.altitude[i] < 160)
        carte.peindre(x + dx, y + dy, PG.T.eau);
      else if (PG.rng.chance(0.25) && carte.altitude[i] < 140)
        carte.peindre(x + dx, y + dy, PG.T.marais);
    }
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < r * r && !PG.especeParId(c.esp).habitats.includes('ocean'))
        PG.blesser(m, c, 200, 'noyade');
    m.stats.catastrophes++;
  }},
  tempete_feu: { nom:'Tempête de feu', fonction(m, x, y, r = 10) {
    PG.incendie(m, x, y, r);
    m.stats.catastrophes++;
  }},
  pluie_acide: { nom:'Pluie acide', fonction(m, x, y, r = 12) {
    const carte = m.carte;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
      if (dx * dx + dy * dy <= r * r && carte.dans(x + dx, y + dy) && PG.rng.chance(0.25))
        carte.peindre(x + dx, y + dy, PG.T.toxique);
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < r * r && !PG.estImmune(c, 'poison'))
        PG.blesser(m, c, 40, 'poison');
  }},
  peste: { nom:'Maladie / peste', fonction(m, x, y, r = 8) {
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < r * r && !PG.estImmune(c, 'maladie')) c.malade = true;
  }},
  canicule: { nom:'Canicule', fonction(m) {
    m.tempModif = 0.6; m.tempReste = m.ticksParAn * 3; /* 3 ans de chaleur */
    PG.incendie(m, (PG.rng.next() * m.carte.l) | 0, (PG.rng.next() * m.carte.h) | 0, 8);
  }},
  ere_glaciaire: { nom:'Ère glaciaire', fonction(m) {
    m.tempModif = -0.7; m.tempReste = m.ticksParAn * 10; /* 10 ans de froid */
    m.changerEre('Âge Glaciaire');
    m.stats.catastrophes++;
  }},
  deluge: { nom:'Déluge', fonction(m, x, y, r = 16) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r || !m.carte.dans(x + dx, y + dy)) continue;
      const i = m.carte.idx(x + dx, y + dy);
      if (!PG.TERRAINS[m.carte.terrain[i]].eau && m.carte.altitude[i] < 170)
        m.carte.peindre(x + dx, y + dy, PG.T.eau);
    }
    m.stats.catastrophes++;
  }}
};

/* ---------- Destructions ---------- */
PG.BOMBES = {
  bombe: { nom:'Bombe', fonction(m, x, y, r = 5) {
    PG.incendie(m, x, y, r);
    m.carte.peindreDisque(x, y, Math.max(1, r - 2), PG.T.sable);
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < (r + 1) ** 2) PG.blesser(m, c, 999, 'explosion');
    for (const v of monde_villagesSegure(m))
      if ((v.x - x) ** 2 + (v.y - y) ** 2 < (r + 2) ** 2) { v.hp -= 100; if (v.hp <= 0) PG.detruireVillage(m, v); }
  }},
  bombe_plasma: { nom:'Bombe au plasma', fonction(m, x, y, r = 5) {
    /* brûle les créatures sans détruire les tiles */
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < (r + 1) ** 2 && !PG.estImmune(c, 'feu'))
        PG.blesser(m, c, 999, 'plasma');
    PG.incendie(m, x, y, r);
  }},
  bombe_annihilation: { nom:"Bombe d'annihilation", fonction(m, x, y, r = 6) {
    /* efface sol et eau : il ne reste rien */
    m.carte.peindreDisque(x, y, r, PG.T.ocean);
    for (const c of m.creatures.slice())
      if ((c.x - x) ** 2 + (c.y - y) ** 2 < (r + 1) ** 2) PG.blesser(m, c, 9999, 'annihilation');
    for (const v of monde_villagesSegure(m).slice())
      if ((v.x - x) ** 2 + (v.y - y) ** 2 < (r + 2) ** 2) PG.detruireVillage(m, v);
  }},
  tnt: { nom:'TNT (explose au feu)', fonction(m, x, y) {
    PG.allumerFeu(m, x, y);
    /* la TNT posée explose après quelques pas si du feu l'atteint */
    m.tnt = m.tnt || [];
    m.tnt.push({ x, y, ttl: 30 });
    if (m.feu.has(m.carte.idx(x, y)) || PG.rng.chance(0.5)) PG.BOMBES.bombe.fonction(m, x, y, 4);
  }},
  tnt_marine: { nom:'TNT marine', fonction(m, x, y, r = 5) {
    const i = m.carte.idx(PG.clamp(x,0,m.carte.l-1), PG.clamp(y,0,m.carte.h-1));
    if (PG.TERRAINS[m.carte.terrain[i]].eau) {
      for (const c of m.creatures.slice())
        if ((c.x - x) ** 2 + (c.y - y) ** 2 < (r + 1) ** 2) PG.blesser(m, c, 999, 'explosion');
      /* onde de choc : retire l'eau sur un petit disque */
      m.carte.peindreDisque(x, y, Math.max(1, r - 3), PG.T.sable);
    } else {
      PG.BOMBES.bombe.fonction(m, x, y, 2); /* sèche : petite explosion */
    }
  }}
};

/* Liste sûre des villages (copie, car les désastres peuvent en détruire) */
function monde_villagesSegure(m) { return m.villages.slice(); }
