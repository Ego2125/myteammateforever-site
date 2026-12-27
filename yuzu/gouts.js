'use strict';
/* Goûts : tout se calcule sur le téléphone, à partir des choix de départ, puis de ce qui est vu, noté, aimé ou écarté.
   Entité : { c, t, o, an, mn, k, tv, g: [genres], th: [thèmes], r, p, n, id, poster } — c est sa clé dans regl.gouts.sig */
const NG = { ac: 'Action', av: 'Aventure', co: 'Comédie', dr: 'Drame', po: 'Policier', sf: 'Science-fiction', fa: 'Fantastique', ho: 'Horreur', th: 'Thriller', my: 'Mystère', ro: 'Romance', fm: 'Famille', hi: 'Histoire et guerre', mu: 'Musique', we: 'Western', sp: 'Sport' };
const RG = [['ac', /action/], ['av', /aventure|adventure/], ['co', /comed/], ['dr', /^dram/], ['po', /polic|crime/], ['sf', /science/], ['fa', /fantas|surnat|supernat/], ['ho', /horr/], ['th', /thriller|espionn|espionage/], ['my', /myst/], ['ro', /roman/], ['fm', /famil|jeunesse|children|kids|enfant/], ['hi', /hist|guerre|^war/], ['mu', /musi/], ['we', /western/], ['sp', /sport/]];
const TG = { 28: ['ac'], 12: ['av'], 35: ['co'], 18: ['dr'], 80: ['po'], 878: ['sf'], 14: ['fa'], 27: ['ho'], 53: ['th'], 9648: ['my'], 10749: ['ro'], 10751: ['fm'], 36: ['hi'], 10752: ['hi'], 10402: ['mu'], 37: ['we'], 10759: ['ac', 'av'], 10765: ['sf', 'fa'], 10768: ['hi'], 10762: ['fm'] };
const codesG = l => [...new Set((l || []).flatMap(x => typeof x === 'number' ? TG[x] || [] : RG.filter(([, r]) => r.test(norm(x))).map(([c]) => c)))];
const NT = { sombre: 'ambiance sombre', décalé: 'ton décalé', émouvant: 'histoires émouvantes', temps: 'voyages dans le temps', chasse: 'chasse à l’homme', IA: 'intelligence artificielle', retournement: 'fins surprenantes', 'histoire-vraie': 'histoires vraies', quête: 'grandes quêtes', culte: 'classiques cultes', époque: 'histoires d’époque', génie: 'héros de génie', équipe: 'esprit d’équipe', destin: 'grands destins', mort: 'l’au-delà' };
const nomT = x => NT[x] || x.replace(/-/g, ' ');
const CATG = [['film', 'films', 'Films'], ['serie', 'séries', 'Séries'], ['anime', 'animés', 'Animés']];
const catG = e => !e.tv ? 'film' : e.k === 'anime' ? 'anime' : 'serie';
const G = () => regl.gouts || { sig: {}, passe: {}, fait: 0 };

/* ---------- Le vivier : catalogue de départ, puis titres trouvés en ligne ---------- */
let VIV = null, promV = null;
const clesG = x => { const f = x.tv ? (x.k === 'anime' ? 'a' : 's') : 'f'; return [...new Set([x.o, x.t].map(y => norm(y)).filter(Boolean))].map(y => f + y); };
function connu(x) { for (const k of clesG(x)) { const e = VIV && VIV.ix.get(k); if (e && (!e.an || !x.an || Math.abs(e.an - x.an) < 3)) return e; } return VIV && x.id ? VIV.id.get(x.id) || null : null; }
function pose(x) { // ajoute au vivier, ou complète le titre déjà connu
  const e = connu(x); if (e) { if (!e.id && x.id) { e.id = x.id; VIV.id.set(x.id, e); } e.poster ||= x.poster; e.mn ||= x.mn; e.max = Math.min(e.max || 999, x.max || 999); e.ch ||= x.ch; return e; }
  x.c = clesG(x)[0] + (x.an || ''); if (!clesG(x).length) return null; clesG(x).forEach(k => VIV.ix.has(k) || VIV.ix.set(k, x)); if (x.id) VIV.id.set(x.id, x); VIV.l.push(x); return x;
}
const deCourt = y => pose({ t: y.t, o: y.o || '', an: +y.annee || 0, mn: y.mn || 0, k: y.kind, tv: !!y.tv, g: codesG(y.gz), th: [], r: '', p: y.lg || '', id: y.id, poster: y.poster || '', ad: y.ad, poids: y.poids || 0, n: 500, max: y.max || 0, ch: y.ch || '' });
function chargerV() {
  if (VIV && VIV.src === tmdbOk()) return Promise.resolve(VIV);
  return promV ||= json('catalogue.json').then(d => {
    VIV = { src: tmdbOk(), l: [], ix: new Map(), id: new Map(), df: {}, larges: 0 };
    d.l.forEach(x => { const e = pose({ ...x, tv: !x.m, id: '', poster: '' }); if (x.f && !x.tv) { e.id = 'f' + x.f; VIV.id.set(e.id, e); } });
    VIV.base = VIV.l.length; VIV.l.forEach(e => traits(e).forEach(([k]) => { VIV.df[k] = (VIV.df[k] || 0) + 1; })); return VIV;
  }).finally(() => { promV = null; });
}
// Élargit la recherche : catalogue TVmaze, nouveautés, et TMDB quand la clé est là
async function elargir(n = 4) {
  await chargerV(); const v = VIV, t = [];
  if (!tmdbOk()) for (let i = v.larges; i < n; i++) t.push(Maze.page(i).then(l => { l.forEach(deCourt); v.larges = Math.max(v.larges, i + 1); }));
  if (n > 1 && !v.neuf) t.push(garde('vitrine5:' + (tmdbOk() ? 't' : 'z') + auj(), 12, () => catalogue().vitrine()).then(l => { v.neuf = 1; l.flatMap(x => x[1]).forEach(deCourt); }));
  if (n > 1 && tmdbOk() && !v.proche) t.push((async () => { v.proche = 1; for (const s of signaux().filter(s => s.w > 1).sort((a, b) => b.w - a.w).slice(0, 5)) { await resoudreG(s.e); if (s.e.id && s.e.id[0] !== 'z') ((await ficheDe(s.e.id, 24 * 7)).similaires || []).forEach(deCourt); } })());
  await Promise.all(t.map(p => p.catch(() => {})));
}
// Avec TMDB : titres bien notés, dans les genres préférés, qui tiennent dans le temps choisi
async function chercherDuree(T) {
  if (!tmdbOk()) return; await chargerV(); const ab = filtreAbo() ? regl.abos.join('|') : '', h = HUM.find(x => x[0] === humeurX), g = h ? Object.keys(h[3]) : genresForts().slice(0, 3).map(x => x[0]);
  await Promise.all([false, true].map(tv => garde(`duree:${tv}${T}${g}${ab}${auj()}`, 24, () => Tmdb.decouvre(tv, g, T, ab)).then(l => l.forEach(deCourt)).catch(() => {})));
}

