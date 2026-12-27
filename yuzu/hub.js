'use strict';
/* Hub : fil de la communauté, duels, quiz, XP */
let HUB = { duels: [], quiz: [], voix: [], tournois: [] }, HUBC = [], TOUR = null, JOUR = null, UNE = [], ECH = null, DEF = null, VOTES = null, HAV = null, hubTs = 0, filF = 'jeux', QZ = null, plusDuel = 3;
const JEU0 = { xp: 0, qok: {}, quizs: 0, parfaits: 0, qjd: '', qjs: 0, qjn: 0, qmd: '', qmn: 0, votes: {}, votant: '', vt: 0, dv: 0, dg: [], vj: 0, sa: { avis: 0, aimes: 0, boosts: 0 } };
const jeu = () => { const j = regl.jeu ||= structuredClone(JEU0); for (const k in JEU0) j[k] ??= structuredClone(JEU0[k]); return j; };
const sauveJeu = () => { prevoirCopie(); return regler('jeu', regl.jeu); };
function fusionJeu(b) { // réunit la progression de deux téléphones
  if (!b || typeof b !== 'object') return; const a = jeu(), N = x => Math.max(0, Math.min(1e6, Math.floor(+x) || 0));
  for (const k of ['xp', 'quizs', 'parfaits', 'qjn', 'vt', 'dv', 'vj']) a[k] = Math.max(a[k], N(b[k]));
  for (const k in b.qok || {}) if (/^\w+$/.test(k) && Array.isArray(b.qok[k])) a.qok[k] = [...new Set([...(a.qok[k] || []), ...b.qok[k].filter(Number.isInteger)])];
  if (b.sa && typeof b.sa === 'object') for (const k in a.sa) a.sa[k] = Math.max(a.sa[k], N(b.sa[k]));
  if (Array.isArray(b.dg)) a.dg = [...new Set([...a.dg, ...b.dg.filter(Number.isInteger)])];
  for (const k in b.votes || {}) if (/^[dc]\d+$/.test(k) && !a.votes[k]) a.votes[k] = b.votes[k] === 2 ? 2 : 1;
  if (b.qjd === auj() && a.qjd !== b.qjd) { a.qjd = b.qjd; a.qjs = N(b.qjs); }
  if (!Object.keys(regl.jeu.votes).length || !a.votant) if (/^[0-9a-f-]{36}$/.test(b.votant || '')) a.votant = b.votant;
  regler('jeu', a);
}
// Niveaux
const NIV = ['Spectateur', 'Curieux', 'Habitué', 'Passionné', 'Cinéphile', 'Expert', 'Maître', 'Légende'];
const seuil = n => 50 * n * (n - 1);
const niveau = x => { let n = 1; while (seuil(n + 1) <= x) n++; return n; };
const nomNiv = n => NIV[Math.min(n, NIV.length) - 1];
function gagner(n) { const j = jeu(), a = niveau(j.xp); j.xp += n; sauveJeu(); return niveau(j.xp) > a ? niveau(j.xp) : 0; }
const barreXp = (x = jeu().xp) => { const n = niveau(x), a = seuil(n), b = seuil(n + 1); return `<div class="xp"><span class="med"><b>${n}</b></span><div><b>${nomNiv(n)}</b><span class="doux pt">${x.toLocaleString('fr-FR')} XP, encore ${(b - x).toLocaleString('fr-FR')} avant le niveau ${n + 1}</span><span class="jauge"><i style="width:${(x - a) / (b - a) * 100}%"></i></span></div></div>`; };

