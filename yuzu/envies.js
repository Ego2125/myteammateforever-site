'use strict';
/* « Que regarder ? » : humeur, abonnements, et choix à deux */
Object.assign(P, { joie: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.4 3 4 3s3-1 4-3M9 9.500h.01M15 9.500h.01"/>', tel: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>', tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20.500h8"/>', pile: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M6 6h12M8 3h8"/>' });
const HUM = [ // clé, nom, phrase, genres, thèmes, à éviter
  ['rire', 'Rire', 'Pour rire', { co: .6 }, { humour: 1, décalé: .5, 'humour-noir': .4, quiproquo: 1, 'feel-good': .3 }, ['émouvant', 'sombre', 'guerre'], 42],
  ['frisson', 'Frissonner', 'Pour frissonner', { ho: 1, th: .35 }, { fantômes: 1, possession: 1, monstres: .5, zombies: .7, vampires: .4, 'tueur-en-série': .6, folie: .4, secte: .8, sombre: .3 }, ['humour', 'feel-good', 'super-héros'], 350],
  ['pleurer', 'Pleurer', 'Pour pleurer un bon coup', { dr: .3, ro: .2 }, { émouvant: 1, 'amour-impossible': .8, sacrifice: .5, mort: .4, espoir: .4 }, ['humour-noir'], 215],
  ['evader', 'M’évader', 'Pour t’évader', { av: .6, fa: .5, sf: .35 }, { magie: .6, quête: .7, espace: .6, 'autre-monde': .7, voyage: .7, pirates: .6, dragons: .5, trésor: .5, océan: .5, nature: .4 }, ['bureau', 'tueur-en-série'], 165],
  ['cogiter', 'Réfléchir', 'Pour te creuser la tête', { my: .7, th: .2 }, { retournement: .8, enquête: .6, temps: .5, IA: .5, dystopie: .5, génie: .5, mémoire: .5, technologie: .4, complot: .6, langage: .6 }, ['humour'], 255],
  ['doux', 'Me détendre', 'Pour te détendre', { fm: .6, co: .4 }, { 'feel-good': 1, amitié: .5, enfance: .3, cuisine: .5, Noël: .5, famille: .2, humour: .3 }, ['sombre', 'guerre', 'tueur-en-série', 'vengeance', 'survie', 'mafia', 'monstres'], 95],
  ['adrenaline', 'Adrénaline', 'Pour faire monter l’adrénaline', { ac: .7, th: .3 }, { braquage: .6, survie: .6, voitures: .6, évasion: .6, chasse: .5, cascades: .8, 'arts-martiaux': .5, guerre: .4, vengeance: .4 }, ['feel-good'], 14],
  ['amour', 'Tomber amoureux', 'Pour l’amour', { ro: 1 }, { couple: .7, 'amour-impossible': .7, danse: .4 }, ['guerre', 'sombre', 'monstres'], 335]
];
let humeurX = '';
function humeurDe(e, k = humeurX) { // 0 à 1
  const h = HUM.find(x => x[0] === k); if (!h) return 0; let s = 0; e.g.forEach(g => s += h[3][g] || 0); e.th.forEach(t => s += h[4][t] || 0); e.th.forEach(t => { if (h[5].includes(t)) s -= .5; }); if (!e.th.length) s *= 1.2; return Math.max(0, Math.min(1, s / 1.5));
}
const humOk = e => !humeurX || humeurDe(e) >= .45;

