/* ============================================================
   PixelGod — Barre d'outils divine (onglets en bas d'écran)
   Onglets : Monde, Royaumes, Créatures, Désastres, Destruction,
   Temps. Chaque outil est appliqué par PG.appliquerOutil(x, y).
   ============================================================ */
window.PG = window.PG || {};

PG.taillePinceau = 4;
PG.quantite = 10;
PG.outilActif = null;          /* {id, ...} */
PG.modeInspecteur = false;
PG.selection = null;           /* {type, ref} pour l'inspecteur */
PG._fusionMemo = null;         /* premier royaume cliqué pour la fusion */

PG.OUTILS = {
  monde: [
    { id: 'terrain', nom: 'Pinceau de terrain', type: 'select_terrains' },
    { id: 'elever', nom: '⬆ Élever', desc: 'Monte le terrain (eau → terre)' },
    { id: 'abaisser', nom: '⬇ Abaisser', desc: 'Creuse (terre → eau)' },
    { id: 'arbre', nom: '🌳 Graine d\u2019arbre', type: 'plante', terrain: 'foret' },
    { id: 'lac', nom: '💧 Lac', type: 'creuse' },
    { id: 'riviere', nom: '🏞️ Rivière', desc: 'Trace une rivière vers le bas' },
    { id: 'volcan', nom: '🌋 Volcan', type: 'volcan' }
  ],
  royaumes: [
    { id: 'village', nom: '🏘️ Poser un village', type: 'select_especes_civ' },
    { id: 'royaume_edit', nom: '✏️ Éditer un royaume', desc: 'Clic sur un territoire : nom, bannière, couleur…' },
    { id: 'fusion', nom: '🤝 Fusionner', desc: 'Clic sur deux royaumes' },
    { id: 'diviser', nom: '✂️ Diviser', desc: 'Clic sur un royaume' }
  ],
  creatures: [
    { id: 'creature', nom: 'Créature', type: 'select_especes' }
  ],
  desastres: [
    { id: 'foudre', nom: '⚡ Foudre', desastre: 'foudre' },
    { id: 'meteorite', nom: '☄️ Météorite', desastre: 'meteorite' },
    { id: 'tremblement', nom: '🫨 Tremblement', desastre: 'tremblement' },
    { id: 'eruption', nom: '🌋 Éruption', desastre: 'eruption' },
    { id: 'tsunami', nom: '🌊 Tsunami', desastre: 'tsunami' },
    { id: 'tempete_feu', nom: '🔥 Tempête de feu', desastre: 'tempete_feu' },
    { id: 'pluie_acide', nom: '🧪 Pluie acide', desastre: 'pluie_acide' },
    { id: 'peste', nom: '🦠 Peste', desastre: 'peste' },
    { id: 'canicule', nom: '🥵 Canicule', global: 'canicule' },
    { id: 'ere_glaciaire', nom: '🧊 Ère glaciaire', global: 'ere_glaciaire' }
  ],
  destruction: [
    { id: 'bombe', nom: '💣 Bombe', bombe: 'bombe' },
    { id: 'bombe_plasma', nom: '🟣 Plasma', bombe: 'bombe_plasma' },
    { id: 'bombe_annihilation', nom: '🕳️ Annihilation', bombe: 'bombe_annihilation' },
    { id: 'tnt', nom: '🧨 TNT', bombe: 'tnt' },
    { id: 'tnt_marine', nom: '🌊 TNT marine', bombe: 'tnt_marine' }
  ]
};

/* Construit la barre d'outils dans le conteneur */
PG.construireBarreOutils = function (conteneur) {
  conteneur.innerHTML = '';
  const defs = [
    ['monde', '🌍 Monde'], ['royaumes', '🏰 Royaumes'], ['creatures', '🐾 Créatures'],
    ['desastres', '🌩️ Désastres'], ['destruction', '💥 Destruction'], ['temps', '⏳ Temps']
  ];
  for (const [id, nom] of defs) {
    const b = document.createElement('button');
    b.className = 'onglet';
    b.textContent = nom;
    b.onclick = () => PG.ouvrirOnglet(id);
    b.dataset.onglet = id;
    conteneur.appendChild(b);
  }
  /* options communes : taille du pinceau */
  const opts = document.createElement('div');
  opts.id = 'options-outil';
  opts.className = 'options-outil';
  conteneur.parentNode.insertBefore(opts, conteneur.nextSibling);
  PG.ouvrirOnglet('monde');
};