const jourN = () => Math.round((dateDe(auj()) - new Date(2026, 0, 1)) / 864e5);
async function chargerHub() {
  if (!HUB.duels.length) { try { HUB = await (await fetch('hub.json')).json(); } catch { return; } if (Natif) garde('hubweb', 12, () => json(SITE + 'yuzu/hub.json?t=' + auj())).then(h => { if (h && h.v >= HUB.v && Array.isArray(h.duels) && Array.isArray(h.quiz) && Array.isArray(h.voix) && Array.isArray(h.tournois)) HUB = h; }).catch(() => {}); }
}
async function chargerFil(force) {
  if (!force && Date.now() - hubTs < 12e4 && VOTES && HAV) return; hubTs = Date.now();
  const j = jeu(); if (!j.votant) { j.votant = crypto.randomUUID(); sauveJeu(); }
  const [v, a, c, t, e, jr, un, st] = await Promise.all([rpc('duels', { p_votant: j.votant }, true).catch(() => null), rpc('hub', { p_avant: null }).catch(() => null), rpc('duels_commu', {}, true).catch(() => null), rpc('tournoi', { p_votant: j.votant }, true).catch(() => null), regl.compte ? rpc('echos').catch(() => null) : null, rpc('jour', { p_votant: j.votant }, true).catch(() => null), rpc('une').catch(() => null), regl.compte ? rpc('stats').catch(() => null) : null]);
  if (jr && jr.duels) { JOUR = jr; JOUR.ts = Date.now(); } if (Array.isArray(un)) UNE = un; if (st) recompenser(st);
  if (Array.isArray(c)) HUBC = c.filter(d => /^c\d+$/.test(d.id) && d.a && d.b && KIND2.includes(d.a.k)); if (t) TOUR = t; if (e) recevoirEchos(e);
  if (v) VOTES = v; if (a) HAV = a; if (!a && !HAV) { hubTs = 0; HAV = []; HAV.ko = true; } VOTES ||= {};
}

