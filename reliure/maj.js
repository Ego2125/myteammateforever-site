/* Mises à jour : le contenu vient du site, donc jamais besoin de réinstaller l'APK */
'use strict';
const VER = '20261223080000'; let majV = null, majVu = '', majT = 0;
const lireV = async () => { const r = await fetch('version.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
const notes = (x) => `<ul class="mjl">${(x.notes || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
/* on n'interrompt ni une fiche ouverte, ni un scan, ni un échange */
const occupe = () => pileF || !$('#plein').hidden || document.hidden || ['scan', 'echange', 'centrage'].includes(route()[0]) || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
function montrerMaj() {
  if (!majV || majVu === majV.v || !D || occupe()) return; majVu = majV.v;
  feuille(`<div class="mj"><img src="icon-192.png" alt=""><h2>Mise à jour disponible</h2><p class="doux">Bindex ${esc(majV.nom)}</p></div>${notes(majV)}<p class="doux">Ta collection reste en place.</p><button class="b p l" id="mjo">Mettre à jour</button><button class="b l" id="mjn" style="margin-top:8px">Plus tard</button>`, (f) => { $('#mjn', f).onclick = () => fermer(); $('#mjo', f).onclick = installerMaj; });
}
async function installerMaj(e) {
  const b = e?.currentTarget; if (b) { b.disabled = true; b.textContent = 'Mise à jour…'; }
  try { await Promise.all([ecrire('etat', S), ecrire('prix', P)]); } catch { if (b) { b.disabled = false; b.textContent = 'Réessayer'; } toast('Enregistrement impossible, mise à jour annulée'); return; }
  try { const L = ['./', 'app.js', 'app.css', 'extra.js', 'extra.css', 'dresseur.js', 'accueil.js', 'maj.js', 'nuage.js', 'alertes.js', 'amis.js', 'emblemes.js', 'bilan.js', 'valise3d.js', 'gradees.js', 'ventes.js', 'etagere.js', 'confort.js', 'scelles.json', 'chine.json', 'cartes.json', 'prix-jp.json', 'nouveautes.json'], R = await Promise.all(L.map((u) => fetch(u, { cache: 'reload' }))); if (R.some((r) => !r.ok)) throw 0; await (await navigator.serviceWorker?.getRegistration())?.update(); }
  catch { if (b) { b.disabled = false; b.textContent = 'Réessayer'; } toast('Pas de connexion, réessaie plus tard'); return; }
  location.reload();
}
async function chercherMaj(force) {
  if (!force && Date.now() - majT < 10 * 6e4) return montrerMaj(); majT = Date.now();
  try { const x = await lireV(); majV = x.v > VER ? x : null; if (force) majVu = ''; if (majV) montrerMaj(); return majV ? 1 : 0; } catch { return -1; }
}
ACT.verMaj = async (e) => { e.disabled = true; const r = await chercherMaj(true); e.disabled = false; if (r === 0) toast('Bindex est à jour'); else if (r === -1) toast('Pas de connexion'); };
{ const av = VUES.reglages; VUES.reglages = () => av().replace('<h2>Connexion</h2>', `<h2>Mises à jour</h2><p class="doux" id="vern">L’appli se met à jour toute seule, sans réinstaller l’APK.</p><button class="b" data-a="verMaj">Chercher une mise à jour</button><h2>Connexion</h2>`); const ap = APRES.reglages; APRES.reglages = (...a) => { ap?.(...a); lireV().then((x) => { const p = $('#vern'); if (p && x.v === VER) p.textContent = `Version ${x.nom}. L’appli se met à jour toute seule, sans réinstaller l’APK.`; }).catch(() => {}); }; }
document.addEventListener('visibilitychange', () => { if (!document.hidden) chercherMaj(); });
addEventListener('hashchange', () => setTimeout(montrerMaj, 600));
setInterval(() => { if (!document.hidden) chercherMaj(); }, 15 * 6e4);
/* au premier lancement d'une nouvelle version : les nouveautés, une seule fois */
(async () => {
  for (let i = 0; i < 100 && !D; i++) await new Promise((r) => setTimeout(r, 200)); if (!D) return;
  await new Promise((r) => setTimeout(r, 2500)); let x; try { x = await lireV(); } catch { return; }
  if (x.v > VER) { majT = Date.now(); majV = x; montrerMaj(); return; }
  const neuf = !S.lots.length && !S.reg.ver; if (S.reg.ver === x.nom) return; if (!neuf && occupe()) return; S.reg.ver = x.nom; garder();
  if (!neuf) feuille(`<div class="mj"><img src="icon-192.png" alt=""><h2>Bindex est à jour</h2><p class="doux">Version ${esc(x.nom)}</p></div>${notes(x)}<button class="b p l" id="mjk">C’est parti</button>`, (f) => { $('#mjk', f).onclick = () => fermer(); });
})();
