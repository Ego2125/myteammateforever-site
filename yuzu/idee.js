'use strict';
/* L'idée du soir : une notification avec un titre à regarder, préparée à l'avance pour les deux semaines qui viennent */
async function candidatsSoir() {
  const { cours, films, avoir } = tris(), libre = m => !m.muet && !m.ad;
  const suite = cours.filter(libre).slice(0, 4).map(m => { const p = etat(m).p, r = p.r || m.duree; return { id: m.id, titre: `Ce soir : ${m.t} ?`, texte: `Tu en es à ${abrege(p)}${r ? `, ${enTemps(r)}` : ''}.` }; });
  const finir = films.filter(libre).slice(0, 2).map(m => ({ id: m.id, titre: `Et si tu finissais ${m.t} ?`, texte: `Il te reste ${enTemps(resteMn(m))}.` }));
  const liste = avoir.filter(m => libre(m) && (m.tv ? m.eps.some(sorti) : m.date && m.date <= auj())).slice(0, 6).map(m => ({ id: m.id, titre: `Ce soir : ${m.t} ?`, texte: `${m.tv ? 'Cette série t’attend' : `Ce film t’attend${m.duree ? ` (${enTemps(m.duree)})` : ''}`} dans « À voir ».` }));
  const gouts = [];
  try {
    await chargerV(); if (VIV && (Object.keys(G().sig).length || lib.size > 2)) for (const x of varier(classerG(e => !e.ad), 8)) {
      if (gouts.length >= 5) break; const e = x.e; if (!e.id) await Promise.race([resoudreG(e), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
      if (/^[ztf]\d+$/.test(e.id || '')) gouts.push({ id: e.id, titre: `Ce soir : ${e.t} ?`, texte: raison(x) + '.' });
    }
  } catch {}
  return [gouts, suite, liste, finir].filter(l => l.length);
}
const joursSoir = () => [...Array(14)].map((_, i) => dansJours(i)).filter(d => regl.idee === 'tous' || [5, 6].includes(dateDe(d).getDay())).filter(d => d !== auj() || new Date().toTimeString().slice(0, 5) < regl.ideeH);
async function ideesSoir() {
  if (!['we', 'tous'].includes(regl.idee)) return []; const js = joursSoir(), c = js.length ? await candidatsSoir() : []; if (!c.length) return [];
  const pris = new Set(), r = []; // un soir sur deux une découverte, sinon un titre déjà dans la liste, sans répéter
  for (const d of js) {
    const n = Math.round((dateDe(d) - new Date(2026, 0, 1)) / 864e5), l = [...c.slice(n % c.length), ...c.slice(0, n % c.length)].flat().find(x => !pris.has(x.id)); if (!l) break;
    pris.add(l.id); r.push({ d, h: regl.ideeH, soir: 1, ...l });
  }
  return r;
}
// Les rappels partent tout de suite avec les dernières idées connues ; les nouvelles suivent quand elles sont prêtes
let idN = 0;
const envoiPlan = () => { const mtn = new Date().toTimeString().slice(0, 5); Natif.planifier(JSON.stringify([...evenements(), ...regl.ideesP.filter(x => regl.idee !== 'non' && (x.d > auj() || (x.d === auj() && x.h > mtn)))]), regl.heure); };
async function majIdees() { const n = ++idN, l = await ideesSoir().catch(() => null); if (!l || n !== idN || JSON.stringify(l) === JSON.stringify(regl.ideesP)) return; await regler('ideesP', l); envoiPlan(); }
Object.assign(A, { idees: async d => { await regler('idee', d.v); if (d.v !== 'non') demanderNotif(); planifier(); rendre(true); } });
