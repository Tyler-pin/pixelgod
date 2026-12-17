/* ============================================================
   PixelGod — Royaumes et villages
   Villages : cabane → maison → ville → cité avec murs, économie
   (nourriture, bois, pierre, or), fabrication d'armes.
   Royaumes : frontières colorées, bannière, capitale, langue,
   religion, culture, diplomatie (guerres, paix, alliances).
   ============================================================ */
window.PG = window.PG || {};

PG.COULEURS_ROYAUME = ['#d03a3a','#3a6ad0','#d0a53a','#3ad07a','#a03ad0','#d03a9a',
  '#3ac0d0','#d06a3a','#7a3ad0','#5ad03a','#d03a5a','#3a3ad0','#8ad03a','#d0d03a'];

/* Crée un royaume vide */
PG.creerRoyaume = function (monde, especeId, opts = {}) {
  const r = {
    id: monde.nouvelleId(),
    nom: opts.nom ?? PG.nomRoyaume(especeId),
    espece: especeId,
    couleur: opts.couleur ?? PG.COULEURS_ROYAUME[(monde.royaumes.length) % PG.COULEURS_ROYAUME.length],
    banniere: opts.banniere ?? PG.rng.choix(PG.BANNIERES),
    culture: PG.nomCulture(especeId), religion: PG.nomReligion(especeId), langue: PG.nomLangue(especeId),
    capitale: -1, roi: -1,
    ressources: { nourriture: 50, bois: 30, pierre: 10, or: 5 },
    guerres: [], alliances: [], relations: {}, /* relations: id → -100..100 */
    cupide: PG.rng.chance(0.3) /* les rois cupides annexent leurs voisins */
  };
  monde.royaumes.push(r);
  return r;
};

/* Fondation d'un village par une créature civilisée */
PG.fonderVillage = function (monde, fondateur) {
  const carte = monde.carte;
  const x = fondateur.x | 0, y = fondateur.y | 0;
  if (!carte.dans(x, y)) return null;
  const t = carte.terrain[carte.idx(x, y)];
  if (!PG.TERRAINS[t].marchable || PG.TERRAINS[t].danger > 0.5) return null;
  /* trop près d'un village existant ? */
  for (const v of monde.villages)
    if ((v.x - x) ** 2 + (v.y - y) ** 2 < 100) return null;

  let royaume = fondateur.royaume >= 0 ? monde.royaume(fondateur.royaume) : null;
  if (!royaume) {
    royaume = PG.creerRoyaume(monde, fondateur.esp);
    fondateur.royaume = royaume.id;
  }
  const v = {
    id: monde.nouvelleId(), royaume: royaume.id,
    x, y, nom: PG.nomVillage(fondateur.esp),
    niveau: 1, /* 1 cabane, 2 maison, 3 ville, 4 cité */
    batiments: [{ x, y, type: 'cabane' }],
    rayon: 5, hp: 100,
    ressources: { nourriture: 40, bois: 20, pierre: 5, or: 0 },
    stockArmes: 0
  };
  monde.villages.push(v);
  if (royaume.capitale === -1) royaume.capitale = v.id;
  PG.reclamerZone(monde, v);
  PG.elireRoi(monde, royaume);
  return v;
};

/* Pose un village (pouvoir divin) — l'espèce est imposée */
PG.poserVillageDivin = function (monde, especeId, x, y, opts = {}) {
  const carte = monde.carte;
  if (!carte.dans(x, y)) return null;
  const esp = PG.especeParId(especeId);
  /* fondateurs adultes (un quart à la moitié de leur vie) */
  const ageFondateur = esp ? esp.vie * PG.rng.range(0.25, 0.5) : 20;
  const c = PG.creerCreature(monde, especeId, x, y, { arme: opts.arme || null, age: ageFondateur });
  if (!c) return null;
  /* stats moyennes personnalisées */
  if (opts.stats) {
    c.pv = c.pvMax = opts.stats.pv ?? c.pv;
    c.atk = opts.stats.atk ?? c.atk; c.def = opts.stats.def ?? c.def;
    c.vit = opts.stats.vit ?? c.vit; c.fert = opts.stats.fert ?? c.fert;
  }
  const royaume = opts.royaume ?? PG.creerRoyaume(monde, especeId, {
    nom: opts.nomRoyaume, couleur: opts.couleur, banniere: opts.banniere
  });
  c.royaume = royaume.id;
  const v = PG.fonderVillage(monde, c);
  if (v && opts.nomVillage) v.nom = opts.nomVillage;
  /* population initiale supplémentaire */
  const n = opts.population ?? 5;
  for (let i = 0; i < n; i++) {
    const hab = PG.creerCreature(monde, especeId,
      PG.clamp(x + PG.rng.int(-3, 3), 0, carte.l - 1),
      PG.clamp(y + PG.rng.int(-3, 3), 0, carte.h - 1),
      { arme: opts.arme || null, age: ageFondateur * PG.rng.range(0.6, 1) });
    if (hab) { hab.royaume = royaume.id; if (v) hab.village = v.id; }
  }
  return { royaume, village: v };
};