/* ---------- Abonnements ---------- */
// id : numéro TMDB du service en France ; r : son nom chez TMDB ; c : la chaîne d'origine chez TVmaze (sans clé, seules les créations maison sont reconnues)
const SERV = [[8, 'Netflix', /^netflix/i, /^netflix$/i], [119, 'Prime Video', /prime video/i, /^(prime video|amazon prime)/i], [337, 'Disney+', /^disney/i, /^disney\+$/i], [1899, 'HBO Max', /^(hbo )?max\b|^hbo max/i, /^(hbo|hbo max|max)$/i], [350, 'Apple TV+', /^apple tv(\+| plus)/i, /^apple tv\+?$/i], [283, 'Crunchyroll', /^crunchyroll/i], [415, 'ADN', /^(adn|animation digital)/i], [381, 'Canal+', /^canal ?(\+|vod)?$/i], [531, 'Paramount+', /^paramount/i], [236, 'France.tv', /^france ?\.?tv/i], [234, 'Arte', /^arte/i]];
const servOk = s => tmdbOk() || !!s[3], mesServ = () => SERV.filter(s => regl.abos.includes(s[0]) && servOk(s)), nomsServ = () => { const l = mesServ().map(s => s[1]); return l.length > 2 ? pl(l.length, 'abonnement') : l.join(' et '); };
const filtreAbo = () => !!regl.soirAbo && (mesServ().length > 0 || (tmdbOk() && regl.abos.length > 0));
// « Amazon Channel » est une option payante à part : elle ne compte pas
function chezMoi(e) { // nom du service où le titre est inclus, '' sinon, undefined si on ne sait pas encore
  if (tmdbOk()) { if (!e.ou) return undefined; const p = e.ou.find(x => regl.abos.includes(x.id) || (!/channel/i.test(x.n) && mesServ().some(s => s[2].test(x.n)))); return p ? (SERV.find(s => s[2].test(p.n)) || [0, p.n])[1] : ''; }
  const s = mesServ().find(s => e.ch && s[3].test(e.ch)); return s ? s[1] : '';
}
// Avec TMDB : demande où se regardent les titres les mieux placés
async function verifierOu(l) {
  if (!tmdbOk()) return; const file = l.filter(e => !e.ou).slice(0, 24);
  await Promise.all([0, 1, 2, 3].map(async () => { while (file.length) { const e = file.shift(); try { await resoudreG(e); if (e.id && e.id[0] !== 'z') { const f = await ficheDe(e.id, 24 * 3); e.ou = (f.ou && f.ou.abo || []).map(p => ({ id: p.id, n: p.n })); e.mn ||= f.duree || 0; } else e.ou = []; } catch {} } }));
}

