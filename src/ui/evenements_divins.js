/* ============================================================
   PixelGod — Panneau des Événements divins
   Naître/disparaître un peuple, guerre/paix, héros, bénédiction,
   malédiction, désastres sur zone dessinée.
   ============================================================ */
window.PG = window.PG || {};

/* Mode "zone dessinée" : le joueur trace un rectangle, le désastre
   choisi est appliqué au centre et sur tout le tracé */
PG.zoneDesastre = null; /* {desastre, x0, y0} */

PG.ouvrirEvenementsDivins = function () {
  const m = document.getElementById('modale-divins');
  m.classList.add('ouvert');
  const corps = m.querySelector('.corps');
  const especesCiv = PG.DATA.especes.filter(e => e.type === 'civilise');
  const royaumes = () => PG.monde.royaumes.map(r => `<option value="${r.id}">${r.banniere} ${r.nom}</option>`).join('');
  const desastres = Object.entries(PG.DESASTRES).map(([id, d]) => `<option value="${id}">${d.nom}</option>`).join('');

  corps.innerHTML = `
    <h3>🌟 Faire naître un peuple</h3>
    <div class="ligne-form">
      <select id="dv-espece">${especesCiv.map(e => `<option value="${e.id}">${e.nom}</option>`).join('')}</select>
      <input type="text" id="dv-nom" placeholder="Nom du royaume (aléatoire si vide)">
      <input type="text" id="dv-village" placeholder="Nom du village (aléatoire si vide)">
      <input type="number" id="dv-pop" value="6" min="1" max="50" title="Population initiale">
      <label class="champ bascule"><span>Stats héroïques</span><input type="checkbox" id="dv-stats"></label>
      <label class="champ bascule"><span>Armés dès le départ</span><input type="checkbox" id="dv-armes" checked></label>
      <button class="btn-action or" id="dv-naitre">Puis cliquez la carte pour fonder</button>
    </div>
    <h3>💀 Faire disparaître un peuple</h3>
    <div class="ligne-form">
      <select id="dv-roi">${royaumes()}</select>
      <select id="dv-methode">
        <option value="extinction">Extinction directe</option>
        <option value="peste">Peste ciblée</option>
        <option value="famine">Famine</option>
        <option value="zombies">Invasion de zombies</option>
        <option value="guerre_sainte">Guerre sainte</option>
        <option value="deluge">Déluge sur son territoire</option>
        <option value="sterilite">Malédiction de stérilité</option>
      </select>
      <button class="btn-action rouge" id="dv-disparaitre">Exécuter</button>
    </div>
    <h3>⚔️ Guerre et paix</h3>
    <div class="ligne-form">
      <select id="dv-g1">${royaumes()}</select> <span class="indice">contre</span>
      <select id="dv-g2">${royaumes()}</select>
      <button class="btn-action rouge" id="dv-guerre">Déclarer la guerre</button>
      <button class="btn-action" id="dv-paix">Signer la paix</button>
    </div>
    <h3>✨ Grâces et fléaux</h3>
    <div class="ligne-form">
      <select id="dv-roi2">${royaumes()}</select>
      <button class="btn-action or" id="dv-heros">Élire un héros</button>
      <button class="btn-action or" id="dv-benir">Bénir</button>
      <button class="btn-action rouge" id="dv-maudire">Maudire</button>
    </div>
    <h3>🌩️ Désastre sur zone dessinée</h3>
    <div class="ligne-form">
      <select id="dv-desastre">${desastres}</select>
      <button class="btn-action avert" id="dv-zone">✏️ Dessiner une zone</button>
    </div>
    <p class="indice" id="dv-zone-indice"></p>`;

  const E = PG.EVENEMENTS_DIVINS, M = () => PG.monde;

  /* Naissance d'un peuple : arme le "pinceau de fondation", le clic
     sur la carte (outil _naitre) fonde le royaume choisi */
  corps.querySelector('#dv-naitre').onclick = () => {
    PG.outilActif = {
      id: 'village', nom: 'Fondation de peuple',
      espece: corps.querySelector('#dv-espece').value,
      _divin: {
        nomRoyaume: corps.querySelector('#dv-nom').value || undefined,
        nomVillage: corps.querySelector('#dv-village').value || undefined,
        population: +corps.querySelector('#dv-pop').value || 6,
        arme: corps.querySelector('#dv-armes').checked ? 'epee' : null,
        stats: corps.querySelector('#dv-stats').checked ? { pv: 200, atk: 25, def: 15, fert: 0.5 } : null
      }
    };
    m.classList.remove('ouvert');
    PG.notifier('Cliquez la carte pour faire naître ce peuple.');
  };

  corps.querySelector('#dv-disparaitre').onclick = () => {
    E.disparaitrePeuple(M(), +corps.querySelector('#dv-roi').value, corps.querySelector('#dv-methode').value);
  };
  corps.querySelector('#dv-guerre').onclick = () => {
    E.guerre(M(), +corps.querySelector('#dv-g1').value, +corps.querySelector('#dv-g2').value);
  };
  corps.querySelector('#dv-paix').onclick = () => {
    E.paix(M(), +corps.querySelector('#dv-g1').value, +corps.querySelector('#dv-g2').value);
  };
  corps.querySelector('#dv-heros').onclick = () => E.elireHero(M(), +corps.querySelector('#dv-roi2').value);
  corps.querySelector('#dv-benir').onclick = () => E.benir(M(), +corps.querySelector('#dv-roi2').value);
  corps.querySelector('#dv-maudire').onclick = () => E.maudire(M(), +corps.querySelector('#dv-roi2').value);

  /* Zone dessinée : le prochain glisser sur la carte trace un
     rectangle ; chaque point du tracé reçoit le désastre */
  corps.querySelector('#dv-zone').onclick = () => {
    PG.zoneDesastre = { desastre: corps.querySelector('#dv-desastre').value, trace: [] };
    m.classList.remove('ouvert');
    PG.notifier('Glissez sur la carte pour dessiner la zone du désastre.');
  };
};

/* Applique un désastre le long du tracé dessiné par le joueur */
PG.appliquerZoneDesastre = function (x, y) {
  const z = PG.zoneDesastre;
  if (!z) return false;
  const m = PG.monde;
  const d = PG.DESASTRES[z.desastre];
  if (!d) { PG.zoneDesastre = null; return false; }
  d.fonction(m, x, y, Math.max(4, (PG.taillePinceau / 2) | 0));
  m.stats.catastrophes++;
  return true;
};