/* ---------- Duels ---------- */
const KIND2 = ['serie', 'film', 'anime', 'animation', 'personne'];
const duelOrdre = () => { const n = HUB.duels.length, d = n ? jourN() % n : 0, l = [...HUB.duels.slice(d), ...HUB.duels.slice(0, d)]; return n ? [l[0], ...HUBC.slice(0, 1), l[1], ...HUBC.slice(1, 3), ...l.slice(2), ...HUBC.slice(3)] : HUBC; };
const votesDe = id => (id[0] === 'j' ? JOUR && JOUR.duels[id.slice(1)] && JOUR.duels[id.slice(1)].v : id[0] === 't' ? TOUR && TOUR.votes[id.slice(1)] : VOTES && VOTES[id]) || [0, 0, 0];
const CATJ = [['film', 'Duel film'], ['serie', 'Duel série'], ['anime', 'Duel animé']];
const duelJour = c => { const x = JOUR && JOUR.duels[c], d = x && trouveDuel(x.id); return d ? { ...d, id: 'j' + c } : null; };
const trouveDuel = id => id[0] === 'j' ? duelJour(id.slice(1)) : HUB.duels.find(d => d.id === id) || HUBC.find(d => d.id === id) || partiesT().find(d => d.id === id);
const monVote = id => id[0] === 't' || id[0] === 'j' ? votesDe(id)[2] || 0 : jeu().votes[id] || 0;
// Image d'un titre ou d'une personne du duel, cherchée une fois puis gardée
const visuel = x => garde('vis1:' + norm(x.r || x.t) + x.k + (x.k === 'film' && tmdbOk() ? 'k' : ''), 24 * 30, async () => {
  if (x.k === 'personne') { const p = (await json('https://fr.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query&prop=pageimages&piprop=thumbnail&pithumbsize=400&redirects=1&titles=' + encodeURIComponent(x.t))).query.pages[0]; return { img: p && p.thumbnail ? p.thumbnail.source : '', id: '' }; }
  if (x.k === 'film' && !tmdbOk()) return { img: '', id: '' };
  const l = (await catalogue().cherche(x.r || x.t)).filter(y => y.tv === (x.k !== 'film')), pres = l.filter(y => Math.abs(+y.annee - x.an) < 2), y = (x.an ? pres : l).find(z => [norm(x.t), norm(x.r)].includes(norm(z.t))) || pres[0]; return y ? { img: y.poster, id: y.id } : { img: '', id: '' };
});
function carteDuel(d, etq) {
  etq ||= d.par ? 'Proposé par ' + d.par : 'Duel'; const m = monVote(d.id), v = votesDe(d.id), tot = v[0] + v[1], a = tot ? Math.round(v[0] / tot * 100) : 50, pc = [a, 100 - a];
  const cote = (x, i) => `<button class="dc ${m === i + 1 ? 'mien' : ''} ${x.k === 'personne' ? 'pers' : ''}" data-a="voter" data-id="${d.id}" data-v="${i + 1}" aria-pressed="${m === i + 1}"><span class="di" data-vis="${d.id}${i ? 'b' : 'a'}"><span class="dn">${x.k === 'personne' ? initiales(x.t) : esc(x.t)}</span></span>${m ? `<span class="dp" style="height:${Math.max(16, pc[i])}%"><b>${tot ? pc[i] + ' %' : ''}</b></span>` : ''}<span class="dt">${esc(x.t)}</span></button>`;
  return `<article class="carteF duel" data-duel="${d.id}" data-etq="${esc(etq || 'Duel')}"><p class="cf">${esc(etq || 'Duel')}</p><h3>${esc(d.q)}</h3><div class="vs">${cote(d.a, 0)}<span class="vv">VS</span>${cote(d.b, 1)}</div><p class="doux pt dr">${m ? (tot > 1 ? `${pl(tot, 'vote')}. Touche l’autre pour changer d’avis.` : 'Tu es la première personne à voter.') : 'Touche ton préféré pour voter et voir le résultat.'}</p></article>`;
}
function imagesDuel(z = document) {
  z.querySelectorAll('[data-vis]').forEach(async e => { const k = e.dataset.vis, d = trouveDuel(k.slice(0, -1)); if (!d || e.dataset.fait) return; e.dataset.fait = 1; try { const v = await visuel(k.slice(-1) === 'b' ? d.b : d.a); if (v.img && e.isConnected) e.insertAdjacentHTML('beforeend', `<img src="${esc(v.img)}" alt="" loading="lazy">`); } catch {} });
}
const redessineDuel = id => document.querySelectorAll(`[data-duel="${id}"]`).forEach(e => { e.outerHTML = carteDuel(trouveDuel(id), e.dataset.etq); });
async function duels() {
  const nj = jeton; if (!HUB.duels.length || !VOTES) { vue.innerHTML = entete('Duels libres') + '<div class="att">Chargement</div>'; await chargerHub(); await chargerFil(); if (nj !== jeton) return; }
  const l = duelOrdre(), n = l.filter(d => monVote(d.id)).length;
  vue.innerHTML = entete('Duels libres') + `<p class="doux" style="padding:0 16px 14px">${n ? `Tu as voté dans ${pl(n, 'duel')} sur ${l.length}.` : 'Vote pour tes préférés et découvre l’avis de la communauté.'}</p><div class="duobtn" style="padding:0 16px 16px"><button class="btn" data-a="va" data-h="tournoi">${ic('coupe')}Tournoi</button><button class="btn" data-a="proposer">${ic('plus')}Proposer un duel</button></div><div class="filC">${[...l.filter(d => !monVote(d.id)), ...l.filter(d => monVote(d.id))].slice(0, plusDuel * 5).map(d => carteDuel(d)).join('')}</div>${l.length > plusDuel * 5 ? '<div style="padding:18px 16px 0"><button class="btn large" data-a="plusduels">Voir plus</button></div>' : ''}`;
  imagesDuel();
}
// Une fois par jour, à l'ouverture : un duel, de préférence sur un titre de la liste
async function popupDuel() {
  if (!regl.pop || regl.popup === auj() || !lib.size || route()[0] !== 'accueil' || !$('#feuille').hidden || !$('#volet').hidden || $('#tuto')) return; if (!JOUR) await chargerFil(); if (route()[0] !== 'accueil' || !$('#feuille').hidden || !$('#volet').hidden) return;
  const mes = new Set([...lib.values()].map(m => norm(m.t))), l = CATJ.map(c => duelJour(c[0])).filter(d => d && !monVote(d.id)), d = l.find(d => [d.a, d.b].some(x => mes.has(norm(x.t)) || mes.has(norm(x.r)))) || l[0]; if (!d) return;
  regler('popup', auj()); feuille(`${carteDuel(d, 'Choix de la fandom')}<button class="btn" data-a="fermer">Continuer</button>`); $('#feuille').classList.add('popD'); imagesDuel($('#feuille'));
}

