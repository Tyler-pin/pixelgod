/* ============================================================
   PixelGod — Génération de noms
   Noms de créatures, villages, royaumes, langues et religions,
   par familles de syllabes selon l'espèce. Entièrement original.
   ============================================================ */
window.PG = window.PG || {};

PG.SYLLABES = {
  humain:    ['al','ber','ric','mar','tel','dor','win','gal','hen','rys','an','bel','cad','mor','lyn'],
  orc:       ['gro','mak','urz','thag','rok','gash','bul','krag','zog','mok','ur','dush'],
  elfe:      ['ael','sil','thae','lor','iel','fain','gal','wen','ith','ara','nel','vin'],
  nain:      ['dur','bro','kaz','grim','thor','bal','mund','dur','gin','khar','orim','bak'],
  gnome:     ['fiz','bin','pip','wob','tink','zook','nim','glim','quib','fen','dab','syl'],
  gobelin:   ['zik','snik','grub','waz','pik','skab','nix','drok','gub','taz','blit'],
  reptilien: ['sss','kha','zar','tex','ith','rask','vel','kro','sith','anx','zor'],
  marais:    ['glo','mur','swam','bog','lish','vra','thok','nal','gur','zish'],
  fee:       ['lia','mia','tine','fay','syl','bel','pix','elle','iri','noa'],
  profondeur:['umb','gro','dhum','khaz','mor','thul','gar','nog','vel','dra'],
  amazone:   ['ly','kra','tha','sei','ron','val','my','dra','pha','nes'],
  nomade:    ['sah','rash','kar','im','zef','hal','oum','tan','bar','nur'],
  ciel:      ['ael','cy','vo','lum','strat','neb','zeph','or','hal','cy'],
  lave:      ['mag','vul','cru','thar','ign','ash','pyr','mol','ur','kha'],
  dragon:    ['vhar','zax','gor','malth','ur','kai','ther','ax','nyx','drath'],
  monstre:   ['gru','bash','thrak','vex','mor','gna','ul','zeth','kru','oth']
};

/* Famille de syllabes associée à chaque espèce */
PG.FAMILLE_ESPECE = {
  humain:'humain', orc:'orc', elfe:'elfe', nain:'nain', gnome:'gnome', gobelin:'gobelin',
  reptilien:'reptilien', homme_lezard:'marais', fee:'fee', nain_profondeur:'profondeur',
  amazone:'amazone', nomade:'nomade', peuple_ciel:'ciel', peuple_lave:'lave',
  dragon_feu:'dragon', dragon_glace:'dragon', dragon_or:'dragon', wyverne:'dragon',
  demon:'monstre', mort_vivant:'monstre', zombie:'monstre', squelette:'monstre',
  golem_pierre:'profondeur', golem_lave:'lave', blob_acide:'monstre', crabe_geant:'monstre',
  kraken:'monstre', fantome:'monstre', loup:'monstre', ours_polaire:'monstre',
  serpent:'monstre', scorpion:'monstre', aigle:'monstre', requin:'monstre',
  baleine:'monstre', licorne:'fee', phenix:'lave'
};

PG.maj = s => s.charAt(0).toUpperCase() + s.slice(1);

/* Nom d'un individu de l'espèce donnée */
PG.nomCreature = function (especeId, rng = PG.rng) {
  const fam = PG.FAMILLE_ESPECE[especeId] || 'humain';
  const syl = PG.SYLLABES[fam];
  const n = 2 + (rng.chance(0.3) ? 1 : 0);
  let nom = '';
  for (let i = 0; i < n; i++) nom += rng.choix(syl);
  return PG.maj(nom);
};

/* Nom d'un village ou d'un royaume */
PG.nomRoyaume = function (especeId, rng = PG.rng) {
  const fam = PG.FAMILLE_ESPECE[especeId] || 'humain';
  const syl = PG.SYLLABES[fam];
  const suffixes = ['heim','gard','burg','dor','vale','mar','holm','stad','rie','fort'];
  return PG.maj(rng.choix(syl) + rng.choix(syl)) + rng.choix(suffixes);
};

PG.nomVillage = function (especeId, rng = PG.rng) {
  const fam = PG.FAMILLE_ESPECE[especeId] || 'humain';
  const syl = PG.SYLLABES[fam];
  const suffixes = ['bourg','hameau','camp','val','puits','pont','mes','ru','lac','bois'];
  return PG.maj(rng.choix(syl) + rng.choix(syl)) + '-' + rng.choix(suffixes);
};

/* Langue, religion et culture d'un royaume */
PG.nomLangue = function (especeId, rng = PG.rng) {
  const fam = PG.FAMILLE_ESPECE[especeId] || 'humain';
  return 'Langue ' + PG.maj(rng.choix(PG.SYLLABES[fam]) + rng.choix(['ique','ane','arde','oise','ine']));
};
PG.nomReligion = function (especeId, rng = PG.rng) {
  const dieux = ['Culte du Soleil','Voie des Ancêtres','Ordre de la Lune','Foi du Grand Chêne',
    'Culte des Profondeurs','Sagesse du Vent','Cercle du Feu','Mystère des Marées',
    'Temple des Étoiles','Serment de la Terre'];
  return rng.choix(dieux);
};
PG.nomCulture = function (especeId, rng = PG.rng) {
  const cultures = ['Guerrière','Marchande','Agricole','Maritime','Mystique','Artisane',
    'Nomade','Forestière','Montagnarde','Pastorale'];
  return 'Culture ' + rng.choix(cultures);
};

/* Bannière : emoji + couleur d'origine */
PG.BANNIERES = ['🦁','🐺','🦅','🐉','🌲','⚔️','🛡️','🌅','🔥','❄️','🌊','⛰️','🌙','☀️','🍀','🐍','🦌','🏰'];

/* Armes disponibles (fabriquées dans les villages) */
PG.ARMES = {
  epee:  { nom:'Épée',          atk: 6,  portee: 1 },
  arc:   { nom:'Arc',           atk: 4,  portee: 4 },
  lance: { nom:'Lance',         atk: 5,  portee: 2 },
  hache: { nom:'Hache',         atk: 8,  portee: 1 },
  baton: { nom:'Bâton magique', atk: 5,  portee: 3 },
  armure:{ nom:'Armure',        atk: 0,  def: 6,  portee: 0 }
};