PG.ouvrirOnglet = function (id) {
  document.querySelectorAll('.onglet').forEach(b =>
    b.classList.toggle('actif', b.dataset.onglet === id));
  const barre = document.getElementById('outils-liste');
  barre.innerHTML = '';
  if (id === 'temps') { PG.construireOngletTemps(barre); return; }
  for (const o of PG.OUTILS[id]) {
    const b = document.createElement('button');
    b.className = 'outil';
    b.textContent = o.nom;
    if (o.desc) b.title = o.desc;
    b.onclick = () => PG.choisirOutil(o, id, b);
    barre.appendChild(b);
    if (o.type === 'select_terrains') {
      const sel = document.createElement('select');
      sel.className = 'sel-terrain';
      for (const t of PG.TERRAINS) {
        const op = document.createElement('option');
        op.value = t.id; op.textContent = t.nom;
        sel.appendChild(op);
      }
      sel.value = 'plaine';
      sel.onchange = () => { o.terrain = sel.value; PG.choisirOutil(o, id, b); };
      barre.appendChild(sel);
    }
    if (o.type === 'select_especes' || o.type === 'select_especes_civ') {
      const sel = document.createElement('select');
      for (const e of PG.DATA.especes) {
        if (o.type === 'select_especes_civ' && e.type !== 'civilise') continue;
        const op = document.createElement('option');
        op.value = e.id; op.textContent = e.nom;
        sel.appendChild(op);
      }
      sel.onchange = () => { o.espece = sel.value; PG.choisirOutil(o, id, b); };
      o.espece = sel.value;
      barre.appendChild(sel);
      if (o.type === 'select_especes') PG.ajouterChoixQuantite(barre, o);
    }
  }
};

/* Choix de quantité (1 / 10 / 100) pour l'apparition de créatures */
PG.ajouterChoixQuantite = function (barre, outil) {
  const g = document.createElement('span');
  g.className = 'groupe-quantite';
  for (const q of [1, 10, 100]) {
    const b = document.createElement('button');
    b.textContent = '×' + q;
    b.className = 'btn-quantite' + (PG.quantite === q ? ' actif' : '');
    b.onclick = () => {
      PG.quantite = q;
      g.querySelectorAll('.btn-quantite').forEach(x => x.classList.toggle('actif', x === b));
    };
    g.appendChild(b);
  }
  barre.appendChild(g);
};

PG.choisirOutil = function (outil, onglet, bouton) {
  document.querySelectorAll('.outil').forEach(b => b.classList.remove('actif'));
  if (bouton) bouton.classList.add('actif');
  PG.outilActif = { ...outil, onglet };
  PG.modeInspecteur = false;
  PG.majBoutons();
  PG.afficherOptions();
};

/* Options sous la barre : taille du pinceau + rappel de l'outil */
PG.afficherOptions = function () {
  const o = document.getElementById('options-outil');
  if (!PG.outilActif) { o.innerHTML = '<span class="indice">Mode inspecteur : cliquez une tuile, créature ou royaume.</span>'; return; }
  o.innerHTML = `<span class="indice">${PG.outilActif.nom} — pinceau :</span>`;
  const inp = document.createElement('input');
  inp.type = 'range'; inp.min = 1; inp.max = 100; inp.value = PG.taillePinceau;
  const lab = document.createElement('span');
  lab.textContent = PG.taillePinceau;
  inp.oninput = () => { PG.taillePinceau = +inp.value; lab.textContent = inp.value; };
  o.appendChild(inp); o.appendChild(lab);
};

