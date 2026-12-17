/* ============================================================
   PixelGod — Éditeur de relations entre espèces
   Tableau complet des paires, curseur de -100 (haine) à +100
   (amour), presets fournis et personnalisés (localStorage).
   ============================================================ */
window.PG = window.PG || {};

PG.PRESETS_RELATIONS = [
  { nom: 'Classique (fourni)', appliquer: () => { /* revient aux données du fichier */ PG.DATA.relations.paires = JSON.parse(JSON.stringify(PG.RELATIONS_ORIGINE)); } },
  { nom: 'Paix mondiale', appliquer: () => { for (const k in PG.DATA.relations.paires) PG.DATA.relations.paires[k] = 80; } },
  { nom: 'Guerre de tous contre tous', appliquer: () => { for (const k in PG.DATA.relations.paires) PG.DATA.relations.paires[k] = -90; } },
  { nom: 'Civilisés unis vs monstres', appliquer: () => {
      for (const [k, v] of Object.entries(PG.RELATIONS_ORIGINE)) {
        const [a, b] = k.split('|');
        const ea = PG.especeParId(a), eb = PG.especeParId(b);
        PG.DATA.relations.paires[k] = (ea?.type === 'civilise' && eb?.type === 'civilise') ? 90 : v;
      }
    } }
];

PG.ouvrirRelations = function () {
  const m = document.getElementById('modale-relations');
  m.classList.add('ouvert');
  PG.rendreRelations();
};

PG.rendreRelations = function () {
  const corps = document.getElementById('relations-corps');
  const especes = PG.DATA.especes;
  const paires = [];
  for (let i = 0; i < especes.length; i++)
    for (let j = i + 1; j < especes.length; j++) paires.push([especes[i], especes[j]]);

  const lignes = paires.map(([a, b]) => {
    const cle = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id;
    const val = PG.DATA.relations.paires[cle] ?? 0;
    const etat = val > 40 ? '❤️ alliance' : val < -40 ? '⚔️ guerre' : val < -70 ? '💀 haine' : '— neutre';
    return `<tr>
      <td><span class="pastille" style="background:${a.couleur}"></span>${a.nom}</td>
      <td><span class="pastille" style="background:${b.couleur}"></span>${b.nom}</td>
      <td class="rel-val" data-cle="${cle}">${val}</td>
      <td><input type="range" min="-100" max="100" value="${val}" data-cle="${cle}" class="rel-slider"></td>
      <td class="rel-etat">${etat}</td></tr>`;
  }).join('');

  corps.innerHTML = `
    <div class="relations-outils">
      <label class="champ"><span>Preset</span>
        <select id="rel-preset">
          <option value="">— choisir un preset —</option>
          ${PG.PRESETS_RELATIONS.map((p, i) => `<option value="${i}">${p.nom}</option>`).join('')}
        </select></label>
      <button class="btn-action" id="rel-perso">💾 Enregistrer comme preset perso</button>
      <button class="btn-action" id="rel-charge-perso">📂 Charger preset perso</button>
      <button class="btn-action" id="rel-defaut">↺ Valeurs du fichier relations.js</button>
    </div>
    <div class="relations-table">
    <table class="table-stats"><thead><tr>
      <th>Espèce A</th><th>Espèce B</th><th>Valeur</th><th>Curseur −100 → +100</th><th>Effet</th>
    </tr></thead><tbody>${lignes}</tbody></table></div>
    <p class="indice">Les modifications s'appliquent en direct. « Preset perso » :
    stocké dans votre navigateur (localStorage, clé pixelgod_preset_relations).</p>`;

  corps.querySelectorAll('.rel-slider').forEach(s => {
    s.oninput = () => {
      PG.DATA.relations.paires[s.dataset.cle] = +s.value;
      const ligne = s.closest('tr');
      ligne.querySelector('.rel-val').textContent = s.value;
      const v = +s.value;
      ligne.querySelector('.rel-etat').textContent = v > 40 ? '❤️ alliance' : v < -70 ? '💀 haine' : v < -40 ? '⚔️ guerre' : '— neutre';
    };
  });
  corps.querySelector('#rel-preset').onchange = (e) => {
    const p = PG.PRESETS_RELATIONS[+e.target.value];
    if (p) { p.appliquer(); PG.rendreRelations(); PG.notifier(`Preset « ${p.nom} » appliqué.`); }
  };
  corps.querySelector('#rel-defaut').onclick = () => {
    PG.DATA.relations.paires = JSON.parse(JSON.stringify(PG.RELATIONS_ORIGINE));
    PG.rendreRelations();
  };
  corps.querySelector('#rel-perso').onclick = () => {
    try { localStorage.setItem('pixelgod_preset_relations', JSON.stringify(PG.DATA.relations.paires)); PG.notifier('Preset perso enregistré.'); }
    catch (e) { PG.notifier('Enregistrement impossible.'); }
  };
  corps.querySelector('#rel-charge-perso').onclick = () => {
    const json = localStorage.getItem('pixelgod_preset_relations');
    if (!json) return PG.notifier('Aucun preset perso enregistré.');
    try { PG.DATA.relations.paires = JSON.parse(json); PG.rendreRelations(); PG.notifier('Preset perso chargé.'); }
    catch (e) { PG.notifier('Preset perso illisible.'); }
  };
};
