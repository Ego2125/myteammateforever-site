'use strict';
// La collection : suivi, épisodes vus, prochain épisode, rappels
const lib = new Map();
const cEp = x => `${x.s}x${x.e}`;
const sorti = x => !!x.d && x.d <= auj();
const abrege = x => `S${x.s} É${x.e}`;

function depuisFiche(f, o = {}) {
  const g = {}; for (const k of ['id', 'kind', 'tv', 't', 'poster', 'posterG', 'back', 'annee', 'date', 'duree', 'fini', 'imdb', 'eps']) g[k] = f[k];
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
  if (!m.tv) return { cat: m.vu.film ? 'fini' : 'avoir', pct: m.vu.film ? 100 : 0, reste: 0 };
  const so = m.eps.filter(sorti), v = m.eps.filter(x => m.vu[cEp(x)]).length, reste = so.filter(x => !m.vu[cEp(x)]).length, p = prochain(m);
  const cat = m.pause ? 'pause' : !v ? 'avoir' : reste ? 'encours' : m.fini ? 'fini' : 'ajour';
  return { cat, v, reste, p, pct: so.length ? Math.min(100, Math.round(v / so.length * 100)) : 0 };
}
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
function planifier() { if (!Natif) return; clearTimeout(tPlan); tPlan = setTimeout(() => Natif.planifier(JSON.stringify(evenements()), regl.heure), 400); }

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
    } catch {}
  }
  return { ok, total: l.length };
}