/* ---------- Le profil de goûts ---------- */
function traits(e) { // [caractéristique, force]
  if (e.tr && e.trn === e.g.length) return e.tr;
  const l = []; e.g.forEach(x => l.push(['g' + x, 1 / Math.sqrt(e.g.length)])); e.th.forEach(x => l.push(['t' + x, 1 / Math.sqrt(e.th.length)]));
  if (e.r) l.push(['r' + e.r, .8]); if (e.an) l.push(['d' + Math.floor(e.an / 10), .3]); l.push(['k' + e.k, .3]); if (e.p && !/^(us|en|english)$/i.test(e.p)) l.push(['p' + e.p.slice(0, 2).toLowerCase(), .35]);
  e.trn = e.g.length; return e.tr = l;
}
const rare = k => k === 'gdr' ? .16 : k[0] === 'k' ? .5 : Math.log(1 + VIV.base / (VIV.df[k] || 3)) / 3; // un thème rare en dit plus qu'un genre très courant
const vec = e => { const o = {}; for (const [k, v] of traits(e)) o[k] = v * rare(k); return o; };
const norme = v => Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
const cosinus = (a, b, na = norme(a), nb = norme(b)) => { let s = 0; for (const k in b) if (a[k]) s += a[k] * b[k]; return s / na / nb; };
const mini = e => ({ t: e.t, o: e.o || '', an: e.an, mn: e.mn, k: e.k, tv: e.tv, g: e.g, th: e.th, r: e.r || '', p: e.p || '', id: e.id || '', poster: e.poster || '' });
const vieux = (ts, demi) => Math.pow(.5, Math.max(0, Date.now() - ts) / 864e5 / demi);
const deLib = m => connu({ t: m.t, o: '', an: +m.annee || 0, k: m.kind, tv: m.tv, id: m.id }) || { t: m.t, o: '', an: +m.annee || 0, mn: m.duree || 0, k: m.kind, tv: m.tv, g: codesG(m.genres), th: [], r: '', p: '', id: m.id, poster: m.poster, c: m.id };
// Tout ce que l'appli a appris : { e, w, n } avec w > 0 si la personne aime, w < 0 sinon. Les vieux signaux comptent de moins en moins.
function signaux() {
  const l = new Map(), met = (e, w, n) => { const a = l.get(e.c); if (a) { a.w += w; if (w > 1 && a.n === 'vu') a.n = n; } else l.set(e.c, { e, w, n }); };
  for (const [c, s] of Object.entries(G().sig)) { const e = connu(s.e) || Object.assign(s.e, { c }); met(e, s.n === 'choix' ? s.w * Math.max(.4, vieux(s.ts, 365)) : s.w * Math.max(.3, vieux(s.ts, 540)), s.n); }
  for (const m of lib.values()) {
    if (m.ad) continue; const p = m.tv ? etat(m) : null, vus = Object.keys(m.vu).length; let w = m.suivi && !vus ? .4 : 0;
    if (m.tv && vus) w += m.pause && p.pct < 60 ? -.8 : p.pct >= 90 ? 1.3 : .5 + p.pct / 150; if (!m.tv && vus) w += .6;
    if (m.note) w += [0, -3, -1.6, .4, 2, 3][m.note] || 0; if (m.fav) w += 2.5;
    if (w) met(deLib(m), w * (m.fav ? 1 : Math.max(.35, vieux(m.touche || m.ajout, 400))), m.fav || m.note >= 4 ? 'aime' : 'vu');
  }
  const v = jeu().votes || {}; for (const d of HUB.duels || []) if (v[d.id]) { const x = v[d.id] === 1 ? d.a : d.b, e = x && x.k !== 'personne' && connu({ t: x.t, o: x.r, an: x.an, k: x.k, tv: x.k !== 'film' }); if (e) met(e, .4, 'vote'); }
  return [...l.values()].filter(s => s.w);
}
let PRO = null;
function profilG() {
  const s = signaux(), sg = s.length + ':' + s.reduce((a, x) => a + x.w, 0).toFixed(3) + VIV.base; if (PRO && PRO.sg === sg) return PRO;
  const P = {}; for (const { e, w } of s) { const v = vec(e), n = norme(v); for (const k in v) P[k] = (P[k] || 0) + w * v[k] / n; }
  return PRO = { sg, P, nP: norme(P), s, pos: s.filter(x => x.w > .3).map(x => { const v = vec(x.e); return { ...x, v, nv: norme(v) }; }) };
}
const genresForts = () => { if (!VIV) return []; const { P } = profilG(); return Object.keys(P).filter(k => k[0] === 'g' && P[k] > 0).map(k => [k.slice(1), P[k] / rare(k)]).sort((a, b) => b[1] - a[1]); };
// Note d'un titre : proximité avec le profil d'ensemble, et avec les titres aimés qui lui ressemblent le plus (pour garder des goûts variés)
function noter(e, p = profilG()) {
  const v = vec(e), nv = norme(v), pop = e.n < 100 ? .1 : e.n < 500 ? .06 : Math.min(100, e.poids || 0) / 100 * .04; if (!p.s.length) return { s: pop * 4, v, nv };
  let a = 0, b = 0, q = null, qs = 0; for (const x of p.pos) { if (x.e === e) continue; const c = cosinus(x.v, v, x.nv, nv) * Math.min(1, .55 + x.w / 6); if (c > qs) { qs = c; q = x; } if (c > a) { b = a; a = c; } else if (c > b) b = c; }
  return { s: .45 * cosinus(p.P, v, p.nP, nv) + .35 * a + .15 * b + pop, q: qs > .12 ? q : null, v, nv };
}
function pasPropose(e) { const s = G().sig[e.c]; if (s || (e.ad && !regl.adultes)) return true; const m = e.id && lib.get(e.id); if (m) return true; return VIV.mes.has(e); }
const majMes = () => { VIV.mes = new Set([...lib.values()].map(m => connu({ t: m.t, o: '', an: +m.annee || 0, k: m.kind, tv: m.tv, id: m.id })).filter(Boolean)); };
// Classe le vivier. « f » filtre les titres ; les catégories passées à la création ne sont jamais proposées
function classerG(f = () => true, force = '') {
  majMes(); return VIV.l.filter(e => (force || !G().passe[catG(e)]) && f(e) && !pasPropose(e)).map(e => ({ e, ...noter(e) })).sort((a, b) => b.s - a.s);
}
// Prend les meilleurs en évitant les propositions qui se ressemblent toutes
function varier(l, n) {
  const m = l.length ? l[0].s : 0, c = l.filter((x, i) => i < n || x.s > m * .45).slice(0, 80).map(x => ({ x, d: 0 })), r = [];
  while (r.length < n && c.length) { let k = 0, b = -9; c.forEach((y, i) => { const v = y.x.s - .3 * y.d; if (v > b) { b = v; k = i; } }); const { x } = c.splice(k, 1)[0]; r.push(x); for (const y of c) y.d = Math.max(y.d, cosinus(x.v, y.x.v, x.nv, y.x.nv)); }
  return r;
}
function raison(x) {
  const q = x.q; if (!q) return x.e.g.length ? `Une valeur sûre : ${x.e.g.slice(0, 2).map(g => NG[g].toLowerCase()).join(', ')}` : 'Une valeur sûre';
  const com = x.e.th.filter(t => q.e.th.includes(t)).slice(0, 2).map(nomT), g = com.length ? com : x.e.g.filter(t => q.e.g.includes(t)).slice(0, 2).map(t => NG[t].toLowerCase());
  return `Parce que tu ${['choix', 'aime', 'adore'].includes(q.n) ? 'as aimé' : q.n === 'vote' ? 'as voté pour' : 'as regardé'} ${q.e.t}${g.length ? ` : ${g.join(', ')}` : ''}`;
}

