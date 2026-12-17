/* ============================================================
   PixelGod — Minimap : vue d'ensemble du monde + rectangle de
   la vue courante ; clic pour y déplacer la caméra.
   ============================================================ */
window.PG = window.PG || {};

PG.dessinerMinimap = function () {
  const cv = document.getElementById('minimap');
  const m = PG.monde;
  if (!cv || !m || !m.carte || !PG.Rendu.mondeCanvas) return;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(PG.Rendu.mondeCanvas, 0, 0, cv.width, cv.height);
  /* rectangle de la vue */
  const cam = PG.camera;
  const echelle = cv.width / m.carte.l;
  const w = (cam.canvas.width / cam.zoom) * echelle;
  const h = (cam.canvas.height / cam.zoom) * echelle;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1;
  g.strokeRect(cam.x * echelle - w / 2, cam.y * echelle - h / 2, w, h);
};

PG.initMinimap = function () {
  const cv = document.getElementById('minimap');
  if (!cv) return;
  cv.addEventListener('mousedown', (e) => {
    const r = cv.getBoundingClientRect();
    const m = PG.monde;
    if (!m || !m.carte) return;
    PG.camera.x = (e.clientX - r.left) / r.width * m.carte.l;
    PG.camera.y = (e.clientY - r.top) / r.height * m.carte.h;
    PG.camera.clamp(m.carte);
  });
};
