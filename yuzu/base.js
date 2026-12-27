'use strict';
const VERSION = '0.21', CODE = 21, SITE = 'https://myteammateforever.com/';
// Outils communs : stockage, réseau, dates, échappement
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const texte = h => { const d = new DOMParser().parseFromString(h || '', 'text/html'); return d.body.textContent.trim(); };
const jourDe = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const auj = () => jourDe(new Date());
const dansJours = n => { const d = new Date(); d.setDate(d.getDate() + n); return jourDe(d); };
const dateDe = j => { const [a, m, d] = j.split('-').map(Number); return new Date(a, m - 1, d); };
const ecart = j => Math.round((dateDe(j) - dateDe(auj())) / 864e5);
const dateFr = (j, o = { day: 'numeric', month: 'long', year: 'numeric' }) => j ? dateDe(j).toLocaleDateString('fr-FR', o).replace(/^1 /, '1er ') : 'Date inconnue';
function quand(j) {
  if (!j) return 'Date inconnue';
  const n = ecart(j);
  if (n === 0) return 'Aujourd’hui'; if (n === 1) return 'Demain'; if (n === -1) return 'Hier';
  if (n > 1 && n < 7) return dateFr(j, { weekday: 'long' }).replace(/^./, c => c.toUpperCase());
  return dateFr(j, Math.abs(n) < 300 ? { day: 'numeric', month: 'long' } : undefined);
}
const pl = (n, mot, plu = mot + 's') => `${n.toLocaleString('fr-FR')} ${n > 1 ? plu : mot}`;

// IndexedDB : « suivi » (la collection), « cache » (fiches), « regl » (réglages)
const base = new Promise((ok, ko) => {
  const r = indexedDB.open('generique', 1);
  r.onupgradeneeded = () => ['suivi', 'cache', 'regl'].forEach(n => r.result.createObjectStore(n));
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
async function bd(table, mode, f) {
  const t = (await base).transaction(table, mode), q = f(t.objectStore(table));
  return new Promise((ok, ko) => { t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => ko(t.error); });
}
const lire = (t, k) => bd(t, 'readonly', s => s.get(k));
const ecrire = (t, k, v) => bd(t, 'readwrite', s => s.put(v, k));
const oter = (t, k) => bd(t, 'readwrite', s => s.delete(k));
const vider = t => bd(t, 'readwrite', s => s.clear());
const tout = t => bd(t, 'readonly', s => s.getAll());

async function json(url, opt = {}) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), 15000);
  try {
    let r = await fetch(url, { ...opt, signal: c.signal });
    if (r.status === 429) { await new Promise(x => setTimeout(x, 2500)); r = await fetch(url, { ...opt, signal: c.signal }); }
    if (!r.ok) { const e = Error('HTTP ' + r.status); e.code = r.status; throw e; }
    return await r.json();
  } finally { clearTimeout(h); }
}
// Garde le résultat `heures` ; hors ligne, rend l'ancien résultat s'il existe
async function garde(cle, heures, f) {
  const v = await lire('cache', cle).catch(() => null);
  if (v && Date.now() - v.ts < heures * 36e5) return v.d;
  try { const d = await f(); ecrire('cache', cle, { ts: Date.now(), d }).catch(() => {}); return d; }
  catch (e) { if (v) return v.d; throw e; }
}
const regl = { accent: 'corail', cle: '', heure: '19:00', idee: 'we', ideeH: '20:30', ideesP: [], filtre: 'tout', vue: 'encours', abos: [], listes: [], bloc: false, serveur: false, compte: null, spoils: false, copie: null, soir: 60, badges: null, agenda: 'liste', tricat: 'pop', nonvus: false, adultes: false, tuto: 0, jeu: null, popup: '', pop: true, echoVu: 0, top: [], dbl: [], vovf: '', gouts: null, goutsPlus: 0, invite: null, soirAbo: false };
const tmdbOk = () => !!(regl.cle || regl.serveur);
const SERVEUR = { url: 'https://wpoxpnqkgpigsjlqmjvm.supabase.co', cle: 'sb_publishable_2Q2JNW3FhyrHR08YZI9JBQ_8DTXP0ns' }; // clé publique, faite pour être visible
const regler = (k, v) => { regl[k] = v; return ecrire('regl', k, v); };
// Mêmes noms de genres partout, quelle que soit la source
const GFR = { 'Crime': ['Policier'], 'Action & Adventure': ['Action', 'Aventure'], 'Science-Fiction & Fantastique': ['Science-fiction', 'Fantastique'], 'Sci-Fi & Fantasy': ['Science-fiction', 'Fantastique'], 'War & Politics': ['Guerre', 'Politique'], 'Kids': ['Jeunesse'], 'Science-Fiction': ['Science-fiction'], 'Familial': ['Famille'] };
const genresFr = l => [...new Set((l || []).flatMap(g => GFR[g] || [g]))];