/* ---------- Fil ---------- */
const entete = t => `<header class="barre" style="justify-content:flex-start;gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1>${t}</h1></header>`;
const carteVoix = () => { if (!HUB.voix.length) return ''; const n = HUB.voix[jourN() % HUB.voix.length]; return `<button class="lig voixJ" data-a="comedien" data-v="${esc(n)}"><span class="tete" data-i="${initiales(n)}" data-voixj="${esc(n)}">${initiales(n)}</span><span class="mil"><b>${esc(n)}</b><span class="doux pt">La voix française du jour</span></span>${chv()}</button>`; };
// Le quiz du jour, au format du carrousel
const carteQuizC = () => { const j = jeu(), fait = j.qjd === auj(); return `<article class="carteF quizC"><p class="cf">Quiz du jour</p><h3>${fait ? `${j.qjs} sur 5 aujourd’hui` : '5 questions, 100 XP à gagner'}</h3>${barreXp()}<button class="btn ${fait ? '' : 'plein'} large" data-a="va" data-h="${fait ? 'quiz' : 'quiz/jour'}">${fait ? 'Tous les quiz' : 'Jouer'}</button></article>`; };
const avisFil = a => blocAvis(a, true);
const inviteAvis = () => `<article class="carteF"><h3>Lance la discussion</h3><p class="doux">${HAV && HAV.ko ? 'Les avis ne se chargent pas pour le moment.' : 'Partage ton avis sur ce que tu viens de voir. Les spoils peuvent être cachés.'}</p><div class="duobtn"><button class="btn" data-a="publierfil">Donner mon avis</button></div></article>`;
const chv = () => `<span class="chv">${ic('ret')}</span>`;
// Ligne de menu : icône, titre, précision, chevron
const ligneNav = (a, i, t, s) => `<button class="lig" ${a}><span class="qi">${ic(i)}</span><span class="mil"><b>${t}</b>${s ? `<span class="doux pt">${s}</span>` : ''}</span>${chv()}</button>`;
const titreS = (t, h, l = 'Tout voir') => `<header><h2>${t}</h2>${h ? `<button class="doux" data-a="va" data-h="${h}">${l}</button>` : ''}</header>`;
// Accueil : les jeux du jour, la voix du jour, une rangée de séries et deux avis. Le reste est dans « Communauté ».
function contenuAccueil() {
  if (!HUB.duels.length) return '<div class="att">Chargement</div>';
  const un = UNE.map(a => a.id), av = [...UNE, ...(HAV || []).filter(a => !un.includes(a.id))].slice(0, 2);
  return carteEchos() + `<section class="bloc">${titreS('Aujourd’hui', 'communaute/jeux', 'Tous les jeux')}${carrousel(true)}${carteVoix()}</section><div id="sorties"></div>`
    + (HAV ? `<section class="bloc">${titreS('Avis de la communauté', av.length ? 'communaute/avis' : '')}${av.length ? av.map(avisFil).join('') : inviteAvis()}</section>` : '');
}
function contenuFil() {
  if (route()[0] !== 'communaute') return contenuAccueil();
  if (!HUB.duels.length) return '<div class="att">Chargement</div>';
  const av = HAV || [], un = UNE.map(a => a.id), plus = av.length && av.length % 20 === 0 ? '<div style="padding:14px 16px 0"><button class="btn large" data-a="plusavis">Voir plus d’avis</button></div>' : '';
  if (filF === 'avis') return '<div style="padding:18px 16px 4px"><button class="btn plein large" data-a="publierfil">Donner mon avis</button></div>' + (!HAV ? '<div class="att">Chargement des avis</div>' : av.length || UNE.length ? (UNE.length ? `<section class="bloc">${titreS('À la une')}${UNE.map(avisFil).join('')}</section><section class="bloc">${titreS('Les plus récents')}` : '<section>') + av.filter(a => !un.includes(a.id)).map(avisFil).join('') + '</section>' + plus : `<p class="vide">${HAV.ko ? 'Les avis ne se chargent pas. Vérifie ta connexion.' : 'Personne n’a encore donné son avis. Lance-toi, les spoils peuvent être cachés.'}</p>`);
  const j = jeu(), fait = j.qjd === auj(), mt = HUB.quiz.filter(q => (j.qok[q.id] || []).length >= q.q.length).length;
  return `<section class="bloc" style="margin-top:20px">${titreS('Duels du jour')}${carrousel()}</section><section class="bloc">${ligneNav('data-a="va" data-h="palmares"', 'coupe', coupeHier()[0], coupeHier()[1])}${enCoursT().length ? ligneNav('data-a="va" data-h="tournoi"', 'range', 'Tournoi de la semaine', TOUR ? 'Vote pour le prochain tour' : '') : ''}${ligneNav('data-a="va" data-h="duels"', 'duel', 'Duels libres', 'Vote autant que tu veux')}${ligneNav('data-a="proposer"', 'plus', 'Proposer un duel', 'La communauté votera')}</section><div id="recapA"></div>
  <section class="bloc">${titreS('Quiz')}<div style="padding:0 16px 10px">${barreXp()}</div>${ligneNav(`data-a="va" data-h="${fait ? 'quiz' : 'quiz/jour'}"`, 'quiz', 'Quiz du jour', fait ? `${j.qjs} sur 5 aujourd’hui` : '5 questions, 100 XP à gagner')}${ligneNav('data-a="va" data-h="quiz"', 'liste', 'Tous les quiz', `${pl(mt, 'thème maîtrisé', 'thèmes maîtrisés')} sur ${HUB.quiz.length}`)}${ligneNav('data-a="va" data-h="badges"', 'med', 'Mes badges', '')}</section>`;
}
const ongletsC = () => `<div class="onglets" role="tablist">${[['jeux', 'Jeux'], ['avis', 'Avis']].map(([k, t]) => `<button role="tab" data-a="filtrefil" data-v="${k}" aria-selected="${filF === k}">${t}</button>`).join('')}</div>`;
function communaute(o) { if (o === 'avis' || o === 'jeux') filF = o; vue.innerHTML = entete('Communauté').replace('padding-left:6px', 'padding-left:6px;padding-bottom:0') + ongletsC() + `<div id="fil">${contenuFil()}</div>`; lancerFil(); }
const fil = () => `<div id="fil">${contenuFil()}</div>`;
function dessinerFil() {
  const z = $('#fil'); if (!z) return; const sc = $('.car') ? $('.car').scrollLeft : 0; z.innerHTML = contenuFil(); imagesDuel(z); if ($('.car')) { $('.car').scrollLeft = sc; pointsCar(); } carteRecap();
  const v = z.querySelector('[data-voixj]'); if (v) garde('voixj:' + v.dataset.voixj, 24 * 30, () => visuel({ t: v.dataset.voixj, k: 'personne' })).then(r => { if (r.img && v.isConnected) v.innerHTML = img(r.img); }).catch(() => {});
  if ($('#sorties') && lib.size) garde('vitrine6:' + (tmdbOk() ? 't' : 'z') + auj(), 12, () => catalogue().vitrine()).then(l => { const s = $('#sorties'); if (s && l[0]) s.innerHTML = rang(l[0][0], propre(l[0][1]).slice(0, 12)); }).catch(() => {});
}
async function lancerFil() { const n = jeton; await chargerHub(); if (n === jeton) dessinerFil(); await chargerFil(); if (n === jeton) dessinerFil(); }

