'use strict';
// La collection : suivi, épisodes vus, prochain épisode, rappels
const lib = new Map();
const cEp = x => `${x.s}x${x.e}`;
const sorti = x => !!x.d && x.d <= auj();
const abrege = x => `S${x.s} É${x.e}`;

function depuisFiche(f, o = {}) {
  const g = {}; for (const k of ['id', 'kind', 'tv', 't', 'poster', 'posterG', 'back', 'annee', 'date', 'duree', 'fini', 'imdb', 'eps', 'genres', 'ad']) if (f[k] !== undefined || k !== 'ad') g[k] = f[k];
  return { suivi: false, fav: false, pause: false, note: 0, vu: {}, ajout: Date.now(), touche: 0, ...o, ...g, maj: Date.now() };
}
async function sauve(m) { lib.set(m.id, m); await ecrire('suivi', m.id, m); planifier(); }
async function retire(id) { lib.delete(id); await oter('suivi', id); planifier(); }

// Prochain épisode : le premier non vu après le dernier vu, sinon le premier non vu
function prochain(m) {
  if (!m.tv) return null;
  const l = m.eps; let der = -1; l.forEach((x, i) => { if (m.vu[cEp(x)]) der = i; });
  return l.slice(der + 1).find(x => !m.vu[cEp(x)]) || l.find(x => !m.vu[cEp(x)] && sorti(x)) || null;
}
function etat(m) {
  if (!m.tv) { const d = m.duree || 0, p = m.vu.film ? 100 : m.min > 0 && d ? Math.min(99, Math.max(1, Math.round(m.min / d * 100))) : 0; return { cat: p === 100 ? 'fini' : p ? 'encours' : 'avoir', pct: p, reste: 0 }; }
  const so = m.eps.filter(sorti), v = m.eps.filter(x => m.vu[cEp(x)]).length, reste = so.filter(x => !m.vu[cEp(x)]).length, p = prochain(m);
  const cat = m.pause ? 'pause' : !v ? 'avoir' : reste ? 'encours' : m.fini ? 'fini' : 'ajour';
  return { cat, v, reste, p, sortis: so.length, pct: !v || !so.length ? 0 : reste ? Math.min(99, Math.max(1, Math.round(v / so.length * 100))) : 100 };
}
// Minutes qu'il reste à voir : épisodes sortis non vus, ou fin du film commencé
const resteMn = m => m.tv ? m.eps.reduce((a, x) => a + (sorti(x) && !m.vu[cEp(x)] ? x.r || m.duree || 0 : 0), 0) : m.vu.film ? 0 : Math.max(0, (m.duree || 0) - (m.min || 0));
const suivis = () => [...lib.values()].filter(m => m.suivi);

function stats() {
  let ep = 0, mn = 0, fi = 0;
  for (const m of lib.values()) {
    if (!m.tv) { if (m.vu.film) { fi++; mn += m.duree || 0; } continue; }
    for (const x of m.eps) if (m.vu[cEp(x)]) { ep++; mn += x.r || m.duree || 0; }
  }
  return { ep, fi, h: Math.round(mn / 60) };
}

// Met à jour les séries suivies (nouveaux épisodes, dates)
async function rafraichir(force) {
  let n = 0;
  for (const m of suivis()) {
    const age = (Date.now() - m.maj) / 36e5; if (!force && age < (m.fini ? 24 * 14 : 12)) continue;
    try { const f = await ficheDe(m.id, 1), a = lib.get(m.id); if (a) { const eps = f.eps.length || !m.tv ? f.eps : a.eps; await sauve({ ...depuisFiche({ ...f, eps }, a) }); n++; } } catch {}
    await new Promise(r => setTimeout(r, 400));
  }
  return n;
}

// Rappels : on donne à Android la liste des sorties à venir
const Natif = window.Natif || null;
let tPlan;
function evenements() {
  const l = [], max = dansJours(180);
  for (const m of suivis()) {
    if (m.muet || m.pause) continue;
    if (m.tv) {
      const par = {}; m.eps.forEach(x => { if (x.d >= auj() && x.d <= max && !m.vu[cEp(x)]) (par[x.d] ||= []).push(x); });
      for (const d in par) { const e = par[d]; l.push({ d, id: m.id, titre: m.t, texte: e.length > 1 ? `${e.length} nouveaux épisodes : ${abrege(e[0])} à ${abrege(e[e.length - 1])}` : `Nouvel épisode : ${abrege(e[0])}${e[0].t ? ' · ' + e[0].t : ''}` }); }
    } else if (m.date >= auj() && m.date <= max && !m.vu.film) l.push({ d: m.date, id: m.id, titre: m.t, texte: 'Le film sort aujourd’hui' });
  }
  return l.sort((a, b) => a.d < b.d ? -1 : 1).slice(0, 300);
}
function planifier() { if (typeof prevoirCopie === 'function') prevoirCopie(); if (typeof prevoirPartage === 'function') prevoirPartage(); if (!Natif) return; clearTimeout(tPlan); tPlan = setTimeout(() => { Natif.planifier(JSON.stringify(evenements()), regl.heure); if (Natif.widget) Natif.widget(JSON.stringify(pourWidget())); }, 400); }
// Widget : les séries en cours et leurs prochains épisodes sortis
function pourWidget() {
  return suivis().filter(m => m.tv && !m.pause).map(m => ({ m, s: etat(m) })).filter(x => x.s.p && sorti(x.s.p) && x.s.cat === 'encours').sort((a, b) => b.m.touche - a.m.touche).slice(0, 6).map(({ m, s }) => {
    const i = m.eps.indexOf(s.p); return { id: m.id, t: m.t, img: m.poster || '', eps: m.eps.slice(i).filter(x => sorti(x) && !m.vu[cEp(x)]).slice(0, 15).map(x => ({ k: cEp(x), n: abrege(x), t: x.t || '' })) };
  });
}
// Épisodes cochés depuis le widget pendant que l'appli était fermée
async function appliquerCoches() {
  if (!Natif || !Natif.coches) return; let l = []; try { l = JSON.parse(Natif.coches()); } catch {}
  for (const c of l) { const m = lib.get(c.id); if (m && m.eps.some(x => cEp(x) === c.k)) { m.vu[c.k] ||= c.ts; m.touche = Math.max(m.touche, c.ts); await sauve(m); } }
}

