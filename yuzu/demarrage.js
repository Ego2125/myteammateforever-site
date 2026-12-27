'use strict';
// Relais TMDB commun : dès que la clé est posée sur le serveur, l'appli l'utilise toute seule
async function relais() {
  if (regl.cle) return;
  let r; try { r = await json(SERVEUR.url + '/functions/v1/generique-tmdb/etat'); } catch { return; }
  if (!!r.pret === regl.serveur) return;
  await regler('serveur', !!r.pret); VIV = PRO = soirX = null; if (r.pret) for (const m of lib.values()) if (m.id[0] === 'f' && !m.poster) m.maj = 0; ficheAct = persAct = resAct = null; qAct = ''; if (route()[0] !== 'fiche' && route()[0] !== 'quiz') rendreDoux();
  if (r.pret && [...lib.values()].some(m => m.id[0] === 'z')) { const x = await migrer((i, n) => toast(`Passage de ta liste en français : ${i}/${n}`)); if (x.ok) { toast(`${pl(x.ok, 'série passée', 'séries passées')} en français`); if (route()[0] !== 'fiche') rendre(true); } }
}
(async () => {
  try {
    for (const k of Object.keys(regl)) { const v = await lire('regl', k); if (v !== undefined) regl[k] = v; }
    regl.notifDemande = await lire('regl', 'notifDemande');
    (await tout('suivi')).forEach(m => lib.set(m.id, m));
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch { toast('Le stockage du téléphone est bloqué, ta liste ne sera pas gardée'); }
  document.documentElement.dataset.acc = regl.accent;
  await appliquerCoches(); rendre(); planifier(); envoyerCopie(); nouveauxBadges(true); if (!regl.tuto && !lib.size) tuto(); chargerHub().then(() => setTimeout(popupDuel, 900));
  relais();
  // L'APK prévient quand une nouvelle version est en ligne ; la version web se met à jour seule
  if (Natif) json(SITE + 'yuzu/version.json?t=' + Date.now()).then(v => { if (v.code > CODE) { nouvelle = String(v.nom); if (route()[0] === 'accueil') rendreDoux(); } }).catch(() => {});
  else if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (await rafraichir()) { if (['accueil', 'avoir', 'agenda'].includes(route()[0])) rendreDoux(); }
})();
