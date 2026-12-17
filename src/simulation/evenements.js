/* ============================================================
   PixelGod — Événements : automatiques du monde et divins
   - tirerEvenementsAuto : tirage annuel pondéré par la fréquence
   - EVENEMENTS_DIVINS : actions directes du joueur (panneau dédié)
   ============================================================ */
window.PG = window.PG || {};

/* Définition des événements automatiques */
PG.EVENEMENTS_AUTO = {
  epidemie(m) {
    const cibles = m.creatures.filter(c => !c.malade && !PG.estImmune(c, 'maladie'));
    if (cibles.length) { PG.rng.choix(cibles).malade = true; PG.notifier('Une épidémie se déclare…'); }
  },
  famine(m) {
    const v = PG.rng.choix(m.villages);
    if (v) { v.ressources.nourriture = 0; PG.notifier(`Famine à ${v.nom} !`); }
  },
  revolte(m) {
    const v = PG.rng.choix(m.villages);
    if (!v) return;
    const ancien = m.royaume(v.royaume);
    if (!ancien) return;
    const r = PG.creerRoyaume(m, ancien.espece, { nom: ancien.nom + '-Libre' });
    v.royaume = r.id; r.capitale = v.id;
    for (const c of m.creatures) if (c.village === v.id) c.royaume = r.id;
    const carte = m.carte;
    for (let y = v.y - v.rayon; y <= v.y + v.rayon; y++)
      for (let x = v.x - v.rayon; x <= v.x + v.rayon; x++)
        if (carte.dans(x, y) && carte.claim(x, y) === ancien.id) carte.setClaim(x, y, r.id);
    ancien.guerres.push(r.id); r.guerres.push(ancien.id);
    m.stats.guerres++;
    PG.notifier(`Révolte ! ${v.nom} fait sécession.`);
  },
  assassinat(m) {
    const rois = m.royaumes.filter(r => r.roi >= 0);
    if (!rois.length) return;
    const r = PG.rng.choix(rois);
    const roi = m.creature(r.roi);
    if (roi) { PG.blesser(m, roi, 9999, 'assassinat'); PG.notifier(`Le roi ${roi.nom} de ${r.nom} a été assassiné !`); }
    PG.elireRoi(m, r);
  },
  heros(m) {
    const c = PG.rng.choix(m.creatures);
    if (!c) return;
    PG.promouvoirHero(c);
    PG.notifier(`${c.nom} devient une légende !`);
  },
  invasion(m) {
    const especes = ['loup','gobelin','zombie','demon','wyverne','squelette'];
    const esp = PG.rng.choix(especes);
    const bord = PG.rng.int(0, 3);
    const x = bord === 0 ? 2 : bord === 1 ? m.carte.l - 3 : (PG.rng.next() * m.carte.l) | 0;
    const y = bord === 2 ? 2 : bord === 3 ? m.carte.h - 3 : (PG.rng.next() * m.carte.h) | 0;
    for (let i = 0; i < 12; i++)
      PG.creerCreature(m, esp, PG.clamp(x + PG.rng.int(-4, 4), 0, m.carte.l - 1),
        PG.clamp(y + PG.rng.int(-4, 4), 0, m.carte.h - 1));
    PG.notifier(`Une invasion de ${PG.especeParId(esp).nom.toLowerCase()}s frappe le monde !`);
    m.stats.catastrophes++;
  },
  meteorite(m) {
    const x = (PG.rng.next() * m.carte.l) | 0, y = (PG.rng.next() * m.carte.h) | 0;
    PG.DESASTRES.meteorite.fonction(m, x, y, 5);
    PG.notifier('Une météorite s\u2019écrase sur le monde !');
  },
  ere_glaciaire(m) { PG.DESASTRES.ere_glaciaire.fonction(m); PG.notifier('Une ère glaciaire commence…'); },
  reveil_dragon(m) {
    const montagnes = [];
    const carte = m.carte;
    for (let n = 0; n < 400; n++) {
      const x = (PG.rng.next() * carte.l) | 0, y = (PG.rng.next() * carte.h) | 0;
      if (carte.terrain[carte.idx(x, y)] === PG.T.montagne) montagnes.push([x, y]);
    }
    if (!montagnes.length) return;
    const [x, y] = PG.rng.choix(montagnes);
    PG.creerCreature(m, PG.rng.choix(['dragon_feu', 'dragon_glace', 'dragon_or']), x, y);
    PG.notifier('Un dragon s\u2019est réveillé dans les montagnes !');
  },
  prophete(m) {
    const r = PG.rng.choix(m.royaumes);
    if (!r) return;
    const v = m.village(r.capitale) || PG.rng.choix(m.villages.filter(o => o.royaume === r.id));
    if (!v) return;
    const p = PG.creerCreature(m, r.espece, v.x + 1, v.y, { arme: 'baton' });
    if (p) {
      p.nom = 'Prophète ' + p.nom; p.hero = true; p.royaume = r.id; p.village = v.id;
      r.religion = PG.nomReligion(r.espece);
      /* bénédiction : soigne les habitants */
      for (const c of m.creatures) if (c.royaume === r.id) { c.pv = c.pvMax; c.malade = false; }
      PG.notifier(`Un prophète prêche ${r.religion} à ${r.nom}.`);
    }
  }
};