/* ---------- Retrouver la fiche et l'affiche d'un titre ---------- */
let fileG = Promise.resolve(), actifs = 0; const enV = new Map(), attG = [];
const place = () => new Promise(ok => { const go = () => { if (actifs < 2) { actifs++; ok(); } else attG.push(go); }; go(); });
const libere = d => setTimeout(() => { actifs--; const g = attG.shift(); if (g) g(); }, d);
async function resoudreG(e, ouvre) {
  if (e.id && (e.poster || (!e.tv && !tmdbOk()))) return e; if (!e.tv && !tmdbOk() && !ouvre) return e;
  const k = e.c + !!ouvre; if (enV.has(k)) return enV.get(k);
  const p = (async () => { await place(); try {
    if (!e.tv && !tmdbOk()) { e.id = await garde('idfilm:' + e.c, 24 * 60, () => Wiki.idFilm(e)); return e; }
    const v = await visuel({ t: e.t, r: e.o || e.t, an: e.an, k: e.tv ? e.k : 'film' }); if (v.id && (e.tv || v.id[0] === 'f')) { e.id = v.id; e.poster ||= v.img; VIV && VIV.id.set(e.id, e); } return e;
  } catch { return e; } finally { libere(tmdbOk() ? 0 : 450); enV.delete(k); } })();
  enV.set(k, p); return p;
}
const teinte = e => ({ ac: 14, av: 150, co: 42, dr: 205, po: 225, sf: 262, fa: 285, ho: 350, th: 235, my: 250, ro: 335, fm: 95, hi: 28, mu: 310, we: 24, sp: 125 }[e.g[0]] ?? 192);
const affG = (e, o = '') => `<span class="aff" data-ig="${esc(e.c)}"><span class="nu" style="background:linear-gradient(160deg,hsl(${teinte(e)} 38% 38%),hsl(${teinte(e)} 45% 17%))">${esc(e.t)}</span>${e.poster ? `<img style="position:relative" src="${esc(e.poster)}" alt="" loading="lazy">` : ''}${o}</span>`;
const vuesG = new Map(), retient = e => { vuesG.set(e.c, e); return e; }, trouveG = c => vuesG.get(c) || VIV.l.find(e => e.c === c);
// Les affiches manquantes se chargent quand la case arrive à l'écran
const oeilG = 'IntersectionObserver' in window ? new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { oeilG.unobserve(x.target); imageG(x.target); } }), { rootMargin: '150px' }) : null;
async function imageG(z) { const e = trouveG(z.dataset.ig); if (!e || z.querySelector('img')) return; await resoudreG(e); if (e.poster && z.isConnected && !z.querySelector('img')) z.insertAdjacentHTML('beforeend', `<img style="position:relative" src="${esc(e.poster)}" alt="">`); }
const imagesG = (z = vue) => z.querySelectorAll('[data-ig]').forEach(x => { if (!x.querySelector('img')) oeilG ? oeilG.observe(x) : imageG(x); });
const sousG = e => [KIND[e.k], e.an, e.mn ? (e.tv ? e.mn + ' min' : enTemps(e.mn)) : ''].filter(Boolean).join(' · ');
const vigG = (e, sous) => { retient(e); return `<button class="vig" data-a="ouvreg" data-c="${esc(e.c)}">${affG(e)}<span>${esc(e.t)}</span>${sous ? `<span class="doux p2">${esc(sous)}</span>` : ''}</button>`; };