/* ---------- Application des outils ---------- */
PG.appliquerOutil = function (x, y, alt) {
  const o = PG.outilActif;
  const m = PG.monde;
  if (!o || !m || !m.carte) return;
  const r = Math.max(0, (PG.taillePinceau / 2) | 0);
  const carte = m.carte;

  switch (o.id) {
    case 'terrain': {
      const t = PG.TERRAIN_PAR_ID[o.terrain || 'plaine'];
      if (r === 0) carte.peindre(x, y, t);
      else carte.peindreDisque(x, y, r, t);
      break;
    }
    case 'elever': case 'abaisser': {
      const pas = o.id === 'elever' ? 0.08 : -0.08;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r || !carte.dans(x + dx, y + dy)) continue;
        const i = carte.idx(x + dx, y + dy);
        const a = PG.clamp(carte.altitude[i] / 255 + pas, 0, 1);
        carte.altitude[i] = Math.round(a * 255);
        const def = PG.TERRAINS[carte.terrain[i]];
        if (def.eau && a > 0.42) carte.peindre(x + dx, y + dy, PG.T.sable);
        else if (!def.eau && a < 0.4) carte.peindre(x + dx, y + dy, PG.T.eau);
        else if (!def.eau && a > 0.88) carte.peindre(x + dx, y + dy, PG.T.montagne);
        carte.marquerSale(x + dx, y + dy);
      }
      break;
    }
    case 'arbre': {
      const t = PG.TERRAIN_PAR_ID[o.terrain || 'foret'];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
        if (dx * dx + dy * dy <= r * r && carte.dans(x + dx, y + dy)) {
          const i = carte.idx(x + dx, y + dy);
          const cur = PG.TERRAINS[carte.terrain[i]];
          if (cur.fertile > 0.3) carte.peindre(x + dx, y + dy, t);
        }
      break;
    }
    case 'lac': {
      carte.peindreDisque(x, y, Math.max(1, r), PG.T.eau);
      break;
    }
    case 'riviere': {
      PG.tracerRiviereDepuis(m, x, y);
      break;
    }
    case 'volcan': {
      PG.DESASTRES.eruption.fonction(m, x, y, Math.max(2, r / 2));
      break;
    }
    case 'village': {
      if (PG.especeParId(o.espece || 'humain').type === 'civilise') {
        PG.poserVillageDivin(m, o.espece || 'humain', x, y, o._divin || {});
        PG.notifier(o._divin ? 'Un peuple est né.' : 'Un village est fondé.');
      }
      break;
    }
    case 'royaume_edit': {
      const id = carte.claim(x, y);
      if (id >= 0) PG.inspecterRoyaume(m.royaume(id));
      break;
    }
    case 'fusion': {
      const id = carte.claim(x, y);
      if (id < 0) break;
      if (PG._fusionMemo === null) { PG._fusionMemo = id; PG.notifier('Fusion : choisissez le second royaume.'); }
      else if (PG._fusionMemo !== id) {
        const a = m.royaume(PG._fusionMemo), b = m.royaume(id);
        if (a && b) { PG.fusionnerRoyaumes(m, a, b); PG.notifier(`${b.nom} a fusionné avec ${a.nom}.`); }
        PG._fusionMemo = null;
        PG.Rendu._claimsSale = true;
      }
      break;
    }
    case 'diviser': {
      const id = carte.claim(x, y);
      if (id >= 0) {
        const nouveau = PG.diviserRoyaume(m, m.royaume(id));
        if (nouveau) PG.notifier(`${nouveau.nom} a fait sécession.`);
        PG.Rendu._claimsSale = true;
      }
      break;
    }
    case 'creature': {
      const esp = o.espece || 'humain';
      /* ne jamais faire apparaître sur l'eau : cherche une tuile marchable */
      const spot = PG.trouverTuileMarchable(m, x, y, Math.max(1, r) + 4);
      if (!spot) { PG.notifier('Pas de terre ferme ici — cliquez près d\u2019une côte.'); break; }
      for (let i = 0; i < PG.quantite; i++) {
        const rx = spot.x + PG.rng.int(-Math.max(1, r), Math.max(1, r));
        const ry = spot.y + PG.rng.int(-Math.max(1, r), Math.max(1, r));
        const px = PG.trouverTuileMarchable(m, PG.clamp(rx, 0, carte.l - 1), PG.clamp(ry, 0, carte.h - 1), 3);
        PG.creerCreature(m, esp, px ? px.x : spot.x, px ? px.y : spot.y);
      }
      break;
    }
    default: {
      if (o.desastre) {
        const d = PG.DESASTRES[o.desastre];
        d.fonction(m, x, y, Math.max(3, r));
        m.stats.catastrophes++;
      } else if (o.bombe) {
        PG.BOMBES[o.bombe].fonction(m, x, y, Math.max(2, r / 2));
      } else if (o.global) {
        PG.DESASTRES[o.global].fonction(m);
      }
    }
  }
};