/* Réclamation de territoire autour d'un village */
PG.reclamerZone = function (monde, v) {
  const carte = monde.carte;
  const r = v.rayon;
  for (let y = v.y - r; y <= v.y + r; y++)
    for (let x = v.x - r; x <= v.x + r; x++)
      if (carte.dans(x, y) && (x - v.x) ** 2 + (y - v.y) ** 2 <= r * r) {
        const actuel = carte.claim(x, y);
        if (actuel === -1) carte.setClaim(x, y, v.royaume);
      }
};

/* Élit un roi (le citoyen le plus fort) */
PG.elireRoi = function (monde, royaume) {
  let meilleur = null;
  for (const c of monde.creatures)
    if (c.royaume === royaume.id && (!meilleur || c.niveau * 100 + c.pv > meilleur.niveau * 100 + meilleur.pv))
      meilleur = c;
  royaume.roi = meilleur ? meilleur.id : -1;
  if (meilleur) meilleur.traits = [...new Set([...meilleur.traits, 'belliqueux'])];
};

/* Pas de simulation d'un village */
PG.pasVillage = function (monde, v) {
  const P = PG.parametres;
  const carte = monde.carte;
  const habitants = monde.creatures.filter(c => c.village === v.id);
  const pop = habitants.length;
  if (pop === 0) { /* abandonné : le village disparaît */
    PG.detruireVillage(monde, v, false); return;
  }
  /* récoltes selon la fertilité des tiles revendiquées */
  let fert = 0, nb = 0;
  for (let y = v.y - v.rayon; y <= v.y + v.rayon; y += 2)
    for (let x = v.x - v.rayon; x <= v.x + v.rayon; x += 2)
      if (carte.dans(x, y) && carte.claim(x, y) === v.royaume) { fert += PG.TERRAINS[carte.terrain[carte.idx(x, y)]].fertile; nb++; }
  const fertMoy = nb ? fert / nb : 0;
  const R = v.ressources;
  R.nourriture += fertMoy * 1.5 * P.generosite - pop * 0.06;
  R.bois += PG.rng.chance(0.3) ? 0.3 : 0;
  R.pierre += PG.rng.chance(0.15) ? 0.2 : 0;
  R.or += 0.02 * pop;

  /* famine */
  if (R.nourriture < 0) {
    R.nourriture = 0;
    if (PG.rng.chance(0.05 * P.mortalite)) {
      const victime = PG.rng.choix(habitants);
      PG.blesser(monde, victime, 999, 'faim');
    }
  }
  /* construction : grandit avec le bois et la population */
  const couts = [null, { bois: 15, pierre: 0 }, { bois: 30, pierre: 10 }, { bois: 50, pierre: 25 }, { bois: 80, pierre: 50 }];
  if (v.niveau < 4 && R.bois >= couts[v.niveau + 1].bois && R.pierre >= couts[v.niveau + 1].pierre
      && pop >= v.niveau * 4) {
    R.bois -= couts[v.niveau + 1].bois; R.pierre -= couts[v.niveau + 1].pierre;
    v.niveau++;
    v.rayon = 4 + v.niveau * 2;
    if (v.niveau >= 4) v.murs = true;
    PG.reclamerZone(monde, v);
    /* ajoute un bâtiment visuel */
    for (let essai = 0; essai < 12; essai++) {
      const bx = v.x + PG.rng.int(-v.rayon, v.rayon), by = v.y + PG.rng.int(-v.rayon, v.rayon);
      if (carte.dans(bx, by) && PG.TERRAINS[carte.terrain[carte.idx(bx, by)]].marchable &&
          !v.batiments.some(b => b.x === bx && b.y === by)) {
        v.batiments.push({ x: bx, y: by, type: v.niveau >= 3 ? 'maison' : 'cabane' });
        break;
      }
    }
  }
  /* fabrication d'armes : distribute aux villageois désarmés */
  if (R.bois >= 8 && R.pierre >= 4 && PG.rng.chance(0.1)) {
    R.bois -= 8; R.pierre -= 4;
    const espece = PG.especeParId(monde.royaume(v.royaume)?.espece || 'humain');
    if (espece && espece.armes) {
      const desarme = habitants.find(c => !c.arme && PG.especeParId(c.esp).armes);
      if (desarme) desarme.arme = PG.rng.choix(['epee', 'arc', 'lance', 'hache', 'baton']);
    }
  }
  /* recrue : les maisons produisent des habitants si la pop est sous la capacité */
  if (P.reproduction && pop < v.batiments.length * 4 + 2 && monde.creatures.length < P.popMax &&
      R.nourriture > 20 && PG.rng.chance(0.05)) {
    const royaume = monde.royaume(v.royaume);
    const bebe = PG.creerCreature(monde, royaume ? royaume.espece : 'humain', v.x, v.y, { age: 0 });
    if (bebe) { bebe.royaume = v.royaume; bebe.village = v.id; monde.stats.naissances++; }
  }
  /* le village en guerre peut être attaqué : les citoyens défendent */
  const royaume2 = monde.royaume(v.royaume);
  if (royaume2 && royaume2.guerres.length) {
    /* envoie parfois un guerrier vers un village ennemi proche */
    if (PG.rng.chance(0.02) && habitants.length > 4) {
      const guerrier = habitants.find(c => c.arme && c.niveau >= 1);
      const cible = PG.villageEnnemiProche(monde, v);
      if (guerrier && cible) { guerrier.cx = cible.x; guerrier.cy = cible.y; guerrier.villageAssaut = cible.id; }
    }
  }
  /* assaut : un guerrier arrivé sur un village ennemi le frappe */
  if (v.hp < 100 && PG.rng.chance(0.2)) v.hp = Math.min(100, v.hp + 2); /* réparation lente */
};
/* Plus proche village d'un royaume en guerre avec celui de v */
PG.villageEnnemiProche = function (monde, v) {
  const royaume = monde.royaume(v.royaume);
  if (!royaume) return null;
  let meilleur = null, bd = Infinity;
  for (const o of monde.villages) {
    if (o.royaume === v.royaume) continue;
    if (!royaume.guerres.includes(o.royaume)) continue;
    const d = (o.x - v.x) ** 2 + (o.y - v.y) ** 2;
    if (d < bd && d < 80 * 80) { bd = d; meilleur = o; }
  }
  return meilleur;
};