/* ---------- Quiz ---------- */
const melange = (l, r = Math.random) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
const alea = g => () => { g = (g * 1664525 + 1013904223) % 4294967296; return g / 4294967296; };
const enQ = (th, ix) => { const x = HUB.quiz.find(q => q.id === th).q[ix]; return { q: x[0], b: x[1][0], o: melange(x[1]), n: x[2] || '', th, ix }; };
async function surMesure() { // questions tirées des titres de la liste : distribution, voix françaises, dates
  const qs = [];
  for (const m of melange([...lib.values()].filter(m => m.suivi || m.fav)).slice(0, 7)) {
    if (qs.length >= 6) break; let f, v; try { f = await ficheDe(m.id, 24 * 14); v = await voixDe(f).catch(() => null); } catch { continue; }
    const c = (f.cast || []).filter(x => x.r && x.n && !/voi[cx]e?\b|himself|herself/i.test(x.r)).slice(0, 12), noms = [...new Set(c.map(x => x.n))], poss = [];
    if (noms.length >= 4) { const x = c[Math.floor(Math.random() * Math.min(6, c.length))]; poss.push({ q: `Dans ${f.t}, qui joue ${x.r} ?`, b: x.n, f: noms.filter(n => n !== x.n && !c.some(y => y.n === n && y.r === x.r)) }); }
    const vl = ((v && v.lignes) || []).filter(x => x.vf && x.n && x.vf !== x.n && !/ puis | et |,|\//.test(x.vf)), vfs = [...new Set(vl.map(x => x.vf))];
    if (vfs.length >= 4) { const x = vl[Math.floor(Math.random() * Math.min(8, vl.length))]; poss.push({ q: `Dans ${f.t}, qui est la voix française de ${x.n}${x.r ? ` (${x.r})` : ''} ?`, b: x.vf, f: vfs.filter(n => n !== x.vf && !vl.some(y => y.vf === n && y.n === x.n)) }); }
    const an = +(f.date || '').slice(0, 4); if (an) { const d = melange([-4, -3, -2, 2, 3, 4]).filter(k => an + k <= new Date().getFullYear()).slice(0, 3); poss.push({ q: `En quelle année ${f.tv ? 'a commencé' : 'est sorti'} ${f.t} ?`, b: String(an), f: d.map(k => String(an + k)) }); }
    for (const p of poss.filter(p => p.f.length >= 3).slice(0, 2)) qs.push({ q: p.q, b: p.b, o: melange([p.b, ...melange(p.f).slice(0, 3)]), n: '' });
  }
  return melange(qs).slice(0, 6);
}
async function quizListe() {
  const n = jeton; vue.innerHTML = entete('Quiz') + '<div class="att">Chargement</div>'; await chargerHub(); if (n !== jeton) return; const j = jeu();
  vue.innerHTML = entete('Quiz') + `<div style="padding:0 16px">${barreXp()}</div><div class="filC" style="padding-top:16px">${j.qjd === auj() ? '' : `<article class="carteF"><p class="cf">Quiz du jour</p><h3>5 questions, 100 XP à gagner</h3><div class="duobtn"><button class="btn plein" data-a="va" data-h="quiz/jour">Jouer</button></div></article>`}</div>
  <section class="bloc" style="margin-top:14px"><header><h2>Par thème</h2></header>${HUB.quiz.map(q => { const k = (j.qok[q.id] || []).length; return `<button class="lig" data-a="va" data-h="quiz/${esc(q.id)}"><span class="qi">${P[q.i] ? ic(q.i) : ic('quiz')}</span><span class="mil"><b>${esc(q.t)}</b><span class="doux pt">${k >= q.q.length ? 'Thème maîtrisé' : `${k} sur ${q.q.length} réponses trouvées`}</span><span class="jauge" style="margin-top:7px"><i style="width:${k / q.q.length * 100}%"></i></span></span></button>`; }).join('')}</section>
  <section class="bloc"><header><h2>Sur mesure</h2></header><button class="lig" data-a="va" data-h="quiz/moi"><span class="qi">${ic('liste')}</span><span class="mil"><b>Tes titres</b><span class="doux pt" style="white-space:normal">Des questions sur les acteurs et les voix françaises de ta liste</span></span></button></section>
  <div style="padding:22px 16px 0"><button class="btn large" data-a="va" data-h="badges">${ic('med')}Mes badges</button></div>`;
}
async function quiz(id) {
  if (!id) return quizListe(); const n = jeton;
  if (!QZ || QZ.id !== id) {
    vue.innerHTML = entete('Quiz') + '<div class="att">Préparation des questions</div>'; await chargerHub(); if (n !== jeton) return; const j = jeu(); let qs = [], t = 'Quiz du jour';
    const df = /^d\d+$/.test(id) && await defiRecu(+id.slice(1)); if (n !== jeton) return;
    if (df) { t = `Défi de ${df.autre.pseudo}`; qs = df.q.filter(([a, i]) => { const q = HUB.quiz.find(x => x.id === a); return q && q.q[i]; }).map(([a, i]) => enQ(a, i)); }
    else if (/^d\d+$/.test(id)) return location.replace('#echos');
    else if (id === 'jour') { if (j.qjd === auj()) return location.replace('#quiz'); const r = alea(jourN() * 7919 + 13), tous = HUB.quiz.flatMap(q => q.q.map((_, i) => [q.id, i])); qs = melange(tous, r).slice(0, 5).map(([a, i]) => enQ(a, i)); }
    else if (id === 'moi') { t = 'Tes titres'; qs = await surMesure(); if (n !== jeton) return; }
    else { const q = HUB.quiz.find(x => x.id === id); if (!q) return location.replace('#quiz'); t = q.t; const su = new Set(j.qok[id] || []), l = melange(q.q.map((_, i) => i)); qs = melange([...l.filter(i => !su.has(i)), ...l.filter(i => su.has(i))].slice(0, 6)).map(i => enQ(id, i)); }
    if (qs.length < 3) { vue.innerHTML = entete(t) + `<div class="vide">${yuzu('dort')}<p>${lib.size ? 'Pas assez d’informations sur tes titres pour faire un quiz. Réessaie avec d’autres séries dans ta liste.' : 'Ajoute d’abord quelques titres à ta liste.'}</p><button class="btn" data-a="va" data-h="quiz">Autres quiz</button></div>`; return; }
    QZ = { id, t, qs, i: 0, ok: 0, xp: 0, rep: '', fin: false };
  }
  jouer();
}
function jouer() {
  const z = QZ, q = z.qs[z.i];
  if (z.fin) {
    const p = z.ok === z.qs.length, h = z.ok >= z.qs.length / 2; vue.innerHTML = entete(esc(z.t)) + `<div class="fete" style="padding:10px 16px 18px">${yuzu(h ? 'content' : 'dort', 150)}<h2 style="font-size:40px">${z.ok} sur ${z.qs.length}</h2><p>${p ? 'Sans faute, bravo !' : h ? 'Bien joué.' : 'Tu feras mieux la prochaine fois.'}</p>${z.defi ? `<p class="gagne">${esc(z.defi)}</p>` : ''}<p class="gagne">${z.xp ? `+${z.xp} XP` : 'Pas de nouvel XP cette fois'}</p>${z.niv ? `<p class="gagne">Niveau ${z.niv} : ${nomNiv(z.niv)}</p>` : ''}${z.bad ? `<p class="gagne">Badge gagné : ${esc(z.bad)}</p>` : ''}</div><div style="padding:0 16px">${barreXp()}</div><div class="duobtn" style="padding:18px 16px 0"><button class="btn" data-a="va" data-h="quiz">Tous les quiz</button>${z.id === 'jour' || /^d\d+$/.test(z.id) || z.defi ? '' : '<button class="btn" data-a="rejouer">Rejouer</button>'}</div>${z.id !== 'moi' && !z.defi ? `<div style="padding:10px 16px 0"><button class="btn plein large" data-a="defier">${ic('duel')}Défier un ami sur ces questions</button></div>` : ''}`; return;
  }
  vue.innerHTML = entete(esc(z.t)) + `<div class="qz"><div class="qp" aria-label="Question ${z.i + 1} sur ${z.qs.length}">${z.qs.map((x, i) => `<i class="${i < z.i || (i === z.i && z.rep) ? (x.juste ? 'ok' : 'ko') : i === z.i ? 'ici' : ''}"></i>`).join('')}</div><h2>${esc(q.q)}</h2><div class="qo">${q.o.map((o, i) => `<button class="${z.rep ? (o === q.b ? 'juste' : o === z.rep ? 'faux' : 'eteint') : ''}" data-a="repq" data-v="${i}" ${z.rep ? 'disabled' : ''}>${esc(o)}${z.rep && o === q.b ? ic('ok') : z.rep === o ? ic('x') : ''}</button>`).join('')}</div>
  ${z.rep ? `<div class="qr" role="status"><p><b>${q.juste ? 'Bonne réponse' : 'Raté'}</b>${q.gain ? ` <span class="gagne">+${q.gain} XP</span>` : ''}</p>${q.n ? `<p class="doux">${esc(q.n)}</p>` : ''}<button class="btn plein large" data-a="suivq">${z.i + 1 < z.qs.length ? 'Question suivante' : 'Voir mon résultat'}</button></div>` : ''}</div>`;
}

Object.assign(A, {
  filtrefil: d => { history.replaceState(null, '', '#communaute/' + d.v); ecranPrec = location.hash; filF = d.v; document.querySelectorAll('[data-a=filtrefil]').forEach(b => b.setAttribute('aria-selected', b.dataset.v === filF)); dessinerFil(); },
  plusduels: () => { plusDuel += 3; rendre(true); },
  voter: async d => {
    const j = jeu(), v = +d.v, av = monVote(d.id); if (av === v) return; if (!j.votant) j.votant = crypto.randomUUID();
    if (d.id[0] === 'j') { JOUR.duels[d.id.slice(1)].v = await rpc('voter_jour', { p_votant: j.votant, p_cat: d.id.slice(1), p_choix: v }, true); if (!av) j.vj++; }
    else if (d.id[0] === 't') { TOUR.votes[d.id.slice(1)] = await rpc('voter_tournoi', { p_votant: j.votant, p_partie: +d.id.slice(1), p_choix: v }, true); if (!av) j.vt++; }
    else { const r = await rpc('voter', { p_votant: j.votant, p_duel: d.id, p_choix: v }, true); VOTES ||= {}; VOTES[d.id] = r; j.votes[d.id] = v; }
    let niv = 0; if (av) sauveJeu(); else niv = gagner(5);
    redessineDuel(d.id); imagesDuel(); if (navigator.vibrate) navigator.vibrate(12); const nb = await nouveauxBadges(); if (nb.length || niv) toast(nb.length ? `Badge gagné : ${nb.map(b => b[1]).join(', ')}` : `Niveau ${niv} : ${nomNiv(niv)}`, null, 'content');
  },
  repq: d => {
    const z = QZ, q = z.qs[z.i], j = jeu(); if (z.rep) return; z.rep = q.o[+d.v]; q.juste = z.rep === q.b; q.gain = 0;
    if (q.juste) { z.ok++; const l = q.th ? j.qok[q.th] ||= [] : null, neuf = l && !l.includes(q.ix); if (neuf) l.push(q.ix);
      if (z.id === 'jour') q.gain = 20; else if (z.id === 'moi') { if (j.qmd !== auj()) { j.qmd = auj(); j.qmn = 0; } if (j.qmn < 10) { j.qmn++; q.gain = 5; } } else if (neuf) q.gain = 10; }
    if (q.gain) { z.xp += q.gain; z.niv = gagner(q.gain) || z.niv; } else sauveJeu(); if (navigator.vibrate) navigator.vibrate(q.juste ? 15 : [20, 60, 20]); rendre(true);
    const s = $('.qr'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'nearest' });
  },
  suivq: async () => {
    const z = QZ, j = jeu(); z.rep = ''; if (++z.i < z.qs.length) { rendre(true); return window.scrollTo(0, 0); }
    z.fin = true; j.quizs++; if (z.ok === z.qs.length) j.parfaits++; if (z.id === 'jour') { j.qjd = auj(); j.qjs = z.ok; j.qjn++; } sauveJeu(); await finDefi(z); z.bad = (await nouveauxBadges()).map(b => b[1]).join(', '); rendre(true); window.scrollTo(0, 0);
  },
  rejouer: () => { QZ = null; rendre(); },
  booster: async d => { if (!regl.compte) return creation(); const a = tousAvis().find(x => x.id === +d.id); if (!a) return; if (a.booste) return toast('Tu as déjà mis cet avis en avant'); let n; try { n = await rpc('booster', { p_avis: a.id }); } catch (e) { if (/boosts/.test(e.message)) return toast('Tu as utilisé tes 3 mises en avant du jour'); throw e; } tousAvis().filter(x => x.id === a.id).forEach(x => { x.b = n; x.booste = true; }); document.querySelectorAll(`[data-a=booster][data-id="${a.id}"]`).forEach(b => { b.classList.add('on'); b.innerHTML = ic('fusee') + n; }); toast(`L’avis de ${a.auteur.pseudo} est mis en avant pendant 3 jours`); },
  aimer: async d => { if (!regl.compte) return creation(); const a = tousAvis().find(x => x.id === +d.id); if (!a) return; a.n = await rpc('aimer', { p_avis: a.id, p_oui: !a.jaime }); a.jaime = !a.jaime; document.querySelectorAll(`.aime[data-id="${a.id}"]`).forEach(b => { b.classList.toggle('on', a.jaime); b.setAttribute('aria-pressed', a.jaime); b.innerHTML = ic('coeur') + (a.n || ''); }); },
  plusavis: async () => { const l = await rpc('hub', { p_avant: HAV[HAV.length - 1].id }); HAV.push(...l); dessinerFil(); },
  publierfil: () => { const l = [...lib.values()].filter(m => m.touche || m.suivi).sort((a, b) => Math.max(b.touche, b.ajout) - Math.max(a.touche, a.ajout)).slice(0, 8); if (!l.length) return va('explorer'); feuille(`<h2>Sur quel titre ?</h2>${l.map(m => `<button class="lig" style="padding:8px 0" data-a="ecrire" data-id="${m.id}"><span class="aff" style="width:40px">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(m.t)}</b></span></button>`).join('')}<button class="btn" data-a="va" data-h="explorer">Un autre titre</button>`); },
  popduel: async () => { await regler('pop', !regl.pop); rendre(true); }
});