/* Cherche la tuile marchable la plus proche (spirale carrée) */
PG.trouverTuileMarchable = function (m, x, y, rayonMax = 8) {
  const carte = m.carte;
  if (!carte.dans(x, y)) return null;
  if (PG.TERRAINS[carte.terrain[carte.idx(x, y)]].marchable) return { x, y };
  for (let r = 1; r <= rayonMax; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = x + dx, ny = y + dy;
        if (carte.dans(nx, ny) && PG.TERRAINS[carte.terrain[carte.idx(nx, ny)]].marchable)
          return { x: nx, y: ny };
      }
    }
  }
  return null;
};

/* Rivière posée par le dieu : part du point cliqué */
PG.tracerRiviereDepuis = function (m, x, y) {
  let cx = x, cy = y;
  const carte = m.carte;
  for (let pas = 0; pas < carte.l; pas++) {
    if (PG.TERRAINS[carte.terrain[carte.idx(cx, cy)]].eau) break;
    carte.peindre(cx, cy, PG.T.eau, 0.38, carte.temp[carte.idx(cx, cy)] / 255, 0.9);
    let bx = cx, by = cy, ba = carte.alt(cx, cy);
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (!carte.dans(nx, ny)) continue;
      if (carte.alt(nx, ny) < ba) { ba = carte.alt(nx, ny); bx = nx; by = ny; }
    }
    if (bx === cx && by === cy) break;
    cx = bx; cy = by;
  }
};

/* ---------- Onglet Temps ---------- */
PG.construireOngletTemps = function (barre) {
  const vitesses = [0, 1, 2, 5, 50];
  for (const v of vitesses) {
    const b = document.createElement('button');
    b.className = 'outil btn-vitesse' + (PG.parametres.vitesse === v ? ' actif' : '');
    b.textContent = v === 0 ? '⏸ Pause' : '×' + v;
    b.onclick = () => { PG.parametres.vitesse = v; PG.majBoutons(); };
    barre.appendChild(b);
  }
  const sep = document.createElement('span');
  sep.className = 'indice';
  sep.textContent = 'Année du monde :';
  barre.appendChild(sep);
  const moins = document.createElement('button');
  moins.className = 'outil';
  moins.textContent = '◀ Année −10';
  moins.onclick = () => { PG.monde.anneeDepart -= 10; PG.notifier('Le calendrier recule…'); };
  barre.appendChild(moins);
  const plus = document.createElement('button');
  plus.className = 'outil';
  plus.textContent = 'Année +10 ▶';
  plus.onclick = () => { PG.monde.anneeDepart += 10; PG.notifier('Le calendrier avance…'); };
  barre.appendChild(plus);
  const eres = document.createElement('div');
  eres.className = 'liste-eres';
  eres.innerHTML = '<b>Historique des ères</b><br>' +
    PG.monde.eres.map(e => `An ${e.annee} : ${e.nom}`).join('<br>');
  barre.appendChild(eres);
};

/* ---------- Boutons d'état (pause, inspecteur…) ---------- */
PG.majBoutons = function () {
  const btnPause = document.getElementById('btn-pause');
  if (btnPause) btnPause.textContent = PG.parametres.vitesse === 0 ? '▶ Reprendre' : '⏸ Pause';
  const btnInsp = document.getElementById('btn-inspecteur');
  if (btnInsp) btnInsp.classList.toggle('actif', PG.modeInspecteur);
  document.querySelectorAll('.btn-vitesse').forEach(b =>
    b.classList.toggle('actif', b.textContent === '×' + PG.parametres.vitesse ||
      (PG.parametres.vitesse === 0 && b.textContent.startsWith('⏸'))));
};

PG.basculerPause = function () {
  PG.parametres.vitesse = PG.parametres.vitesse === 0 ? 1 : 0;
  PG.majBoutons();
};

PG.vitesseSuivante = function (sens) {
  const v = [0, 1, 2, 5, 50];
  let i = v.indexOf(PG.parametres.vitesse);
  if (i < 0) i = 1;
  i = PG.clamp(i + sens, 0, v.length - 1);
  return v[i];
};
