/* Alertes de prix : le téléphone surveille lui-même les cartes suivies, rien n'est envoyé à un serveur */
'use strict';
const passe = (w, e) => !!(w.cible && e != null && (w.s === 'h' ? e >= w.cible : e <= w.cible));
const motAl = (w) => (w.s === 'h' ? 'Vendre dès ' : 'Acheter sous ') + eur(w.cible);
/* ---------- à quel endroit relire le prix, sans l'appli ---------- */
function source(c, v, p) {
  if (!p) return null; if (p.us) return { t: 'us', j: `${c.s.id}-${c.no}`, g: p.g };
  if (!p.cm?.idProduct) return null; const r = S.reg.ref, o = r === 'low' ? ['low', 'trend', 'avg30'] : r === 'avg30' ? ['avg30', 'trend', 'avg7', 'low'] : ['trend', 'avg30', 'avg7', 'low'], rev = v.startsWith('reverse') && val1(p.cm, true) === p.e && val1(p.cm) !== p.e;
  return { t: 'cm', u: `${api}${c.s.j ? 'ja' : c.n2 ? 'en' : 'fr'}/cards/${encodeURIComponent(c.s.id + '-' + c.no)}`, p: p.cm.idProduct, o: rev ? o.map((k) => k + '-holo') : o };
}
let veT = 0, veDer = '';
async function majVeille() {
  if (!D) return; const L = [];
  if (S.reg.notif) for (const w of S.souhaits) { const c = carte(w.c); if (!c || c.libre || !w.cible) continue; const v = w.v || vDef(c), p = prixV(c, v), s = source(c, v, p); if (s) L.push({ k: w.c, n: `${c.nom} (${cod(c)} ${numero(c)})`, c: w.cible, s: w.s === 'h' ? 'h' : 'b', d: passe(w, p.e), ...s }); }
  const o = { usd: S.reg.usd, L }, t = JSON.stringify(o); if (t === veDer) return; veDer = t;
  if (pont?.suivre) { try { pont.suivre(t); } catch {} } else await ecrire('veille', o);
}
const prevoirV = () => { clearTimeout(veT); veT = setTimeout(majVeille, 1500); };
{ const w = ecrireSuivi; ecrireSuivi = async (k, v) => { const r = await w(k, v); if (k === 'etat') prevoirV(); return r; }; }
/* ---------- autorisation ---------- */
const APKV = !!pont && !pont.suivre; // ancien APK, sans notifications
/** 'oui', 'non' (à activer), 'refus', 'apk' (APK à mettre à jour), 'jamais' (appareil sans surveillance en fond) */
async function etatN() {
  if (APKV) return 'apk'; if (pont) return pont.notifs() === 'oui' ? (S.reg.notif ? 'oui' : 'non') : S.reg.notif ? 'refus' : 'non';
  const r = await navigator.serviceWorker?.getRegistration?.(); if (!r || !('periodicSync' in r) || !('Notification' in window)) return 'jamais';
  if (Notification.permission === 'denied') return 'refus'; return S.reg.notif && Notification.permission === 'granted' && (await r.periodicSync.getTags()).includes('prix') ? 'oui' : 'non';
}
async function brancher() {
  if (pont) { const ok = pont.notifs() === 'oui' || await new Promise((f) => { window.notifRep = f; pont.demanderNotifs(); }); return ok ? 'oui' : 'refus'; }
  if (await Notification.requestPermission() !== 'granted') return 'refus';
  try { const r = await navigator.serviceWorker.ready; await r.periodicSync.register('prix', { minInterval: 12 * 36e5 }); return 'oui'; } catch { return 'installe'; }
}
const MSGN = { refus: 'Les notifications de Reliure sont bloquées. Autorise-les dans les réglages du téléphone, puis reviens ici.', installe: 'Chrome demande d’abord d’installer Reliure sur l’écran d’accueil, et de l’utiliser un peu. Réessaie ensuite.' };
ACT.nOn = async (e) => { e.disabled = true; let r; try { r = await brancher(); } catch { r = 'refus'; } S.reg.notif = r === 'oui'; garder(); veDer = ''; await majVeille(); if (location.hash.startsWith('#/souhaits')) rendre(true); if (r === 'oui') toast('Notifications activées'); else feuille(`<h2 style="margin-top:0">Pas encore activé</h2><p>${MSGN[r]}</p><button class="b p l" id="nk">Compris</button>`, (f) => { $('#nk', f).onclick = () => fermer(); }); };
ACT.nOff = async () => { S.reg.notif = false; garder(); veDer = ''; await majVeille(); try { await (await navigator.serviceWorker?.getRegistration?.())?.periodicSync?.unregister('prix'); } catch {} rendre(true); toast('Notifications coupées'); };
const blocN = { oui: '<b>Notifications actives</b><p class="doux" style="margin:4px 0 12px">Ton téléphone vérifie les prix environ une fois par jour, même appli fermée.</p><button class="b" data-a="nOff">Couper</button>', non: '<b>Être prévenu sur le téléphone</b><p class="doux" style="margin:4px 0 12px">Une notification quand une carte atteint ton prix, même appli fermée.</p><button class="b p" data-a="nOn">Activer les notifications</button>', apk: '<b>Être prévenu sur le téléphone</b><p class="doux" style="margin:4px 0 12px">Il faut installer le nouvel APK une fois, par-dessus l’ancien. Ta collection reste en place.</p><a class="b p" target="_blank" rel="noopener" href="https://myteammateforever.com/telecharger/">Télécharger le nouvel APK</a>', jamais: '<p class="doux" style="margin:0">Tes alertes s’affichent quand tu ouvres l’appli. Cet appareil ne permet pas de vérifier les prix en arrière-plan.</p>' };
blocN.refus = blocN.non;
/* ---------- souhaits ---------- */
VUES.souhaits = () => {
  const L = S.souhaits.map((w) => ({ w, c: carte(w.c) })).filter((x) => x.c), A = L.filter((x) => x.w.s !== 'h'), V = L.filter((x) => x.w.s === 'h');
  const lig = ({ w, c }) => { const e = prixV(c, w.v)?.e, ok = passe(w, e); return ligne(c, `${esc(cod(c))} · ${esc(numero(c))}${w.no ? ' · ' + esc(w.no) : ''}`, `<b class="n ${ok ? 'plus' : ''}">${eur(e)}</b><small>${w.cible ? (ok ? 'atteint : ' : w.s === 'h' ? 'dès ' : 'sous ') + eur(w.cible) : 'sans objectif'}</small>`); };
  return `${tete('Souhaits', { ret: false, d: A.length ? `<button class="ic" data-a="partSouhaits" aria-label="Partager">${ic('part')}</button>` : '' })}${ongl('souhaits')}<div class="bloc" id="nbl" hidden></div>${A.length ? `${V.length ? '<h2>À acheter</h2>' : ''}${A.map(lig).join('')}` : ''}${V.length ? `<h2>À vendre</h2>${V.map(lig).join('')}` : ''}${L.length ? '' : '<p class="vide">Touche la cloche sur une carte pour la suivre et choisir le prix qui t’intéresse.</p>'}`;
};
{ const av = APRES.souhaits; APRES.souhaits = async (...a) => { av?.(...a); const e = $('#nbl'); if (!e) return; const x = await etatN().catch(() => 'jamais'); if (e.isConnected) { e.innerHTML = blocN[x]; e.hidden = false; } }; }
ACT.partSouhaits = () => partager('Ma liste de recherche', 'Je cherche :\n' + S.souhaits.filter((w) => w.s !== 'h').map((w) => { const c = carte(w.c); return `${c.nom} — ${cod(c)} ${numero(c)}`; }).join('\n'));
ACT.souhait = (e) => {
  const c = carte(e.dataset.k), w = S.souhaits.find((x) => x.c === c.k), v0 = w?.v || S.lots.find((l) => l.c === c.k)?.v || vDef(c); let s = w?.s || (possede(c.k) ? 'h' : 'b');
  feuille(`<h2 style="margin-top:0">${w ? 'Modifier l’alerte' : 'Suivre cette carte'}</h2><div class="seg" id="sn"><button data-s="b">Acheter</button><button data-s="h">Vendre</button></div><p class="doux" id="cx"></p><form class="f">${sel('v', 'Version', c.v.map((x) => [x, vNom(x)]), v0)}${ch('cible', 'Prix (€)', w?.cible)}<div class="rang t" id="rp"></div>${ch('no', 'Remarque', w?.no, { type: 'text', t: 1 })}<button class="b p t">Enregistrer</button>${w ? '<button type="button" class="b d t" id="sp">Ne plus suivre</button>' : ''}</form>`, (f) => {
    const F = $('form', f), maj = () => { const e = prixV(c, F.v.value)?.e; for (const b of $$('#sn button', f)) { b.classList.toggle('on', b.dataset.s === s); b.setAttribute('aria-pressed', b.dataset.s === s); } $('#cx', f).textContent = `${s === 'h' ? 'Alerte quand la cote atteint ou dépasse ton prix.' : 'Alerte quand la cote passe sous ton prix.'} ${e ? `Cote actuelle : ${eur(e)}.` : 'Pas de cote pour cette version.'}`; $('#rp', f).innerHTML = e ? [10, 20, 30].map((n) => `<button type="button" class="b" data-p="${(e * (1 + (s === 'h' ? n : -n) / 100)).toFixed(2)}">${s === 'h' ? '+' : '−'}${n} %</button>`).join('') : ''; for (const b of $$('#rp button', f)) b.onclick = () => { F.cible.value = b.dataset.p.replace('.', ','); }; };
    for (const b of $$('#sn button', f)) b.onclick = () => { s = b.dataset.s; maj(); }; F.v.addEventListener('change', maj); maj();
    soumettre(f, (x) => { const o = { c: c.k, cible: nb(x.cible), v: x.v, no: x.no, d: w?.d || jour(), s }; o.vu = passe(o, prixV(c, x.v)?.e); if (w) Object.assign(w, o); else S.souhaits.push(o); garder(); fermer(() => { rendre(true); toast(o.cible ? o.vu ? 'Déjà au prix voulu !' : 'Alerte enregistrée' : 'Carte suivie, sans alerte'); }); });
    $('#sp', f)?.addEventListener('click', () => { S.souhaits = S.souhaits.filter((x) => x !== w); garder(); fermer(() => { rendre(true); toast('Carte retirée'); }); });
  });
};
/* ---------- à l'ouverture : les prix atteints depuis la dernière fois ---------- */
function direAlertes() {
  if (!D) return; const N = []; let ch = false;
  for (const w of S.souhaits) { const c = carte(w.c), e = c && prixV(c, w.v)?.e; if (e == null) continue; const ok = passe(w, e); if (ok && !w.vu) N.push({ w, c, e }); else if (!ok && w.vu) { w.vu = false; ch = true; } }
  if (N.length && !occupe()) { for (const x of N) x.w.vu = true; ch = true; feuille(`<h2 style="margin-top:0">${N.length > 1 ? `${N.length} cartes ont atteint ton prix` : 'Une carte a atteint ton prix'}</h2>${N.map((x) => ligne(x.c, motAl(x.w), `<b class="n plus">${eur(x.e)}</b>`)).join('')}<p class="doux">Vérifie les vraies ventes avant de te décider.</p><button class="b p l" id="al">Voir mes souhaits</button>`, (f) => { $('#al', f).onclick = () => fermer(() => aller('souhaits')); for (const a of $$('a[href^="#/"]', f)) a.onclick = (e) => { e.preventDefault(); const h = a.getAttribute('href'); fermer(() => { location.hash = h; }); }; }); }
  if (ch) garder(); prevoirV();
}
{ const av = majPrix; majPrix = async (...a) => { const r = await av(...a); setTimeout(direAlertes, 900); return r; }; }
addEventListener('hashchange', () => setTimeout(() => { if (!enCours) direAlertes(); }, 1200));
/* l'autorisation périodique peut être retirée par le système : on la remet en silence */
(async () => { for (let i = 0; i < 100 && !D; i++) await new Promise((r) => setTimeout(r, 200)); if (S.reg.notif && !pont && 'Notification' in window && Notification.permission === 'granted') try { await (await navigator.serviceWorker.ready).periodicSync?.register('prix', { minInterval: 12 * 36e5 }); } catch {} })();
navigator.serviceWorker?.addEventListener('message', (e) => { if (/^#\//.test(e.data?.aller || '')) location.hash = e.data.aller; });