/* ---------- À deux ---------- */
let DUO = null; // { id, nom, P, passe, hors }
const profilDe = s => { const P = {}; for (const { e, w } of s) { const v = vec(e), n = norme(v); for (const k in v) P[k] = (P[k] || 0) + w * v[k] / n; } return { P, nP: norme(P), s, pos: s.filter(x => x.w > .3).map(x => { const v = vec(x.e); return { ...x, v, nv: norme(v) }; }) }; };
const dansCat = e => VIV.ix.get(clesG(e)[0]) === e && e.n < 500;
// Ce que les amis reçoivent si on l'accepte : titres aimés ou non, et clés des titres déjà vus
function goutsPartage() {
  const s = signaux().filter(x => !x.e.ad), un = x => dansCat(x.e) ? [x.e.c, +x.w.toFixed(1)] : [{ ...mini(x.e), id: '', poster: '' }, +x.w.toFixed(1)], tri = f => s.filter(f).sort((a, b) => Math.abs(b.w) - Math.abs(a.w));
  const vus = [...lib.values()].filter(m => !m.ad && Object.keys(m.vu).length).map(m => deLib(m).c).concat(Object.entries(G().sig).filter(([, x]) => x.n !== 'non').map(([c]) => c));
  return { v: 1, l: [...tri(x => x.w > .3).slice(0, 50), ...tri(x => x.w < -.3).slice(0, 25)].map(un), vus: [...new Set(vus)].filter(c => typeof c === 'string').slice(0, 300), passe: Object.keys(G().passe) };
}
function lireGouts(d) { // les données d'un ami sont vérifiées avant usage
  if (!d || !Array.isArray(d.l)) return null; const s = [];
  for (const x of d.l.slice(0, 80)) { if (!Array.isArray(x) || !Number.isFinite(+x[1])) continue; const w = Math.max(-3.5, Math.min(6, +x[1])), e = typeof x[0] === 'string' ? VIV.l.find(y => y.c === x[0]) : (m => m && (connu(m) || Object.assign(m, { c: clesG(m)[0] + (m.an || '') })))(miniSur(x[0])); if (e) s.push({ e, w, n: 'aime' }); }
  return s.some(x => x.w > .3) ? { P: profilDe(s), hors: new Set([...(Array.isArray(d.vus) ? d.vus : []).filter(c => typeof c === 'string'), ...s.filter(x => x.w < 0).map(x => x.e.c)]), passe: (Array.isArray(d.passe) ? d.passe : []).filter(c => CATG.some(x => x[0] === c)) } : null;
}
const invSig = () => (regl.invite && regl.invite.sig) || {};
function duoInvite() { const s = Object.entries(invSig()).map(([c, x]) => ({ e: connu(x.e) || Object.assign(x.e, { c }), w: 3, n: 'choix' })); DUO = s.length ? { id: 'inv', nom: 'l’autre', P: profilDe(s), hors: new Set(s.map(x => x.e.c)), passe: [] } : null; }
// Un titre doit plaire aux deux : la note la plus basse compte le plus
function noterADeux(l) {
  const a = l.map(x => x.s), b = l.map(x => noter(x.e, DUO.P)), ma = Math.max(.05, ...a), mb = Math.max(.05, ...b.map(x => x.s));
  l.forEach((x, i) => { const u = x.s / ma, v = b[i].s / mb; x.s = .75 * Math.min(u, v) + .25 * (u + v) / 2; x.qb = b[i].q; }); return l;
}
// Le classement utilisé par « Que regarder ? », avec tous les réglages du moment
function classerE(f, force) {
  let l = classerG(e => f(e) && humOk(e) && (!DUO || (!DUO.hors.has(e.c) && (force || !DUO.passe.includes(catG(e))))), force); if (DUO) noterADeux(l);
  if (humeurX) l.forEach(x => { x.s += .4 * humeurDe(x.e); }); return DUO || humeurX ? l.sort((a, b) => b.s - a.s) : l;
}
const esprit = q => q ? `dans l’esprit de ${q.e.t}` : 'une découverte';
function raisonE(x) {
  const h = HUM.find(y => y[0] === humeurX), ou = filtreAbo() && chezMoi(x.e), l = [];
  if (DUO) x.q && x.qb && x.q.e === x.qb.e ? l.push(`Pour vous deux : ${esprit(x.q)}`) : l.push(`Pour toi : ${esprit(x.q)}`, `Pour ${DUO.nom} : ${esprit(x.qb)}`); else l.push(h ? `${h[2]}${x.q ? `, ${esprit(x.q)}` : ''}` : raison(x)); if (ou) l.push(`Sur ${ou}`); return l.map(esc).join('<br>');
}
const barreE = () => { const t = TYPES.find(x => x[0] === soirType), h = HUM.find(x => x[0] === humeurX), b = (a, on, n, i) => `<button class="puce fil" data-a="${a}" aria-pressed="${!!on}">${ic(i)}${esc(n)}</button>`; return `<div class="puces filE">${b('ftype', soirType !== 'tout', soirType === 'tout' ? 'Tout' : t[1], 'pile')}${b('fhum', h, h ? h[1] : 'Humeur', 'joie')}${b('fduo', DUO, DUO ? (DUO.id === 'inv' ? 'À deux' : 'Avec ' + DUO.nom) : 'À deux', 'amis')}${b('fabo', filtreAbo(), filtreAbo() ? nomsServ() || 'Mes abonnements' : 'Abonnements', 'tv')}</div>`; };
const relanceE = () => { soirX = null; ferme(); if (route()[0] === 'soir') { rendre(true); window.scrollTo(0, 0); } else va('soir'); };