/* Tirage annuel des événements automatiques */
PG.tirerEvenementsAuto = function (m) {
  const P = PG.parametres;
  for (const def of PG.DATA.evenements) {
    const conf = P.evenementsAuto[def.id];
    if (!conf || !conf.actif) continue;
    const freq = Math.max(1, def.frequence / Math.max(0.1, P.frequenceDesastres));
    if (PG.rng.chance(1 / freq)) {
      try { PG.EVENEMENTS_AUTO[def.id](m); } catch (e) { /* un événement ne doit jamais casser la boucle */ }
    }
  }
};

/* Notification éphémère à l'écran */
PG.notifier = function (texte) {
  window.dispatchEvent(new CustomEvent('pg-notification', { detail: texte }));
};

/* Promouvoir un héros (aura dorée, stats ×3) */
PG.promouvoirHero = function (c) {
  c.hero = true;
  c.pvMax = Math.round(c.pvMax * 3); c.pv = c.pvMax;
  c.atk = Math.round(c.atk * 2.5); c.def = Math.round(c.def * 2);
  c.vit *= 1.2; c.niveau = Math.max(c.niveau, 10);
};

/* ---------- Événements divins (actions du joueur) ---------- */
PG.EVENEMENTS_DIVINS = {
  /* Faire naître un peuple : options fournies par le formulaire */
  naitrePeuple(m, o) {
    return PG.poserVillageDivin(m, o.espece, o.x, o.y, o);
  },
  /* Faire disparaître un peuple par divers moyens */
  disparaitrePeuple(m, royaumeId, methode) {
    const r = m.royaume(royaumeId);
    if (!r) return;
    const villages = m.villages.filter(v => v.royaume === royaumeId);
    const sujets = m.creatures.filter(c => c.royaume === royaumeId);
    if (methode === 'extinction') {
      for (const c of sujets.slice()) PG.blesser(m, c, 99999, 'divin');
      for (const v of villages.slice()) PG.detruireVillage(m, v, false);
    } else if (methode === 'peste') {
      for (const c of sujets) c.malade = true;
    } else if (methode === 'famine') {
      for (const v of villages) { v.ressources.nourriture = -50; }
    } else if (methode === 'zombies') {
      for (const v of villages) {
        for (let i = 0; i < 6; i++)
          PG.creerCreature(m, 'zombie', v.x + PG.rng.int(-3, 3), v.y + PG.rng.int(-3, 3));
      }
    } else if (methode === 'guerre_sainte') {
      const autre = m.royaumes.find(o => o.id !== royaumeId);
      if (autre) { r.guerres.push(autre.id); autre.guerres.push(r.id); m.stats.guerres++; }
    } else if (methode === 'deluge') {
      for (const v of villages) PG.DESASTRES.deluge.fonction(m, v.x, v.y, v.rayon + 4);
    } else if (methode === 'sterilite') {
      for (const c of sujets) c.fert = 0;
    }
    PG.notifier(`Le peuple de ${r.nom} subit : ${methode}.`);
  },
  /* Guerre / paix entre deux royaumes */
  guerre(m, a, b) {
    const ra = m.royaume(a), rb = m.royaume(b);
    if (!ra || !rb || a === b) return;
    if (!ra.guerres.includes(b)) { ra.guerres.push(b); rb.guerres.push(a); m.stats.guerres++; }
    ra.relations[b] = rb.relations[a] = -80;
    PG.notifier(`Guerre entre ${ra.nom} et ${rb.nom} !`);
  },
  paix(m, a, b) {
    const ra = m.royaume(a), rb = m.royaume(b);
    if (!ra || !rb) return;
    ra.guerres = ra.guerres.filter(x => x !== b);
    rb.guerres = rb.guerres.filter(x => x !== a);
    ra.relations[b] = rb.relations[a] = 50;
    PG.notifier(`Paix entre ${ra.nom} et ${rb.nom}.`);
  },
  benir(m, royaumeId) {
    const r = m.royaume(royaumeId);
    if (!r) return;
    for (const c of m.creatures) if (c.royaume === royaumeId) { c.pv = c.pvMax; c.malade = false; c.fert = Math.min(1, c.fert * 1.5 + 0.1); }
    for (const v of m.villages) if (v.royaume === royaumeId) {
      v.ressources.nourriture += 60; v.ressources.bois += 40;
      v.ressources.pierre += 20; v.ressources.or += 30;
    }
    PG.notifier(`${r.nom} est béni(e) !`);
  },
  maudire(m, royaumeId) {
    const r = m.royaume(royaumeId);
    if (!r) return;
    for (const c of m.creatures) if (c.royaume === royaumeId) { c.pv = Math.max(1, c.pv * 0.5); c.fert *= 0.3; c.malade = PG.rng.chance(0.4); }
    PG.notifier(`${r.nom} est maudit(e)…`);
  },
  elireHero(m, royaumeId) {
    const sujets = m.creatures.filter(c => c.royaume === royaumeId);
    if (!sujets.length) return;
    let meilleur = sujets[0];
    for (const c of sujets) if (c.niveau * 100 + c.pv > meilleur.niveau * 100 + meilleur.pv) meilleur = c;
    PG.promouvoirHero(meilleur);
    PG.notifier(`${meilleur.nom} est élu héros de ${m.royaume(royaumeId).nom} !`);
  }
};