/* Attaque d'un village par un guerrier arrivé à contact (appelé par pasCreature via errance) */
PG.assautVillage = function (monde, guerrier, village) {
  const royaumeGuerrier = guerrier.royaume;
  if (!PG.sontEnGuerre(monde, royaumeGuerrier, village.royaume)) { guerrier.villageAssaut = -1; return; }
  village.hp -= PG.attaqueEffective(guerrier) * 0.5;
  if (village.hp <= 0) {
    /* le village tombe : capture ou destruction */
    const defenseurs = monde.creatures.filter(c => c.village === village.id);
    if (defenseurs.length <= 2) {
      const ancien = village.royaume;
      village.royaume = royaumeGuerrier; village.hp = 60;
      for (const d of defenseurs) { d.royaume = royaumeGuerrier; d.village = village.id; }
      /* les claims passent au vainqueur */
      const carte = monde.carte;
      for (let y = village.y - village.rayon; y <= village.y + village.rayon; y++)
        for (let x = village.x - village.rayon; x <= village.x + village.rayon; x++)
          if (carte.dans(x, y) && carte.claim(x, y) === ancien) carte.setClaim(x, y, royaumeGuerrier);
      guerrier.villageAssaut = -1;
    } else {
      village.hp = 30; /* résiste, affaibli */
    }
  }
};

/* Pas de simulation d'un royaume (économie globale et expansion) */
PG.pasRoyaume = function (monde, r) {
  const villages = monde.villages.filter(v => v.royaume === r.id);
  if (!villages.length) { /* royaume fantôme : suppression */
    monde.royaumes = monde.royaumes.filter(o => o !== r);
    const carte = monde.carte;
    for (let i = 0; i < carte.claims.length; i++) if (carte.claims[i] === r.id + 1) carte.claims[i] = 0;
    return;
  }
  /* expansion territoriale lente autour des villages */
  if (PG.rng.chance(0.4)) {
    const v = PG.rng.choix(villages);
    const carte = monde.carte;
    const ang = PG.rng.next() * Math.PI * 2;
    const x = Math.round(v.x + Math.cos(ang) * (v.rayon + 1));
    const y = Math.round(v.y + Math.sin(ang) * (v.rayon + 1));
    if (carte.dans(x, y) && carte.claim(x, y) === -1 &&
        PG.TERRAINS[carte.terrain[carte.idx(x, y)]].marchable) carte.setClaim(x, y, r.id);
  }
  /* si le roi meurt sans héritier */
  if (r.roi === -1 || !monde.creature(r.roi)) PG.elireRoi(monde, r);
};