// Quand la clé TMDB arrive, les séries TVmaze deviennent des fiches TMDB (français), sans perdre les épisodes vus
async function migrer(avance) {
  const l = [...lib.values()].filter(m => m.id[0] === 'z'); let ok = 0, i = 0;
  for (const m of l) {
    avance && avance(++i, l.length);
    try {
      const id = m.imdb && await Tmdb.depuisImdb(m.imdb); if (!id || lib.has(id)) continue;
      const f = await ficheDe(id), la = new Set(f.eps.map(cEp));
      if (Object.keys(m.vu).some(k => !la.has(k))) continue; // numérotation différente : on garde l'ancienne fiche
      await sauve(depuisFiche(f, m)); await retire(m.id); ok++;
      if (regl.listes.some(l => l.t.some(x => x.id === m.id))) { regl.listes.forEach(l => { l.t = l.t.map(x => x.id === m.id ? carte(f) : x); }); await sauveListes(); }
    } catch {}
  }
  return { ok, total: l.length };
}

// Listes perso : [{ id, n, t: [cartes] }]
const carte = f => ({ id: f.id, kind: f.kind, tv: !!f.tv, t: f.t, poster: f.poster || '', annee: f.annee || '' });
const sauveListes = () => { prevoirCopie(); return regler('listes', regl.listes); };

// Bilan d'une année. « bloc » : compter aussi les épisodes cochés à plusieurs d'un coup (rattrapage)
async function bilan(an, bloc) {
  const b = { mois: Array(12).fill(0), ep: 0, films: 0, mn: 0, exclus: 0, titres: [], genres: [], voix: [], kinds: {}, manque: [] }, G = {}, V = new Map();
  for (const m of lib.values()) {
    let mn = 0, n = 0;
    if (m.tv) {
      const lots = {}; for (const k in m.vu) lots[m.vu[k]] = (lots[m.vu[k]] || 0) + 1;
      for (const x of m.eps) {
        const t = m.vu[cEp(x)], d = t && new Date(t); if (!t || d.getFullYear() !== an) continue;
        if (!bloc && lots[t] > 3) { b.exclus++; continue; }
        const r = x.r || m.duree || 0; mn += r; n++; b.mois[d.getMonth()] += r;
      }
      b.ep += n;
    } else if (m.vu.film) { const d = new Date(m.vu.film); if (d.getFullYear() === an) { n = 1; mn = m.duree || 0; b.films++; b.mois[d.getMonth()] += mn; } }
    if (!n) continue;
    b.mn += mn; b.kinds[m.kind] = (b.kinds[m.kind] || 0) + mn; b.titres.push({ m, mn, n }); genresFr(m.genres).forEach(g => { G[g] = (G[g] || 0) + mn; });
    // Voix françaises déjà chargées pour ce titre
    const c = await lire('cache', 'voix6:' + m.id + 'k').catch(() => 0) || await lire('cache', 'voix6:' + m.id).catch(() => 0);
    if (!c) b.manque.push([m.id, mn]);
    const vus = new Set(); if (c) c.d.lignes.forEach(l => { const k = norm(l.vf); if (!l.vf || l.vf === l.n || / puis | et |,|\//.test(l.vf) || vus.has(k)) return; vus.add(k); const y = V.get(k) || { n: l.vf, img: '', lien: '', titres: [], mn: 0 }; y.img ||= l.vimg || ''; y.lien ||= l.lien || ''; y.titres.push(m.t); y.mn += mn; V.set(k, y); });
  }
  b.titres.sort((x, y) => y.mn - x.mn || y.n - x.n); b.genres = Object.entries(G).sort((x, y) => y[1] - x[1]).slice(0, 5);
  b.voix = [...V.values()].filter(x => x.titres.length > 1).sort((x, y) => y.titres.length - x.titres.length || y.mn - x.mn).slice(0, 6);
  return b;
}
