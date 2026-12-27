'use strict';
/* Duels du jour, palmarès, carte de profil */

/* ---------- Carrousel ---------- */
const resteJ = () => { if (!JOUR) return ''; const s = Math.max(0, JOUR.reste - (Date.now() - JOUR.ts) / 1000); return s >= 3600 ? `encore ${Math.floor(s / 3600)} h` : `encore ${Math.max(1, Math.floor(s / 60))} min`; };
function carrousel() {
  if (!JOUR) return VOTES ? '<p class="vide" style="padding-top:0">Les duels du jour ne se chargent pas. Vérifie ta connexion.</p>' : '<div class="att">Chargement des duels du jour</div>';
  if (JOUR.jour !== auj() && JOUR.reste - (Date.now() - JOUR.ts) / 1000 < 0) { hubTs = 0; }
  const l = CATJ.map(([c, t]) => { const d = duelJour(c); return d ? carteDuel(d, `${t}, ${resteJ()}`) : ''; }).filter(Boolean), t = carteTournoi();
  const c = [...l, ...(t ? [t] : [])]; return `<div class="carZ"><div class="car" tabindex="0" aria-label="Duels du jour">${c.join('')}</div><div class="ptsC" aria-hidden="true">${c.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>`;
}
function pointsCar() { const z = $('.car'); if (!z) return; const maj = () => { const e = z.children, m = z.scrollLeft + z.clientWidth / 2; let k = 0; [...e].forEach((x, i) => { if (x.offsetLeft < m) k = i; }); document.querySelectorAll('.ptsC i').forEach((x, i) => x.classList.toggle('on', i === k)); }; z.addEventListener('scroll', maj, { passive: true }); maj(); }
const gagnantD = (d, v) => v[0] === v[1] ? null : v[0] > v[1] ? d.a : d.b;
function coupeHier() {
  const h = JOUR ? CATJ.map(([c]) => { const x = JOUR.hier[c], d = x && trouveDuel(x.id); return d && gagnantD(d, x.v); }).filter(Boolean) : [];
  return `<button class="coupeB" data-a="va" data-h="palmares"><span class="cpe">${ic('coupe')}</span><span><b>${h.length ? 'Les gagnants d’hier' : 'Le classement'}</b><span class="doux">${h.length ? esc(h.map(x => x.t).join(', ')) : 'Les gagnants du jour arrivent ici à minuit'}</span></span>${ic('ret')}</button>`;
}