/* ---------- Diplomatie ---------- */
PG.sontEnGuerre = function (monde, a, b) {
  if (a < 0 || b < 0 || a === b) return false;
  const ra = monde.royaume(a);
  return !!(ra && ra.guerres.includes(b));
};

PG.diplomatie = function (monde) {
  const royaumes = monde.royaumes;
  for (const r of royaumes) {
    /* relation de base = relation entre espèces dominantes + historique */
    for (const o of royaumes) {
      if (o.id <= r.id) continue;
      const relEsp = PG.relation(r.espece, o.espece);
      let rel = r.relations[o.id] ?? relEsp;
      o.relations[r.id] = rel;
      r.relations[o.id] = rel;
      const enGuerre = r.guerres.includes(o.id);
      if (enGuerre) {
        /* paix possible si la guerre dure */
        if (PG.rng.chance(0.06)) {
          r.guerres = r.guerres.filter(x => x !== o.id);
          o.guerres = o.guerres.filter(x => x !== r.id);
          r.relations[o.id] = o.relations[r.id] = PG.clamp(rel + 30, -100, 100);
        }
      } else if (rel < -40) {
        /* déclaration de guerre ; les rois cupides déclarent plus vite */
        const p = (r.cupide || o.cupide) ? 0.15 : 0.05;
        if (PG.rng.chance(p)) {
          r.guerres.push(o.id); o.guerres.push(r.id);
          monde.stats.guerres++;
          monde.changerEre('Âge des Guerres');
        }
      } else if (rel > 60 && !r.alliances.includes(o.id) && PG.rng.chance(0.08)) {
        r.alliances.push(o.id); o.alliances.push(r.id);
      }
    }
  }
};

/* Détruit un village (guerre ou pouvoir divin) */
PG.detruireVillage = function (monde, v, avecRuine = true) {
  monde.villages = monde.villages.filter(o => o !== v);
  const carte = monde.carte;
  for (let y = v.y - v.rayon; y <= v.y + v.rayon; y++)
    for (let x = v.x - v.rayon; x <= v.x + v.rayon; x++)
      if (carte.dans(x, y) && carte.claim(x, y) === v.royaume) carte.setClaim(x, y, -1);
  if (avecRuine) for (const b of v.batiments)
    if (carte.dans(b.x, b.y) && PG.rng.chance(0.5)) carte.peindre(b.x, b.y, PG.T.sable);
  for (const c of monde.creatures) if (c.village === v.id) { c.village = -1; }
  const r = monde.royaume(v.royaume);
  if (r && r.capitale === v.id) r.capitale = monde.villages.find(o => o.royaume === r.id)?.id ?? -1;
};

/* Fusion de deux royaumes (pouvoir divin) */
PG.fusionnerRoyaumes = function (monde, a, b) {
  for (const v of monde.villages) if (v.royaume === b.id) v.royaume = a.id;
  for (const c of monde.creatures) if (c.royaume === b.id) c.royaume = a.id;
  const carte = monde.carte;
  for (let i = 0; i < carte.claims.length; i++) if (carte.claims[i] === b.id + 1) carte.claims[i] = a.id + 1;
  a.guerres = a.guerres.filter(x => x !== b.id);
  monde.royaumes = monde.royaumes.filter(o => o !== b);
  return a;
};

/* Division d'un royaume en deux (pouvoir divin) */
PG.diviserRoyaume = function (monde, r) {
  const villages = monde.villages.filter(v => v.royaume === r.id);
  if (villages.length < 2) return null;
  const moitie = villages.slice(Math.floor(villages.length / 2));
  const nouveau = PG.creerRoyaume(monde, r.espece, { nom: r.nom + '-Sud', couleur: PG.rng.choix(PG.COULEURS_ROYAUME) });
  for (const v of moitie) {
    v.royaume = nouveau.id;
    const carte = monde.carte;
    for (let y = v.y - v.rayon; y <= v.y + v.rayon; y++)
      for (let x = v.x - v.rayon; x <= v.x + v.rayon; x++)
        if (carte.dans(x, y) && carte.claim(x, y) === r.id) carte.setClaim(x, y, nouveau.id);
  }
  for (const c of monde.creatures) if (c.royaume === r.id && c.village >= 0 &&
      moitie.some(v => v.id === c.village)) c.royaume = nouveau.id;
  if (nouveau.capitale === -1 && moitie[0]) nouveau.capitale = moitie[0].id;
  return nouveau;
};
