/* ============================================================
   PixelGod — Paramètres par défaut (fichier ÉDITABLE)
   Ces valeurs sont chargées au démarrage puis modifiables en jeu
   via le panneau Paramètres ; elles sont aussi sauvegardées avec
   chaque monde.
   ============================================================ */
window.PG_DATA = window.PG_DATA || {};
window.PG_DATA.parametres = {
  vitesse: 1,              /* 0 = pause, 1, 2, 5 ou 50 */
  frequenceDesastres: 1,   /* multiplicateur (0.25 à 4) */
  agressiviteMonstres: 1,  /* multiplicateur d'agressivité (0 à 3) */
  natalite: 1,             /* multiplicateur de natalité */
  mortalite: 1,            /* multiplicateur de mortalité */
  generosite: 1,           /* générosité des récoltes */
  armeeMax: 40,            /* guerriers max par royaume */
  popMax: 1500,            /* population totale max du monde */
  faim: true,              /* les créatures doivent manger */
  vieillissement: true,    /* les créatures vieillissent et meurent */
  reproduction: true,      /* les créatures se reproduisent */
  meteo: true,             /* la pluie éteint les incendies */
  frontieres: true,        /* afficher les frontières des royaumes */
  spritesDetailles: true,  /* sprites détaillés vs points de couleur */
  grille: false,           /* afficher la grille de tiles */
  /* Événements automatiques : {actif, frequence} copiés depuis events.js */
  evenementsAuto: {},
  /* Modificateurs climatiques temporaires (érés glaciaires, canicules) */
  tempModif: 0             /* -1 (glacial) à +1 (caniculaire) */
};