/* ---------- Palmarès ---------- */
let PAL = { m: 'mois', cat: 'tout', dec: 0 }, palC = {}, palL = [];
function periode() { // dates de la période affichée ; « dec » recule d'un mois ou d'un an
  const d = new Date(); if (PAL.m === 'hier') { const h = dansJours(-1); return [h, h, 'Hier']; }
  if (PAL.m === 'annee') { const a = d.getFullYear() - PAL.dec; return [`${a}-01-01`, `${a}-12-31`, String(a)]; }
  const p = new Date(d.getFullYear(), d.getMonth() - PAL.dec, 1), f = new Date(p.getFullYear(), p.getMonth() + 1, 0); return [jourDe(p), jourDe(f), dateFr(jourDe(p), { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())];
}
async function lirePal(de, a) { const k = de + a; if (palC[k] && Date.now() - palC[k].ts < 3e5) return palC[k].l; const l = (await rpc('palmares', { p_votant: jeu().votant || crypto.randomUUID(), p_de: de, p_a: a }, true)).map(([j, c, id, x, y, m]) => ({ j, c, d: trouveDuel(id), v: [x, y, m] })).filter(x => x.d); palC[k] = { ts: Date.now(), l }; return l; }
function classer(l) { // une victoire par duel gagné, puis le nombre de voix
  const M = new Map(); for (const { d, v, c } of l) [[d.a, v[0], v[0] > v[1]], [d.b, v[1], v[1] > v[0]]].forEach(([x, n, g]) => { const k = norm(x.t) + c, y = M.get(k) || { x, c, g: 0, v: 0, n: 0 }; y.v += n; y.n++; if (g) y.g++; M.set(k, y); });
  return [...M.values()].sort((a, b) => b.g - a.g || b.v - a.v || a.x.t.localeCompare(b.x.t, 'fr'));
}
function resume(l) {
  const vt = l.reduce((s, x) => s + x.v[0] + x.v[1], 0), ch = CATJ.map(([c, t]) => [c, classer(l.filter(x => x.c === c)).find(x => x.g)]).filter(x => x[1]), mi = l.filter(x => x.v[2]), acc = mi.filter(x => x.v[0] !== x.v[1] && (x.v[0] > x.v[1]) === (x.v[2] === 1)).length, nn = mi.filter(x => x.v[0] !== x.v[1]).length;
  const pop = [...l].sort((a, b) => b.v[0] + b.v[1] - a.v[0] - a.v[1])[0], ser = [...l].filter(x => x.v[0] + x.v[1] > 3).sort((a, b) => Math.abs(a.v[0] - a.v[1]) / (a.v[0] + a.v[1]) - Math.abs(b.v[0] - b.v[1]) / (b.v[0] + b.v[1]) || b.v[0] + b.v[1] - a.v[0] - a.v[1])[0];
  return { vt, ch, moi: mi.length, acc: nn ? Math.round(acc / nn * 100) : 0, pop, ser };
}
const NOMC = { film: 'Film', serie: 'Série', anime: 'Animé' };
async function palmares() {
  const n = jeton, [de, a, titre] = periode(), tet = entete('Classement') + puces([['hier', 'Hier'], ['mois', 'Mois'], ['annee', 'Année']], PAL.m, 'palm') + (PAL.m === 'hier' ? '' : `<div class="moisnav"><button class="rond" data-a="pald" data-v="1" aria-label="Avant">${ic('ret')}</button><h2>${titre}</h2><button class="rond" data-a="pald" data-v="-1" aria-label="Après" style="transform:scaleX(-1)" ${PAL.dec ? '' : 'disabled'}>${ic('ret')}</button></div>`);
  vue.innerHTML = tet + '<div class="att">Chargement</div>'; await chargerHub(); if (!HUBC.length && !VOTES) await chargerFil(); let l; try { l = await lirePal(de, a); } catch { if (n === jeton) vue.innerHTML = tet + '<div class="vide"><p>Le classement ne se charge pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; } if (n !== jeton) return;
  if (!l.length) { vue.innerHTML = tet + `<div class="vide">${yuzu('dort')}<p>${PAL.dec || PAL.m === 'hier' ? 'Aucun duel terminé sur cette période.' : 'Les duels durent 24 h. Le premier classement s’affichera après minuit.'}</p></div>`; return; }
  const r = resume(l), f = PAL.cat === 'tout' ? l : l.filter(x => x.c === PAL.cat); palL = classer(f).slice(0, 40);
  vue.innerHTML = tet + (PAL.m === 'hier' ? '' : `<article class="carteF"><p class="cf">${ic('coupe')}${PAL.m === 'annee' ? 'Le récap de l’année' : 'Le résumé du mois'}</p><h3>${pl(r.vt, 'vote')} dans ${pl(l.length, 'duel')}</h3>${r.ch.map(([c, x]) => `<p class="chp"><span class="doux">${NOMC[c]}</span><b>${esc(x.x.t)}</b></p>`).join('')}${r.pop ? `<p class="chp"><span class="doux">Le plus voté</span><b>${esc(r.pop.d.a.t)} contre ${esc(r.pop.d.b.t)}</b></p>` : ''}${r.ser ? `<p class="chp"><span class="doux">Le plus serré</span><b>${esc(r.ser.d.a.t)} contre ${esc(r.ser.d.b.t)}, ${r.ser.v[0]} à ${r.ser.v[1]}</b></p>` : ''}${r.moi ? `<p class="chp"><span class="doux">Toi</span><b>${pl(r.moi, 'vote')}, d’accord avec la majorité ${r.acc} % du temps</b></p>` : ''}<div class="duobtn"><button class="btn" data-a="partagepal">${ic('envoi')}Partager</button></div></article>`)
    + `<div style="height:14px"></div>` + puces([['tout', 'Tout'], ['film', 'Films'], ['serie', 'Séries'], ['anime', 'Animés']], PAL.cat, 'palc')
    + palL.map((y, i) => `<div class="lig"><span class="rgc c${i < 3 && y.g ? i + 1 : 0}">${i < 3 && y.g ? ic('coupe') : i + 1}</span><span class="aff" style="width:42px" data-pal="${i}"><span class="nu">${esc(y.x.t)}</span></span><span class="mil"><b>${esc(y.x.t)}</b><span class="doux pt">${NOMC[y.c]}, ${pl(y.v, 'voix', 'voix')}</span></span><span class="scd">${y.g}<small>${y.g > 1 ? 'victoires' : 'victoire'}</small></span></div>`).join('');
  document.querySelectorAll('[data-pal]').forEach(async e => { try { const v = await visuel(palL[+e.dataset.pal].x); if (v.img && e.isConnected) e.insertAdjacentHTML('beforeend', `<img style="position:relative" src="${esc(v.img)}" alt="" loading="lazy">`); } catch {} });
}
// En fin d'année, une carte dans le fil mène au récapitulatif
async function carteRecap() {
  const z = $('#recapA'), d = new Date(), m = d.getMonth(), j = d.getDate(); if (!z || !(m === 11 && j >= 20 || m === 0 && j <= 15)) return; const an = d.getFullYear() - (m === 0 ? 1 : 0);
  try { const l = await lirePal(`${an}-01-01`, `${an}-12-31`); if (new Set(l.map(x => x.j)).size >= 7 && z.isConnected) z.innerHTML = `<article class="carteF"><p class="cf">${ic('coupe')}Récap ${an}</p><h3>L’année des duels</h3><p class="doux">Les champions de la communauté et tes votes de l’année.</p><div class="duobtn"><button class="btn plein" data-a="voirrecap" data-v="${m === 0 ? 1 : 0}">Voir le récap</button></div></article>`; } catch {}
}
async function imagePal(titre, r) {
  await Promise.all(['700 90px Affiche', '400 40px Barlow', '600 40px Affiche'].map(f => document.fonts.load(f))); const c = document.createElement('canvas'), L = 1080, H = 1350, g = c.getContext('2d'), lo = await chargeImg('yuzu-nom.svg'); c.width = L; c.height = H;
  g.fillStyle = '#0b3b47'; g.fillRect(0, 0, L, H); g.fillStyle = '#072d37'; g.fillRect(0, H - 130, L, 130);
  const T = (t, x, y, k, w, f, col, mx = L - 140) => { do g.font = `${w} ${k}px ${f}`; while (g.measureText(t).width > mx && (k -= 2) > 20); g.fillStyle = col; g.fillText(t, x, y); };
  T('Les champions de la communauté', 70, 130, 58, 600, 'Affiche', '#ffd34e'); T(titre, 70, 230, 104, 700, 'Affiche', '#fff'); T(`${pl(r.vt, 'vote')}${r.moi ? `, dont ${pl(r.moi, 'de moi', 'de moi')}` : ''}`, 70, 290, 40, 400, 'Barlow', '#b3cdd3');
  let y = 350; for (const [k, x] of r.ch) { g.fillStyle = '#124e5d'; g.beginPath(); g.roundRect(70, y, L - 140, 250, 28); g.fill(); const im = await visuel(x.x).then(v => chargeImg(v.img)).catch(() => null); g.save(); g.beginPath(); g.roundRect(100, y + 25, 134, 200, 14); g.clip(); g.fillStyle = '#1a6071'; g.fillRect(100, y + 25, 134, 200); if (im) { const s = Math.max(134 / im.width, 200 / im.height); g.drawImage(im, 167 - im.width * s / 2, y + 125 - im.height * s / 2, im.width * s, im.height * s); } g.restore(); T(NOMC[k], 270, y + 80, 38, 400, 'Barlow', '#b3cdd3'); T(x.x.t, 270, y + 150, 68, 700, 'Affiche', '#fff', 700); T(`${pl(x.g, 'victoire')}, ${pl(x.v, 'voix', 'voix')}`, 270, y + 200, 36, 400, 'Barlow', '#ffd34e'); y += 275; }
  if (lo) g.drawImage(lo, 60, H - 118, 280, 104); g.textAlign = 'right'; T('myteammateforever.com', L - 60, H - 54, 30, 400, 'Barlow', '#b3cdd3'); return c;
}

/* ---------- Carte de profil ---------- */
let STAT = null;
function recompenser(s) { // XP pour les avis publiés, aimés et mis en avant ; chaque palier ne compte qu'une fois
  STAT = s; const a = jeu().sa; let g = 0; for (const [k, x] of [['avis', 15], ['aimes', 5], ['boosts', 10]]) { const n = Math.max(0, (+s[k] || 0) - a[k]); if (n) { g += n * x; a[k] += n; } }
  if (g) { const n = gagner(g); toast(n ? `Niveau ${n} : ${nomNiv(n)}` : `+${g} XP grâce à tes avis`, null, 'content'); nouveauxBadges(); }
}
const PREF = { vf: 'Préfère la VF', vo: 'Préfère la VO', deux: 'VO et VF' };
const nbBadges = () => { const v = mesures(); return tousBadges.filter(b => (v[b[2]] || 0) >= b[3]).length; };
const dblSur = l => (Array.isArray(l) ? l : []).filter(x => x && typeof x.t === 'string' && typeof x.n === 'string').map(x => ({ t: x.t.slice(0, 80), n: x.n.slice(0, 60), img: /^https:\/\/upload\.wikimedia\.org\//.test(x.img || '') ? x.img : '' })).slice(0, 12);
const mesTops = () => { const l = regl.top.map(i => lib.get(i)).filter(Boolean); return (l.length ? l : [...lib.values()].filter(m => m.fav)).filter(m => !m.ad).slice(0, 9); };
const maCarte = () => ({ vf: regl.vovf, nb: nbBadges(), top: mesTops().map(carte), dbl: regl.dbl.slice(0, 8) });
const moiCarte = () => ({ ...(regl.compte || { pseudo: 'Toi', avatar: 'yuzu', couleur: 2 }), xp: jeu().xp, vf: regl.vovf, nb: nbBadges(), stat: STAT });
function carteProfil(p) {
  const s = p.stat || {}, n = niveau(p.xp || 0);
  return `<div class="cpro" style="--cp:${COUL[p.couleur] || COUL[0]}">${avatar(p, 'cpa')}<div class="cph"><b>${esc(p.pseudo)}</b><span>${PREF[p.vf] || `Niveau ${n}`}</span></div>${barreXp(p.xp || 0)}<div class="cps">${[[p.nb || 0, 'badge'], [s.avis || 0, 'avis', 'avis'], [s.aimes || 0, 'j’aime', 'j’aime'], [s.boosts || 0, 'boost']].map(([k, a, b]) => `<span><b>${(+k).toLocaleString('fr-FR')}</b>${k > 1 ? b || a + 's' : a}</span>`).join('')}</div>${p.ligne ? `<p class="doux pt" style="margin-top:10px">${esc(p.ligne)}</p>` : ''}</div>`;
}
const rangDbl = l => `<div class="rang">${l.map(x => `<button class="voix" style="width:92px;flex:none" data-a="comedien" data-v="${esc(x.t)}">${tete(x.n, x.img)}<span>${esc(x.n)}</span></button>`).join('')}</div>`;
const sectionsCarte = (c, L) => rang('Ses préférés', L(c.top)) + (dblSur(c.dbl).length ? `<section class="bloc"><header><h2>Ses voix préférées</h2></header>${rangDbl(dblSur(c.dbl))}</section>` : '');
function profil() {
  const c = regl.compte, t = mesTops(), v = mesures(), bs = tousBadges.filter(b => (v[b[2]] || 0) >= b[3]).sort((a, b) => ((regl.badges || {})[b[0]] || 0) - ((regl.badges || {})[a[0]] || 0)).slice(0, 4), lien = (h, x) => `<button class="doux" style="min-height:40px" data-a="${h}">${x}</button>`;
  vue.innerHTML = `<header class="barre" style="gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1 style="flex:1">Mon profil</h1><button class="rond" data-a="va" data-h="reglages" aria-label="Réglages">${ic('roue')}</button></header>${carteProfil(moiCarte())}
  <div class="duobtn" style="padding:12px 16px 0">${c ? `<button class="btn" data-a="monprofil">Modifier</button><button class="btn" data-a="inviter">${ic('envoi')}Mon code ami</button>` : '<button class="btn plein" data-a="nouvprofil">Créer mon profil</button>'}</div>
  ${c ? '' : '<p class="doux" style="padding:10px 16px 0">Avec un profil, tu choisis ton avatar et ton pseudo, et tes amis voient ta carte.</p>'}
  <section class="bloc"><header><h2>Mes préférés</h2>${lien('choixtop', 'Choisir')}</header>${t.length ? `<div class="rang">${t.map(vignette).join('')}</div>` : '<p class="doux" style="padding:0 16px">Touche « Choisir » pour mettre en avant jusqu’à 9 titres de ta liste.</p>'}</section>
  <div style="padding:18px 16px 0"><button class="btn large" data-a="va" data-h="gouts">${ic('et')}Mes goûts</button></div>
  <section class="bloc"><header><h2>Mes voix préférées</h2></header>${regl.dbl.length ? rangDbl(regl.dbl) : `<p class="doux" style="padding:0 16px">Ouvre la page d’un comédien de doublage et ajoute-le ici. Tu peux aussi le chercher par son nom.</p><div style="padding:12px 16px 0"><button class="btn" data-a="va" data-h="explorer">${ic('loupe')}Chercher une voix</button></div>`}</section>
  <section class="bloc"><header><h2>VO ou VF ?</h2></header>${puces([['vf', 'VF'], ['vo', 'VO'], ['deux', 'Les deux']], regl.vovf, 'prefvo')}</section>
  <section class="bloc"><header><h2>Mes badges</h2><button class="doux" style="min-height:40px" data-a="va" data-h="badges">Tout voir</button></header>${bs.length ? `<div class="badges" style="grid-template-columns:repeat(4,1fr)">${bs.map(b => `<button class="badge ok" data-a="badge" data-id="${b[0]}"><span class="med" style="width:66px;height:66px"><b style="font-size:18px">${b[3]}</b></span><span class="nb pt">${esc(b[1])}</span></button>`).join('')}</div>` : '<p class="doux" style="padding:0 16px">Tes badges apparaîtront ici.</p>'}</section>
  <section class="bloc"><header><h2>Gagner de l’XP</h2></header><dl style="margin-top:0"><dt>+20</dt><dd>par bonne réponse au quiz du jour</dd><dt>+15</dt><dd>par avis publié</dd><dt>+10</dt><dd>quand quelqu’un met ton avis en avant</dd><dt>+5</dt><dd>par « j’aime » reçu et par vote aux duels</dd></dl></section>`;
  if (c && !STAT) rpc('stats').then(s => { recompenser(s); if (route()[0] === 'profil' && $('#feuille').hidden) rendre(true); }).catch(() => { STAT = {}; });
}
const majCarte = () => { if (regl.compte) prevoirPartage(); prevoirCopie(); };
Object.assign(A, {
  palm: d => { PAL.m = d.v; PAL.dec = 0; rendre(true); }, palc: d => { PAL.cat = d.v; rendre(true); }, pald: d => { PAL.dec = Math.max(0, PAL.dec + +d.v); rendre(true); },
  voirrecap: d => { PAL = { m: 'annee', cat: 'tout', dec: +d.v }; va('palmares'); },
  partagepal: async () => { toast('Création de l’image'); const [de, a, t] = periode(); return partagerImage(await imagePal(t, resume(await lirePal(de, a))), `classement-${norm(t).replace(/ /g, '-')}.png`); },
  prefvo: async d => { await regler('vovf', regl.vovf === d.v ? '' : d.v); majCarte(); rendre(true); },
  dblfav: async () => { const p = voixPers, t = p.k.slice(2), i = regl.dbl.findIndex(x => x.t === t); if (i < 0 && regl.dbl.length >= 12) return toast('Tu as déjà 12 voix préférées'); i < 0 ? regl.dbl.push({ t, n: p.n, img: p.img || '' }) : regl.dbl.splice(i, 1); await regler('dbl', regl.dbl); majCarte(); rendre(true); toast(i < 0 ? `${p.n} est dans tes voix préférées` : `${p.n} est retiré`); },
  choixtop: () => { const l = [...lib.values()].filter(m => !m.ad).sort((a, b) => regl.top.includes(b.id) - regl.top.includes(a.id) || b.fav - a.fav || b.touche - a.touche).slice(0, 80); if (!l.length) return toast('Ajoute d’abord des titres à ta liste'); feuille(`<h2>Mes préférés</h2><p class="doux" id="nbtop">${regl.top.length} sur 9</p>${l.map(m => `<button class="lig" style="padding:7px 0" data-a="top1" data-id="${m.id}" aria-pressed="${regl.top.includes(m.id)}"><span class="aff" style="width:38px">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(m.t)}</b></span><span class="coche ${regl.top.includes(m.id) ? 'ok' : ''}">${ic('ok')}</span></button>`).join('')}<button class="btn plein" data-a="fintop">Terminé</button>`); },
  top1: async d => { const i = regl.top.indexOf(d.id); if (i < 0 && regl.top.length >= 9) return toast('9 titres au maximum'); i < 0 ? regl.top.push(d.id) : regl.top.splice(i, 1); await regler('top', regl.top); const b = $(`[data-a=top1][data-id="${d.id}"]`); b.setAttribute('aria-pressed', i < 0); b.querySelector('.coche').classList.toggle('ok', i < 0); $('#nbtop').textContent = `${regl.top.length} sur 9`; },
  fintop: () => { ferme(); majCarte(); rendre(true); }
});
