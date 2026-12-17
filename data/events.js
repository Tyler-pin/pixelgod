/* ============================================================
   PixelGod — Événements automatiques du monde (fichier ÉDITABLE)
   actif      : true = l'événement peut se déclencher tout seul
   frequence  : intervalle moyen entre deux déclenchements, en années
   Ces événements sont jouables manuellement via le panneau
   "Événements divins" même s'ils sont désactivés ici.
   ============================================================ */
window.PG_DATA = window.PG_DATA || {};
window.PG_DATA.evenements = [
  { id:'epidemie',    nom:'Épidémie',              actif:true,  frequence:8  },
  { id:'famine',      nom:'Famine',                actif:true,  frequence:10 },
  { id:'revolte',     nom:'Révolte',               actif:true,  frequence:14 },
  { id:'assassinat',  nom:'Assassinat de roi',     actif:true,  frequence:16 },
  { id:'heros',       nom:'Naissance d\u2019un héros', actif:true, frequence:12 },
  { id:'invasion',    nom:'Invasion de monstres',  actif:true,  frequence:20 },
  { id:'meteorite',   nom:'Météorite',             actif:true,  frequence:25 },
  { id:'ere_glaciaire', nom:'Ère glaciaire',       actif:true,  frequence:60 },
  { id:'reveil_dragon', nom:'Réveil d\u2019un dragon', actif:true, frequence:40 },
  { id:'prophete',    nom:'Apparition d\u2019un prophète', actif:true, frequence:30 }
];
