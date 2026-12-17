/* ============================================================
   PixelGod — Statistiques en direct : population par espèce,
   graphique de population par royaume, compteurs, ères.
   ============================================================ */
window.PG = window.PG || {};

PG.mettreAJourStats = function () {
  const m = PG.monde;
  if (!m || !m.carte) return;
  /* compteurs de la barre supérieure (toujours mis à jour) */
  const haut = document.getElementById('barre-info');
  if (haut) {
    haut.innerHTML = `An <b>${m.annee()}</b> · ⏳ ×${PG.parametres.vitesse} · 👥 ${m.creatures.length}
      · 🏘️ ${m.villages.length} · 🏰 ${m.royaumes.length}
      · 🌸 ${m.stats.naissances} · ⚰️ ${m.stats.morts} · ⚔️ ${m.stats.guerres} · ☄️ ${m.stats.catastrophes}
      · Ère : <b>${m.ereActuelle}</b>`;
  }
  const el = document.getElementById('stats-corps');
  if (!el) return;
  const panneau = document.getElementById('panneau-stats');
  if (!panneau || !panneau.classList.contains('ouvert')) return; /* panneau fermé */

  /* population par espèce */
  const popEsp = {};
  for (const c of m.creatures) popEsp[c.esp] = (popEsp[c.esp] || 0) + 1;
  const lignes = Object.entries(popEsp).sort((a, b) => b[1] - a[1])
    .map(([esp, n]) => {
      const e = PG.especeParId(esp);
      return `<tr><td><span class="pastille" style="background:${e ? e.couleur : '#888'}"></span>${e ? e.nom : esp}</td><td>${n}</td></tr>`;
    }).join('');
  /* population par royaume */
  const popR = {};
  for (const c of m.creatures) if (c.royaume >= 0) popR[c.royaume] = (popR[c.royaume] || 0) + 1;
  const lignesR = m.royaumes.map(r =>
    `<tr><td><span class="pastille" style="background:${r.couleur}"></span>${r.banniere} ${r.nom}</td><td>${popR[r.id] || 0}</td></tr>`
  ).join('') || '<tr><td>Aucun royaume</td></tr>';

  el.innerHTML = `
    <h3>Population par espèce (${m.creatures.length})</h3>
    <table class="table-stats">${lignes || '<tr><td>Monde vide</td></tr>'}</table>
    <h3>Population par royaume</h3>
    <table class="table-stats">${lignesR}</table>
    <h3>Graphique par royaume</h3>
    <canvas id="graph-royaumes" width="280" height="120"></canvas>
    <h3>Historique des ères</h3>
    <div class="liste-eres">${m.eres.slice(-8).reverse().map(e => `An ${e.annee} : ${e.nom}`).join('<br>')}</div>`;

  PG.dessinerGraphique();
};

/* Graphique linéaire : population par royaume dans le temps */
PG.dessinerGraphique = function () {
  const cv = document.getElementById('graph-royaumes');
  if (!cv) return;
  const g = cv.getContext('2d');
  g.fillStyle = '#101018';
  g.fillRect(0, 0, cv.width, cv.height);
  const hist = PG.monde.historiquePop;
  if (hist.length < 2) return;
  let maxPop = 10;
  for (const h of hist) for (const v of Object.values(h.pop)) maxPop = Math.max(maxPop, v);
  for (const r of PG.monde.royaumes) {
    g.strokeStyle = r.couleur;
    g.lineWidth = 1.5;
    g.beginPath();
    let premier = true;
    for (const h of hist) {
      const v = h.pop[r.id] || 0;
      const x = (cv.width * (h.annee - hist[0].annee)) / Math.max(1, hist[hist.length - 1].annee - hist[0].annee);
      const y = cv.height - (v / maxPop) * (cv.height - 8) - 4;
      if (premier) { g.moveTo(x, y); premier = false; } else g.lineTo(x, y);
    }
    g.stroke();
  }
  g.fillStyle = '#8a8a9a';
  g.font = '9px sans-serif';
  g.fillText('max ' + maxPop, 4, 10);
};
