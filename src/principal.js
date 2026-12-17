/* ============================================================
   PixelGod — Point d'entrée : charge les données, prépare le
   moteur et l'interface, puis affiche la création de monde.
   ============================================================ */
window.PG = window.PG || {};

PG.demarrer = function () {
  /* Données : espèces, relations, événements, paramètres */
  PG.DATA = {
    especes: window.PG_DATA.especes,
    relations: window.PG_DATA.relations,
    evenements: window.PG_DATA.evenements,
  };
  PG.RELATIONS_ORIGINE = JSON.parse(JSON.stringify(window.PG_DATA.relations.paires));
  PG.parametres = Object.assign({}, window.PG_DATA.parametres);
  PG.parametres.evenementsAuto = {};
  for (const def of window.PG_DATA.evenements)
    PG.parametres.evenementsAuto[def.id] = { actif: def.actif, frequence: def.frequence };

  /* Moteur et interface */
  const canvas = document.getElementById('jeu');
  const redim = () => {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  };
  window.addEventListener('resize', redim);
  redim();

  PG.camera = new PG.Camera(canvas);
  PG.Rendu.init(canvas);
  PG.entrees.init(canvas);
  PG.initMinimap();
  PG.construireBarreOutils(document.getElementById('outils-liste'));

  /* Boutons de la barre supérieure */
  document.getElementById('btn-pause').onclick = () => PG.basculerPause();
  document.getElementById('btn-inspecteur').onclick = () => {
    PG.modeInspecteur = !PG.modeInspecteur; PG.majBoutons();
  };
  document.getElementById('btn-parametres').onclick = () => PG.ouvrirParametres();
  document.getElementById('btn-stats').onclick = () => {
    const p = document.getElementById('panneau-stats');
    p.classList.toggle('ouvert');
    if (p.classList.contains('ouvert')) PG.mettreAJourStats();
  };
  document.getElementById('btn-relations').onclick = () => PG.ouvrirRelations();
  document.getElementById('btn-divins').onclick = () => PG.ouvrirEvenementsDivins();
  document.getElementById('btn-save').onclick = () => {
    const r = PG.sauvegarder(PG.monde);
    PG.notifier(r.ok ? 'Monde sauvegardé.' : 'Échec : ' + r.erreur);
  };
  document.getElementById('btn-creer').onclick = () => PG.ouvrirCreationMonde();

  /* Fermeture des modales par la croix ou le fond */
  document.querySelectorAll('.modale').forEach(mo => {
    mo.addEventListener('mousedown', (e) => { if (e.target === mo) mo.classList.remove('ouvert'); });
    const fermer = mo.querySelector('.fermer-modale');
    if (fermer) fermer.onclick = () => mo.classList.remove('ouvert');
  });

  /* Notifications éphémères */
  window.addEventListener('pg-notification', (e) => {
    const zone = document.getElementById('notifications');
    const div = document.createElement('div');
    div.className = 'notification';
    div.textContent = e.detail;
    zone.appendChild(div);
    setTimeout(() => div.remove(), 5000);
  });

  /* Monde de départ : 1024×1024 (3× l'ancien défaut), peuples placés,
     caméra zoomée sur le premier village pour voir les créatures */
  const opts = { taille: 1024, niveauMer: 0.42, iles: 0.5, montagnes: 0.5, humidite: 0.55, temperature: 0.5, graine: 'premier-monde' };
  PG.monde = new PG.Monde();
  PG.monde.carte = PG.genererMonde(opts);
  PG.camera.centrer(PG.monde.carte);
  PG.camera.clamp(PG.monde.carte);
  PG.Rendu._claimsSale = true;

  /* Peuple de départ pour que le monde soit vivant immédiatement */
  const carte = PG.monde.carte;
  const trouveTerre = (essais = 500) => {
    for (let i = 0; i < essais; i++) {
      const x = PG.rng.int(8, carte.l - 9), y = PG.rng.int(8, carte.h - 9);
      if (PG.TERRAINS[carte.terrain[carte.idx(x, y)]].marchable) return [x, y];
    }
    return [carte.l >> 1, carte.h >> 1];
  };
  const espDepart = ['humain', 'elfe', 'orc', 'nain'];
  for (const esp of espDepart) {
    const [x, y] = trouveTerre();
    PG.poserVillageDivin(PG.monde, esp, x, y, { population: 6, arme: 'epee' });
  }
  /* quelques animaux sauvages */
  for (const esp of ['loup', 'serpent', 'aigle', 'ours_polaire']) {
    const [x, y] = trouveTerre();
    for (let i = 0; i < 4; i++)
      PG.creerCreature(PG.monde, esp, PG.clamp(x + PG.rng.int(-5, 5), 0, carte.l - 1),
        PG.clamp(y + PG.rng.int(-5, 5), 0, carte.h - 1));
  }

  /* caméra : zoom lisible (sprites visibles) centrée sur un village */
  const premierVillage = PG.monde.villages[0];
  if (premierVillage) {
    PG.camera.x = premierVillage.x; PG.camera.y = premierVillage.y;
  }
  PG.camera.zoom = 8;

  /* bouton Globe 3D */
  document.getElementById('btn-globe').onclick = () => PG.Globe.basculer();

  /* bouton d'aide : liste des commandes */
  document.getElementById('btn-aide').onclick = () => {
    document.getElementById('modale-aide').classList.add('ouvert');
  };

  /* Lancement de la boucle de jeu */
  PG.Boucle.demarrer();
  PG.notifier('Bienvenue dans PixelGod ! Bouton 🌍 Globe : vue planète 3D — touche ? pour l\u2019aide.');
};

/* Le script est chargé en fin de body : DOM prêt */
PG.demarrer();