/* ---------- Choix de départ : 5 films, 5 séries, 5 animés ---------- */
const TOTC = 5; let CHX = { cat: '', q: '', plus: 24, res: [] }, tG;
const choixDe = c => Object.entries(c === 'invite' ? invSig() : G().sig).filter(([, s]) => s.n === 'choix' && (c === 'invite' || catG(s.e) === c)).sort((a, b) => a[1].ts - b[1].ts).map(([k, s]) => retient(connu(s.e) || Object.assign(s.e, { c: k })));
async function sauveG(g) { PRO = null; soirX = null; await regler('gouts', g); prevoirCopie(); if (regl.compte && regl.compte.duo) prevoirPartage(); }
const signale = async (e, w, n) => { const g = G(); g.sig[e.c] = { w, n, ts: Date.now(), e: mini(e) }; await sauveG(g); };
function listeChoix() {
  const c = CHX.cat, ch = choixDe(c); if (CHX.q) return CHX.res;
  const l = VIV.l.filter(e => (c === 'invite' || catG(e) === c) && !ch.includes(e) && !e.ad), t = l.filter(e => e.n < 100).sort((a, b) => a.n - b.n || catG(b).localeCompare(catG(a))), r = l.filter(e => e.n >= 100 && e.n < 500), s = new Map(r.map(e => [e, ch.length ? noter(e).s * 400 - e.n % 40 : -e.n]));
  return [...ch, ...t, ...(CHX.ordre ||= r.sort((a, b) => s.get(b) - s.get(a))).filter(e => !ch.includes(e))];
}
function grilleChoix() {
  const z = $('#gch'); if (!z) return; const l = listeChoix(), ch = new Set(choixDe(CHX.cat).map(e => e.c)), v = CHX.q ? l : l.slice(0, CHX.plus);
  z.innerHTML = v.length ? `<div class="grille gc">${v.map(e => { retient(e); return `<button data-a="choixg" data-c="${esc(e.c)}" aria-pressed="${ch.has(e.c)}">${affG(e, `<span class="pt1">${ic('ok')}</span>`)}<span class="t">${esc(e.t)}</span><span class="doux pt">${e.an || ''}</span></button>`; }).join('')}</div>${v.length < l.length ? '<div style="padding:18px 16px 0"><button class="btn large" data-a="pluschoix">Voir d’autres titres</button></div>' : ''}` : `<p class="vide">${CHX.att ? 'Recherche' : `Aucun résultat pour « ${esc(CHX.q)} ». Essaie le titre original.`}</p>`; imagesG(z);
}
function barreChoix() {
  const z = $('#bch'); if (!z) return; if (CHX.cat === 'invite') { const n = choixDe('invite').length; z.innerHTML = `<div class="pch" aria-label="${n} sur ${TOTC}">${[...Array(TOTC)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${n} sur ${TOTC}</span></div><button class="btn plein" data-a="finvite" ${n ? '' : 'disabled'}>Chercher à deux</button>`; return; }
  const [, nom] = CATG.find(x => x[0] === CHX.cat), n = choixDe(CHX.cat).length;
  z.innerHTML = `<div class="pch" aria-label="${n} sur ${TOTC}">${[...Array(TOTC)].map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${n} sur ${TOTC}</span></div>${n ? `<button class="btn ${n >= TOTC ? 'plein' : ''}" data-a="suitechoix">${n >= TOTC ? 'Continuer' : `Continuer avec ${n}`}</button>` : `<button class="btn" data-a="passechoix">Passer les ${nom}</button>`}`;
}
async function ecranChoix(cat) {
  const inv = cat === 'invite', i = inv ? 0 : CATG.findIndex(x => x[0] === cat), n = jeton; if (i < 0) return va('gouts'); if (CHX.cat !== cat) CHX = { cat, q: '', plus: 24, res: [] };
  vue.innerHTML = `<header class="barre" style="justify-content:flex-start;gap:6px;padding-left:6px;padding-bottom:2px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1>${inv ? 'Et toi, tu aimes quoi ?' : CATG[i][2]}</h1>${inv ? '' : `<span class="doux" style="margin-left:auto;padding-right:8px">${i + 1} sur 3</span>`}</header><p class="soust" style="padding-bottom:12px">${inv ? 'Passe le téléphone à l’autre personne : 3 à 5 titres suffisent. Tes goûts à toi ne changent pas.' : `Choisis ${TOTC} ${CATG[i][1]} que tu aimes. Yuzu s’en sert pour trouver les suivants.`}</p><label class="cherche">${ic('loupe')}<input id="qg" type="search" placeholder="Chercher un titre" value="${esc(CHX.q)}" enterkeyhint="search" autocomplete="off" aria-label="Chercher un titre à choisir"></label><div id="gch"><div class="att">Chargement</div></div><div id="bch"></div>`;
  try { await chargerV(); } catch { if (n === jeton) $('#gch').innerHTML = '<div class="vide"><p>Le catalogue ne se charge pas.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; }
  if (n !== jeton) return; grilleChoix(); barreChoix(); if (cat !== 'film') elargir(1).then(() => { if (n === jeton) imagesG(); });
}
document.addEventListener('input', e => {
  if (e.target.id !== 'qg') return; const q = CHX.q = e.target.value.trim(), m = norm(q); clearTimeout(tG); if (!m) { CHX.q = ''; return grilleChoix(); }
  const loc = () => VIV.l.filter(x => (CHX.cat === 'invite' || catG(x) === CHX.cat) && !x.ad && [x.t, x.o].some(y => norm(y).includes(m))).sort((a, b) => norm(b.t).startsWith(m) - norm(a.t).startsWith(m) || a.n - b.n).slice(0, 30);
  CHX.res = loc(); CHX.att = CHX.cat !== 'film' || tmdbOk(); grilleChoix(); if (!CHX.att) return;
  tG = setTimeout(async () => { let l = []; try { l = propre(await catalogue().cherche(q)); } catch {} if (CHX.q !== q) return; l.forEach(deCourt); const a = loc(); l.map(connu).filter(x => x && (CHX.cat === 'invite' || catG(x) === CHX.cat) && !a.includes(x)).forEach(x => a.push(x)); CHX.res = a; CHX.att = false; grilleChoix(); }, 400);
});

/* ---------- Mes goûts ---------- */
async function ecranGouts() {
  const n = jeton, g = G(); vue.innerHTML = entete('Mes goûts') + '<div class="att">Chargement</div>'; try { await chargerV(); await chargerHub(); } catch {} if (n !== jeton) return; if (!VIV) { vue.innerHTML = entete('Mes goûts') + '<div class="vide"><p>Le catalogue ne se charge pas.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; }
  const p = profilG(), f = genresForts().slice(0, 5), mx = f.length ? f[0][1] : 1, th = Object.keys(p.P).filter(k => k[0] === 't' && p.P[k] > .15).sort((a, b) => p.P[b] - p.P[a]).slice(0, 8), non = Object.values(g.sig).filter(s => s.n === 'non').length, nb = p.s.length;
  vue.innerHTML = entete('Mes goûts') + (nb ? `<p class="soust">Yuzu s’appuie sur ${pl(nb, 'titre')}. Ce que tu regardes, notes, mets en favori ou écartes fait évoluer ce portrait.</p>
  ${f.length ? `<section class="bloc" style="margin-top:4px"><header><h2>Tes genres</h2></header><div class="bg">${f.map(([k, v]) => `<div><span>${NG[k]}</span><span class="jauge"><i style="width:${Math.max(8, Math.round(v / mx * 100))}%"></i></span></div>`).join('')}</div></section>` : ''}
  ${th.length ? `<section class="bloc"><header><h2>Ce qui te plaît</h2></header><p class="thm">${th.map(k => `<span>${esc(nomT(k.slice(1)).replace(/^./, c => c.toUpperCase()))}</span>`).join('')}</p></section>` : ''}` : `<div class="vide" style="padding-top:8px">${yuzu('content')}<p>Dis à Yuzu ce que tu aimes, et il cherchera des titres pour toi.</p><button class="btn plein" data-a="va" data-h="choix/film">Choisir mes titres</button></div>`)
    + (nb ? `<div style="padding:22px 16px 0"><button class="btn plein large" data-a="va" data-h="soir">${ic('de')}Que regarder ?</button></div>` + CATG.map(([c, , t]) => { const l = choixDe(c); return `<section class="bloc"><header><h2>${t}</h2><button class="doux" style="min-height:40px" data-a="va" data-h="choix/${c}">${l.length ? 'Modifier' : 'Choisir'}</button></header>${l.length ? `<div class="rang">${l.map(e => vigG(e)).join('')}</div>` : `<p class="doux" style="padding:0 16px">${g.passe[c] ? 'Catégorie passée : Yuzu n’en propose pas.' : 'Aucun titre choisi.'}</p>`}</section>`; }).join('')
      + `<div style="padding:30px 16px 0">${non ? `<button class="btn large" data-a="remettre">Reproposer les ${pl(non, 'titre écarté', 'titres écartés')}</button>` : ''}<button class="btn large" style="margin-top:10px" data-a="zerog">Repartir de zéro</button></div>` : ''); imagesG();
}
// Accueil : la rangée « Pour toi », ou l'invitation à choisir
const accG = () => regl.gouts && Object.keys(regl.gouts.sig).length || lib.size > 2 ? '<div id="pourtoi"></div>' : regl.goutsPlus > Date.now() ? '' : `<article class="carteF" style="margin-top:22px"><p class="cf">${ic('et')}Pour toi</p><h3>Dis-moi ce que tu aimes</h3><p class="doux">5 films, 5 séries, 5 animés, et Yuzu te trouve les suivants. Tu peux passer une catégorie.</p><div class="duobtn"><button class="btn" data-a="plustardg">Plus tard</button><button class="btn plein" data-a="va" data-h="choix/film">Choisir</button></div></article>`;
async function remplirPourToi() {
  const n = jeton; if (!$('#pourtoi')) return; const des = () => { const z = $('#pourtoi'); if (n !== jeton || !z) return; const l = varier(classerG(), 14); if (l.length) z.innerHTML = `<section class="bloc"><header><h2>Pour toi</h2><button class="doux" style="min-height:40px" data-a="va" data-h="gouts">Mes goûts</button></header><div class="rang">${l.map(x => vigG(x.e)).join('')}</div></section>`; imagesG(z); };
  try { await chargerV(); await chargerHub(); des(); if (!VIV.neuf) { await elargir(2); des(); } } catch {}
}

/* ---------- Que regarder ? ---------- */
const TEMPS = [[30, '30 min'], [60, '1 h'], [90, '1 h 30'], [120, '2 h'], [180, '3 h'], [300, 'Toute la soirée']];
let soirX = null, soirType = 'tout'; const soirVus = new Set();
const defMn = e => e.mn || (!e.tv ? Math.min(110, e.max || 110) : e.k === 'serie' ? 45 : 24);
const nbEp = (e, T) => Math.min(e.k === 'serie' ? 4 : 6, Math.floor((T + 5) / defMn(e)));
const tient = (e, T) => e.tv ? defMn(e) <= T + 5 : defMn(e) <= T + 5 && defMn(e) >= Math.min(T, 150) * .55; // un film doit aussi remplir la soirée
const typeOk = e => soirType === 'tout' || (soirType === 'film' ? !e.tv && e.k === 'film' : e.k === soirType);
function piocher(T) { // un titre parmi les meilleurs, au hasard mais pas n'importe comment, sans répéter
  const l = classerE(e => tient(e, T) && typeOk(e) && (!filtreAbo() || chezMoi(e)), soirType !== 'tout'); let r = l.filter(x => !soirVus.has(x.e.c)); if (!r.length && l.length) { l.forEach(x => soirVus.delete(x.e.c)); r = l; }
  if (!r.length) return { T, x: null, autres: [] }; const tirage = (l, w) => { const p = l.map(w); let h = p.reduce((a, b) => a + b, 0) * Math.random(); return l[Math.max(0, p.findIndex(v => (h -= v) <= 0))]; };
  // D'abord film, série ou animé, puis un titre parmi les mieux classés de cette famille
  const fam = CATG.map(([c]) => r.filter(y => catG(y.e) === c).slice(0, 8)).filter(y => y.length), mx = Math.max(...fam.map(y => y[0].s));
  const top = tirage(fam, y => Math.exp((y[0].s - mx) * 7) * (T >= 90 && !y[0].e.tv ? 2 : 1)), x = tirage(top, y => Math.exp((y.s - top[0].s) * 12));
  soirVus.add(x.e.c); return { T, x, autres: varier(r.filter(y => y !== x), 10) };
}
async function soir() {
  const n = jeton, T = TEMPS.some(x => x[0] === regl.soir) ? regl.soir : regl.soir === 240 ? 300 : 60;
  const tet = entete('Que regarder ?') + `<p class="soust">J’ai devant moi</p>${puces(TEMPS.map(([k, t]) => [String(k), t]), String(T), 'temps')}${barreE()}`, centre = () => document.querySelectorAll('.puces').forEach(z => { const p = z.querySelector('[aria-pressed=true]'); if (p) z.scrollLeft = p.offsetLeft - 60; });
  if (!soirX || soirX.T !== T) {
    vue.innerHTML = tet + `<div class="vide" style="padding-top:26px">${yuzu('content')}<p>Yuzu cherche pour toi</p></div>`; centre();
    try { await chargerV(); await chargerHub(); await Promise.race([Promise.all([elargir(4), chercherDuree(T)]), new Promise(r => setTimeout(r, 6000))]); if (VIV && filtreAbo() && tmdbOk()) await Promise.race([verifierOu(classerE(e => tient(e, T) && typeOk(e), soirType !== 'tout').slice(0, 40).map(x => x.e)), new Promise(r => setTimeout(r, 9000))]); } catch {}
    if (n !== jeton) return; if (!VIV) { vue.innerHTML = tet + '<div class="vide"><p>Le catalogue ne se charge pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return centre(); }
    // Durée inconnue (titres venus de TMDB) : on la vérifie, et on retire au sort si le titre est trop long
    for (let i = 0; i < 4; i++) {
      soirX = piocher(T); const e = soirX.x && soirX.x.e; if (!e) break;
      await Promise.race([resoudreG(e).then(async () => { if (!e.mn && e.id) e.mn = (await ficheDe(e.id, 24 * 7)).duree || 0; }).catch(() => {}), new Promise(r => setTimeout(r, 2500))]); if (n !== jeton) return; if (!e.mn || tient(e, T)) break;
    }
  }
  const { x, autres } = soirX, e = x && retient(x.e), nE = e && e.tv ? nbEp(e, T) : 0, mien = DUO || filtreAbo() ? [] : idees(T).filter(y => !humeurX || humeurDe(deLib(y.m)) >= .3).sort((a, b) => b.poids - a.poids).slice(0, 10), vide = !G().fait && !profilG().s.length;
  vue.innerHTML = tet + (e ? `<div class="idee"><button data-a="ouvreg" data-c="${esc(e.c)}" aria-label="${esc(e.t)}">${affG(e)}</button><h2>${esc(e.t)}</h2><p>${esc([KIND[e.k], e.an, e.g.slice(0, 2).map(g => NG[g]).join(', ')].filter(Boolean).join(' · '))}</p><p class="doux">${e.mn ? '' : 'Environ '}${e.tv ? (nE > 1 ? `${nE} épisodes, ${enTemps(nE * defMn(e))}` : `1 épisode, ${enTemps(defMn(e))}`) : enTemps(defMn(e))}</p><p class="rai">${raisonE(x)}</p></div>
  <div class="duobtn" style="padding:16px 16px 0"><button class="btn" data-a="autre">${ic('de')}Un autre</button><button class="btn plein" data-a="ouvreg" data-c="${esc(e.c)}">Voir la fiche</button></div>
  <div class="tri3"><button data-a="gardeg" data-c="${esc(e.c)}">${ic('plus')}À voir</button><button data-a="dejag" data-c="${esc(e.c)}">${ic('ok')}Déjà vu</button><button data-a="nong" data-c="${esc(e.c)}">${ic('x')}Pas pour moi</button></div>`
    : `<div class="vide">${yuzu('dort')}<p>${humeurX || filtreAbo() || DUO ? 'Rien ne colle avec tous ces choix.' : 'Rien de ce type ne tient dans ce temps-là.'} Essaie une autre durée${soirType !== 'tout' || humeurX || filtreAbo() ? ' ou enlève un filtre.</p><button class="btn" data-a="sansfiltre">Enlever les filtres</button>' : '.</p>'}</div>`)
    + (vide ? `<article class="carteF" style="margin-top:22px"><h3>Des idées plus proches de toi</h3><p class="doux">Choisis quelques titres que tu aimes, Yuzu cherchera dans ce sens.</p><div class="duobtn"><button class="btn plein" data-a="va" data-h="choix/film">Choisir mes titres</button></div></article>` : '')
    + (mien.length ? `<section class="bloc"><header><h2>Déjà dans ta liste</h2></header><div class="rang">${mien.map(y => vignette(y.m).replace(/<\/button>$/, `<span class="doux p2">${y.l ? `${abrege(y.l[0])}${y.l.length > 1 ? ` à É${y.l[y.l.length - 1].e}` : ''}, ` : ''}${enTemps(y.mn)}</span></button>`).replace(/<span class="pt1">.*?<\/svg><\/span>/, '')).join('')}</div></section>` : '')
    + (autres.length ? `<section class="bloc"><header><h2>D’autres idées</h2></header><div class="rang">${autres.map(y => vigG(y.e, y.e.tv ? pl(nbEp(y.e, T), 'épisode') : enTemps(defMn(y.e)))).join('')}</div></section>` : ''); centre(); imagesG();
}
const suivantG = async t => { soirX = null; if (route()[0] === 'soir') { await soir(); } else rendre(true); if (t) toast(t); };

Object.assign(A, {
  temps: async d => { soirX = null; await regler('soir', +d.v); rendre(true); }, autre: () => { soirX = null; rendre(true); window.scrollTo(0, 0); },
  ouvreg: async d => { const e = trouveG(d.c); if (!e.id) { toast('Ouverture de la fiche'); await resoudreG(e, true); } if (!e.id) return toast('La fiche de ce titre n’est pas trouvée pour l’instant'); va('fiche/' + e.id); },
  gardeg: async d => { const e = trouveG(d.c); if (!e.id) { toast('Ajout à ta liste'); await resoudreG(e, true); } if (!e.id) return toast('Ce titre n’est pas trouvé pour l’instant'); const f = await ficheDe(e.id), m = lib.get(e.id) || depuisFiche(f); m.suivi = true; await sauve(m); demanderNotif(); PRO = null; await suivantG(`${e.t} est dans « À voir »`); },
  dejag: d => { const e = trouveG(d.c); feuille(`<h2>Tu as aimé ?</h2><p class="doux" style="margin-bottom:12px">${esc(e.t)}</p>${[['3', 'J’ai adoré', 'plein'], ['1', 'C’était bien', ''], ['-1.2', 'Pas trop', '']].map(([v, t, c]) => `<button class="btn ${c}" data-a="deja2" data-c="${esc(e.c)}" data-v="${v}">${t}</button>`).join('')}`); },
  deja2: async d => { const e = trouveG(d.c); await signale(e, +d.v, +d.v > 2 ? 'adore' : 'vu'); ferme(); await suivantG('C’est noté, Yuzu s’en souviendra'); },
  nong: async d => { const e = trouveG(d.c); await signale(e, -1.4, 'non'); await suivantG(); toast(`${e.t} ne te sera plus proposé`, async () => { const g = G(); delete g.sig[e.c]; await sauveG(g); rendre(true); }); },
  choixg: async d => { const inv = CHX.cat === 'invite', e = trouveG(d.c), g = structuredClone(inv ? { sig: invSig(), passe: {} } : G()), on = !(g.sig[e.c] && g.sig[e.c].n === 'choix'); if (on && choixDe(CHX.cat).length >= TOTC) return toast(`${TOTC} titres, c’est parfait. Retire-en un pour changer.`);
    if (on) { g.sig[e.c] = { w: 3, n: 'choix', ts: Date.now(), e: mini(e) }; delete g.passe[CHX.cat]; } else delete g.sig[e.c]; if (inv) await regler('invite', { sig: g.sig }); else await sauveG(g); $('#gch').querySelectorAll('[data-a=choixg]').forEach(b => { if (b.dataset.c === e.c) b.setAttribute('aria-pressed', on); }); barreChoix(); if (navigator.vibrate) navigator.vibrate(12); },
  pluschoix: () => { CHX.plus += 24; grilleChoix(); }, plustardg: async () => { await regler('goutsPlus', Date.now() + 7 * 864e5); rendre(true); },
  suitechoix: async () => { const i = CATG.findIndex(x => x[0] === CHX.cat), g = G(); if (i < 2) { CHX.cat = ''; return location.replace('#choix/' + CATG[i + 1][0]); } g.fait = Date.now(); await sauveG(g); CHX.cat = ''; location.replace('#gouts'); setTimeout(() => toast('C’est noté. Tes propositions sont prêtes', null, 'content'), 120); },
  passechoix: async () => { const g = G(); g.passe[CHX.cat] = 1; await sauveG(g); return A.suitechoix(); },
  remettre: async () => { const g = G(); for (const k in g.sig) if (g.sig[k].n === 'non') delete g.sig[k]; await sauveG(g); rendre(true); toast('Ces titres peuvent revenir'); },
  zerog: () => feuille('<h2>Repartir de zéro ?</h2><p class="doux">Tes choix et les titres écartés sont oubliés. Ta liste, tes notes et tes favoris ne changent pas.</p><button class="btn plein" data-a="zerog2">Oui, recommencer</button><button class="btn" data-a="fermer">Annuler</button>'),
  zerog2: async () => { ferme(); await sauveG({ sig: {}, passe: {}, fait: 0 }); va('choix/film'); }
});
function miniSur(x) { // titre venu d'ailleurs (sauvegarde, ami) : seuls les champs attendus sont gardés
  if (!x || typeof x !== 'object' || !KIND[x.k] || !norm(String(x.t || x.o || ''))) return null; const s = y => String(y || '').slice(0, 200), li = l => (Array.isArray(l) ? l : []).filter(y => typeof y === 'string').slice(0, 8);
  return { t: s(x.t), o: s(x.o), an: +x.an || 0, mn: +x.mn || 0, k: x.k, tv: !!x.tv, g: li(x.g).filter(y => NG[y]), th: li(x.th), r: s(x.r), p: s(x.p), id: /^[ztf]\d+$/.test(x.id) ? x.id : '', poster: imgSure(x.poster) };
}
// Remise en place d'une sauvegarde : seules les données bien formées sont gardées
async function reprendreGouts(d) {
  if (!d || typeof d !== 'object' || typeof d.sig !== 'object' || !d.sig) return; const g = structuredClone(G());
  for (const [c, x] of Object.entries(d.sig).slice(0, 3000)) if (!g.sig[c] && /^[fsa][a-z0-9 ]+$/.test(c) && x && miniSur(x.e) && ['choix', 'non', 'vu', 'adore'].includes(x.n) && Math.abs(+x.w) <= 3) g.sig[c] = { w: +x.w, n: x.n, ts: +x.ts || Date.now(), e: miniSur(x.e) };
  for (const [k] of CATG) if (d.passe && d.passe[k] && !choixDe(k).length) g.passe[k] = 1; g.fait ||= +d.fait || 0; await sauveG(g);
}