function feuilleAbo() {
  feuille(`<h2>Mes abonnements</h2><p class="doux">${tmdbOk() ? 'Yuzu ne propose que des titres inclus dans ces services en France.' : 'Pour l’instant, Yuzu reconnaît les créations originales de cinq services. Le reste de leur catalogue et les films arrivent avec la clé TMDB.'}</p><div class="plats" style="padding:14px 0">${SERV.filter(servOk).map(s => `<button class="plat ${regl.abos.includes(s[0]) ? 'mien' : ''}" data-a="servabo" data-v="${s[0]}" aria-pressed="${regl.abos.includes(s[0])}"><span>${s[1]}</span></button>`).join('')}</div>
  <button class="btn plein" data-a="aboon" ${regl.abos.length ? '' : 'disabled'}>Chercher dans mes abonnements</button>${regl.soirAbo ? '<button class="btn" data-a="abooff">Chercher partout</button>' : ''}`);
}
async function feuilleDuo() {
  const c = regl.compte, tet = `<h2>Choisir à deux</h2><p class="doux" style="margin-bottom:12px">Yuzu cherche un titre qui plaît aux deux.</p>`, inv = Object.keys(invSig()).length;
  const base = l => tet + `<button class="btn ${DUO && DUO.id === 'inv' ? 'plein' : ''}" data-a="duoinv">${ic('tel')}Quelqu’un à côté de moi</button>${inv ? `<button class="btn" data-a="duoinv" data-neuf="1">Quelqu’un d’autre à côté de moi</button>` : ''}${l}${DUO ? '<button class="btn" data-a="duonon">Choisir seul</button>' : ''}`;
  if (!c) return feuille(base('<p class="doux pt" style="margin:14px 0 8px">Pour choisir avec un ami à distance, il faut un profil.</p><button class="btn" data-a="nouvprofil">Créer mon profil</button>'));
  const des = () => feuille(base((moiAct.amis || []).map(p => `<button class="btn ami2" data-a="duoami" data-id="${p.id}">${avatar(p, 'mini')}${esc(p.pseudo)}</button>`).join('') || '<p class="doux pt" style="margin:14px 0 0">Ajoute un ami avec son code dans l’onglet Amis pour choisir à distance.</p>'));
  if (moiAct) return des(); feuille(base('<div class="att" id="attD">Chargement</div>')); try { moiAct = await rpc('moi'); if ($('#attD')) des(); } catch { if ($('#attD')) $('#attD').outerHTML = '<p class="vide">Tes amis ne se chargent pas.</p>'; }
}
Object.assign(A, {
  ftype: () => feuille(`<h2>Quel type ?</h2>${TYPES.map(([k, t]) => `<button class="btn ${k === soirType ? 'plein' : ''}" data-a="soirtype" data-v="${k}">${t}</button>`).join('')}`),
  soirtype: d => { soirType = d.v; relanceE(); },
  fhum: () => feuille(`<h2>Tu as envie de quoi ?</h2><div class="hums">${HUM.map(h => `<button data-a="humeur" data-v="${h[0]}" aria-pressed="${h[0] === humeurX}" style="background:linear-gradient(150deg,hsl(${h[6]} 45% 40%),hsl(${h[6]} 50% 22%))">${h[1]}</button>`).join('')}</div>${humeurX ? '<button class="btn" data-a="humeur" data-v="">Peu importe</button>' : ''}`),
  humeur: d => { humeurX = d.v === humeurX ? '' : d.v; relanceE(); },
  fabo: feuilleAbo, servabo: async d => { const i = +d.v; await regler('abos', regl.abos.includes(i) ? regl.abos.filter(x => x !== i) : [...regl.abos, i]); prevoirCopie(); feuilleAbo(); },
  aboon: async () => { await regler('soirAbo', true); relanceE(); }, abooff: async () => { await regler('soirAbo', false); relanceE(); },
  fduo: feuilleDuo, duonon: () => { DUO = null; relanceE(); },
  duoinv: async d => { ferme(); await chargerV(); if (d.neuf) await regler('invite', { sig: {} }); duoInvite(); if (DUO && !d.neuf) return relanceE(); CHX.cat = ''; va('choix/invite'); },
  finvite: () => { duoInvite(); CHX.cat = ''; soirX = null; location.replace('#soir'); },
  duoami: async d => {
    const p = amiAct && amiAct.id === d.id && amiAct.partage && amiAct.partage.gouts ? amiAct : await rpc('ami_profil', { p_ami: d.id }); await chargerV(); const g = lireGouts(p.partage && p.partage.gouts);
    if (!g) return feuille(`<div class="fete">${yuzu('dort', 110)}<h2>Pas encore de goûts partagés</h2><p class="doux">${esc(p.pseudo)} doit accepter de partager ses goûts : Amis, réglages en haut à droite.</p></div><button class="btn plein" data-a="demandegouts">${ic('envoi')}Lui demander</button><button class="btn" data-a="duoinv">Choisir ses titres sur mon téléphone</button>`);
    DUO = { id: p.id, nom: p.pseudo, ...g }; relanceE(); if (!regl.compte.duo) setTimeout(() => toast(`Partage aussi tes goûts pour que ${p.pseudo} puisse choisir avec toi`, A.partagegouts, '', 'Partager'), 900);
  },
  demandegouts: () => envoyerTexte(`On choisit quoi regarder à deux ? Sur Yuzu : Amis, réglages en haut à droite, « Partager mes goûts pour choisir à deux ».\n${SITE}telecharger-yuzu/`),
  partagegouts: async () => { regl.compte.duo = true; try { await envoyerPartage(true); } catch (e) { regl.compte.duo = false; throw e; } await regler('compte', regl.compte); toast('Tes goûts sont partagés avec tes amis'); },
  sansfiltre: async () => { humeurX = ''; soirType = 'tout'; if (regl.soirAbo) await regler('soirAbo', false); relanceE(); }
});
