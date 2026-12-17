/* ============================================================
   PixelGod — Matrice de relations entre espèces (fichier ÉDITABLE)
   Pour chaque paire "a|b" (a et b triés par ordre alphabétique),
   une valeur de -100 (haine) à +100 (amour).
   Les paires absentes utilisent la valeur par défaut du type :
     - civilisé / civilisé : 0 (neutre)
     - civilisé / sauvage  : -30 (méfiance)
     - sauvage  / sauvage  : -10
   Effets : > +40 → alliance/cohabitation/commerce ; < -40 → attaque
   à vue et guerre entre royaumes ; < -70 → malus aux enfants mixtes.
   ============================================================ */
window.PG_DATA = window.PG_DATA || {};
window.PG_DATA.relations = {
  defauts: { 'civilise|civilise': 0, 'civilise|sauvage': -30, 'sauvage|sauvage': -10 },
  paires: {
    'elfe|humain': 60,            /* amis historiques */
    'elfe|orc': -90,              /* ennemis héréditaires */
    'humain|orc': -70,
    'nain|orc': -60,
    'nain|humain': 50,
    'gnome|humain': 45,
    'gnome|nain': 55,
    'gobelin|amazone': -70, 'gobelin|elfe': -80, 'gobelin|gnome': -70,
    'gobelin|humain': -70, 'gobelin|nain': -75, 'gobelin|nain_profondeur': -60,
    'gobelin|nomade': -65, 'gobelin|orc': -40, 'gobelin|peuple_ciel': -60,
    'gobelin|peuple_lave': -50, 'gobelin|reptilien': -50,
    'gobelin|homme_lezard': -50, 'gobelin|fee': -80,
    'amazone|humain': 30, 'amazone|elfe': 40,
    'nomade|humain': 35, 'nomade|amazone': 25,
    'reptilien|homme_lezard': 70, 'reptilien|humain': -30,
    'fee|elfe': 80, 'fee|licorne': 70, 'fee|humain': 30,
    'nain_profondeur|nain': 60, 'nain_profondeur|peuple_lave': 20,
    'peuple_ciel|humain': 20, 'peuple_ciel|fee': 40, 'peuple_ciel|dragon_or': 30,
    'peuple_lave|demon': 40, 'peuple_lave|dragon_feu': 30, 'peuple_lave|humain': -40,
    'dragon_feu|dragon_glace': -80, 'dragon_feu|dragon_or': -40,
    'dragon_glace|dragon_or': -40,
    'demon|humain': -95, 'demon|elfe': -90, 'demon|nain': -80, 'demon|fee': -85,
    'demon|demon': 60,
    'zombie|humain': -95, 'zombie|elfe': -90, 'zombie|orc': -80,
    'zombie|nain': -80, 'zombie|gobelin': -70, 'zombie|zombie': 80,
    'squelette|zombie': 50, 'squelette|humain': -85, 'squelette|demon': 20,
    'mort_vivant|squelette': 50, 'mort_vivant|zombie': 50, 'mort_vivant|humain': -85,
    'loup|humain': -20, 'loup|elfe': -10, 'loup|loup': 60,
    'ours_polaire|humain': -30, 'ours_polaire|loup': -20,
    'serpent|humain': -35, 'serpent|scorpion': 20,
    'aigle|serpent': -40, 'aigle|humain': -10,
    'requin|baleine': -40, 'requin|humain': -40, 'requin|kraken': -30,
    'kraken|baleine': -30, 'kraken|humain': -50,
    'fantome|humain': -50, 'fantome|demon': -30, 'fantome|mort_vivant': 30,
    'licorne|humain': 30, 'licorne|phenix': 40, 'licorne|enchante': 0,
    'phenix|dragon_feu': 20, 'phenix|humain': 10,
    'golem_pierre|humain': 10, 'golem_pierre|nain': 30, 'golem_pierre|golem_lave': -20,
    'golem_lave|demon': 20, 'golem_lave|dragon_feu': 20,
    'blob_acide|gobelin': -30, 'blob_acide|blob_acide': 50,
    'crabe_geant|requin': -30, 'crabe_geant|humain': -20,
    'wyverne|dragon_feu': -30, 'wyverne|aigle': -30, 'wyverne|humain': -45
  }
};
