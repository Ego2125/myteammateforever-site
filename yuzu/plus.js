'use strict';
/* ---------- Que regarder ce soir ? ---------- */
const dureeEp = (m, x) => x.r || m.duree || (m.kind === 'serie' ? 45 : 24);
const enTemps = n => n < 60 ? n + ' min' : Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + String(n % 60).padStart(2, '0') : '');
function idees(T) { // titres de la liste qui tiennent dans le temps choisi
  return suivis().filter(m => !m.pause && typeOk({ tv: m.tv, k: m.kind })).map(m => {
    if (!m.tv) { const d = resteMn(m) || 110; return !m.vu.film && m.date && m.date <= auj() && d <= T ? { m, mn: d, sur: !!m.duree, poids: m.min ? 3 : 2 } : null; }
    const s = etat(m), i = s.p ? m.eps.indexOf(s.p) : -1; if (i < 0 || !sorti(s.p)) return null;
    let mn = 0; const l = []; for (const x of m.eps.slice(i)) { if (m.vu[cEp(x)] || !sorti(x)) continue; const d = dureeEp(m, x); if (mn + d > T + 5 || l.length >= 6) break; mn += d; l.push(x); }
    return l.length ? { m, mn, l, sur: l.every(x => x.r || m.duree), poids: s.cat === 'encours' ? 3 : 1.5, debut: !s.v } : null;
  }).filter(Boolean);
}

/* ---------- Badges ---------- */
function mesures() { // les épisodes cochés à plusieurs d'un coup (rattrapage) ne comptent pas pour les marathons
  const st = stats(), j = {}, we = {}; let nuit = 0, finies = 0, animes = 0;
  for (const m of lib.values()) {
    if (m.tv && etat(m).cat === 'fini') finies++;
    const lots = {}; for (const k in m.vu) lots[m.vu[k]] = (lots[m.vu[k]] || 0) + 1;
    for (const k in m.vu) {
      const t = m.vu[k], d = new Date(t); if (m.kind === 'anime') animes++; if (lots[t] > 3) continue;
      const c = jourDe(d), w = d.getDay(); j[c] = (j[c] || 0) + 1; if (d.getHours() < 5) nuit++;
      if (w === 6 || w === 0) { const s = new Date(d); if (w === 0) s.setDate(s.getDate() - 1); const y = jourDe(s); we[y] = (we[y] || 0) + 1; }
    }
  }
  let suite = 0, mx = 0, p = ''; for (const c of Object.keys(j).sort()) { suite = p && Math.round((dateDe(c) - dateDe(p)) / 864e5) === 1 ? suite + 1 : 1; mx = Math.max(mx, suite); p = c; }
  const g = jeu(), th = {}; HUB.quiz.forEach(q => { th['th_' + q.id] = (g.qok[q.id] || []).length; });
  for (const k in g.qok) th['th_' + k] ??= g.qok[k].length;
  return { ...th, xp: g.xp, quizs: g.quizs, parfaits: g.parfaits, qjn: g.qjn, dv: g.dv, vt: g.vt, votes: Object.keys(g.votes).length + g.vj, ep: st.ep, fi: st.fi, h: st.h, finies, animes, nuit, jour: Math.max(0, ...Object.values(j)), we: Math.max(0, ...Object.values(we)), suite: mx, fav: [...lib.values()].filter(m => m.fav).length, listes: regl.listes.length, notes: [...lib.values()].filter(m => m.note).length };
}
const BADGES = [
  ['Épisodes', [['ep1', 'Premier épisode', 'ep', 1, 'Coche ton premier épisode'], ['ep50', 'Bien lancé', 'ep', 50, '50 épisodes vus'], ['ep100', 'Centenaire', 'ep', 100, '100 épisodes vus'], ['ep500', 'Canapé préféré', 'ep', 500, '500 épisodes vus'], ['ep1000', 'Mille et une nuits', 'ep', 1000, '1 000 épisodes vus'], ['ep5000', 'Légende du canapé', 'ep', 5000, '5 000 épisodes vus']]],
  ['Séries et films', [['fin1', 'Clap de fin', 'finies', 1, 'Termine une série'], ['fin10', 'Finisseur', 'finies', 10, 'Termine 10 séries'], ['fin50', 'Rien ne m’arrête', 'finies', 50, 'Termine 50 séries'], ['fi1', 'Première séance', 'fi', 1, 'Regarde un film'], ['fi25', 'Cinéphile', 'fi', 25, '25 films vus'], ['fi100', 'Salle obscure', 'fi', 100, '100 films vus']]],
  ['Marathons', [['jour6', 'Encore un dernier', 'jour', 6, '6 épisodes dans la même journée'], ['we12', 'Week-end marathon', 'we', 12, '12 épisodes en un week-end'], ['suite7', 'Fidèle au poste', 'suite', 7, '7 jours d’affilée avec un épisode'], ['nuit10', 'Oiseau de nuit', 'nuit', 10, '10 épisodes vus après minuit'], ['h100', 'Cent heures', 'h', 100, '100 heures devant l’écran'], ['h1000', 'Mille heures', 'h', 1000, '1 000 heures devant l’écran']]],
  ['Connaissances', [['q1', 'Première copie', 'quizs', 1, 'Termine un quiz'], ['qp1', 'Sans faute', 'parfaits', 1, 'Un quiz sans aucune erreur'], ['qp10', 'Imbattable', 'parfaits', 10, '10 quiz sans aucune erreur'], ['qj7', 'Élève assidu', 'qjn', 7, '7 quiz du jour terminés'], ['xp500', 'Tête bien faite', 'xp', 500, '500 XP gagnés'], ['xp2000', 'Encyclopédie', 'xp', 2000, '2 000 XP gagnés'],
    ...[['series', 'Expert séries', 'Séries cultes'], ['films', 'Expert films', 'Films cultes'], ['reals', 'Œil de réalisateur', 'Réalisateurs'], ['musiques', 'Oreille d’or', 'Musiques de films'], ['acteurs', 'Directeur de casting', 'Acteurs et actrices'], ['animes', 'Sensei', 'Animés'], ['animation', 'Âme d’enfant', 'Films d’animation'], ['voix', 'Roi de la VF', 'Voix françaises'], ['sagas', 'Maître des sagas', 'Sagas et univers']].map(([k, n, t]) => ['th' + k, n, 'th_' + k, 12, `12 bonnes réponses au thème ${t}`])]],
  ['Communauté', [['v10', 'Voix du peuple', 'votes', 10, 'Vote dans 10 duels'], ['v50', 'Juré officiel', 'votes', 50, 'Vote dans 50 duels'], ['vt7', 'Supporter', 'vt', 7, 'Vote 7 fois dans les tournois'], ['dv1', 'Premier trophée', 'dv', 1, 'Gagne un défi contre un ami'], ['dv10', 'Champion', 'dv', 10, 'Gagne 10 défis contre tes amis']]],
  ['Passions', [['an100', 'Otaku', 'animes', 100, '100 épisodes d’animés'], ['fav10', 'Cœur d’artichaut', 'fav', 10, '10 favoris'], ['notes20', 'Critique', 'notes', 20, 'Note 20 titres'], ['liste3', 'Bien rangé', 'listes', 3, 'Crée 3 listes']]]
];
const tousBadges = BADGES.flatMap(b => b[1]);
// Badges gagnés depuis la dernière fois. La toute première fois, on les note sans les annoncer.
async function nouveauxBadges(muet) {
  const v = mesures(), l = tousBadges.filter(b => v[b[2]] >= b[3]), prem = !regl.badges, n = l.filter(b => prem || !regl.badges[b[0]]); if (!n.length && !prem) return [];
  await regler('badges', { ...(regl.badges || {}), ...Object.fromEntries(n.map(b => [b[0], prem || muet ? 1 : Date.now()])) }); return prem || muet ? [] : n;
}
function badges() {
  const v = mesures(), g = tousBadges.filter(b => v[b[2]] >= b[3]).length;
  vue.innerHTML = `<header class="barre" style="justify-content:flex-start;gap:6px;padding-left:6px;padding-bottom:4px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1>Mes badges</h1></header><p class="doux" style="padding:0 16px">${g ? `${pl(g, 'badge gagné', 'badges gagnés')} sur ${tousBadges.length}` : 'Coche ton premier épisode pour gagner un badge.'}</p>`
    + BADGES.map(([t, l]) => `<section class="bloc"><header><h2>${t}</h2></header><div class="badges">${l.map(([id, n, k, but, d]) => { const ok = v[k] >= but, q = Math.min(100, (v[k] || 0) / but * 100); return `<button class="badge ${ok ? 'ok' : ''}" data-a="badge" data-id="${id}"><span class="med"><b>${but}</b></span><span class="nb">${esc(n)}</span>${ok ? '' : `<span class="jauge" role="img" aria-label="${v[k] || 0} sur ${but}"><i style="width:${q}%"></i></span>`}</button>`; }).join('')}</div></section>`).join('') + `<section class="bloc"><header><h2>Gagner de l’XP</h2></header><dl style="margin-top:0"><dt>+20</dt><dd>par bonne réponse au quiz du jour</dd><dt>+15</dt><dd>par avis publié</dd><dt>+10</dt><dd>quand quelqu’un met ton avis en avant</dd><dt>+5</dt><dd>par « j’aime » reçu et par vote aux duels</dd></dl></section>`;
}

/* ---------- Agenda par mois ---------- */
let moisC = '', jourC = '';
function calendrier() {
  if (!moisC) { moisC = auj().slice(0, 7); jourC = auj(); }
  const [a, mo] = moisC.split('-').map(Number), nb = new Date(a, mo, 0).getDate(), dec = (new Date(a, mo - 1, 1).getDay() + 6) % 7, j = {};
  for (const m of suivis()) if (!m.pause) { if (m.tv) m.eps.forEach(x => { if (x.d.startsWith(moisC)) (j[x.d] ||= []).push([m, x]); }); else if ((m.date || '').startsWith(moisC)) (j[m.date] ||= []).push([m, null]); }
  const cel = [...Array(nb)].map((_, i) => { const d = `${moisC}-${String(i + 1).padStart(2, '0')}`, l = [...new Map((j[d] || []).map(x => [x[0].id, x[0]])).values()]; return `<button class="cj ${l.length ? 'pl' : ''} ${d === auj() ? 'auj' : ''}" data-a="jourc" data-v="${d}" aria-pressed="${d === jourC}" aria-label="${dateFr(d, { day: 'numeric', month: 'long' })}, ${l.length ? pl(l.length, 'sortie') : 'rien'}"><span>${i + 1}</span>${l.length ? `<i>${l[0].poster ? `<img src="${esc(l[0].poster)}" alt="" loading="lazy">` : ''}${l.length > 1 ? `<b>${l.length}</b>` : ''}</i>` : ''}</button>`; }).join('');
  const l = j[jourC] || [];
  return `<div class="moisnav"><button class="rond" data-a="moisc" data-v="-1" aria-label="Mois précédent">${ic('ret')}</button><h2>${dateFr(moisC + '-01', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h2><button class="rond" data-a="moisc" data-v="1" aria-label="Mois suivant" style="transform:scaleX(-1)">${ic('ret')}</button></div>
  <div class="cal" ><small>L</small><small>M</small><small>M</small><small>J</small><small>V</small><small>S</small><small>D</small>${'<span></span>'.repeat(dec)}${cel}</div>
  ${jourC.startsWith(moisC) ? `${titreJ(jourC)}${l.length ? l.map(([m, x]) => ligneDate(m, x)).join('') : '<p class="doux" style="padding:4px 16px">Aucune sortie ce jour-là.</p>'}` : `<p class="doux" style="padding:20px 16px">${Object.keys(j).length ? 'Touche un jour pour voir ses sorties.' : 'Aucune sortie annoncée ce mois-ci.'}</p>`}`;
}

/* ---------- Tri des catégories ---------- */
const TRIS = { pop: 'Les plus populaires', recent: 'Les plus récents', ancien: 'Les plus anciens', az: 'De A à Z' };
const commence = x => { const m = lib.get(x.id); return !!m && Object.keys(m.vu).length > 0; };
function trierCat(l) { const an = x => +x.annee || 0, l1 = propre(l).filter(x => regl.tricat !== 'recent' || !x.d || x.d <= auj()), r = regl.nonvus ? l1.filter(x => !commence(x)) : l1; return regl.tricat === 'pop' ? r : [...r].sort((a, b) => regl.tricat === 'az' ? a.t.localeCompare(b.t, 'fr') : !an(a) - !an(b) || (regl.tricat === 'recent' ? an(b) - an(a) : an(a) - an(b))); }

Object.assign(A, {
  badge: d => { const b = tousBadges.find(x => x[0] === d.id), v = mesures()[b[2]] || 0, ok = v >= b[3], q = regl.badges && regl.badges[b[0]]; feuille(`<div class="fete">${ok ? yuzu('content', 120) : ''}<h2>${esc(b[1])}</h2><p class="doux">${esc(b[4])}</p><p>${ok ? (q > 1 ? 'Gagné le ' + dateFr(jourDe(new Date(q))) : 'Gagné') : `Tu en es à ${v.toLocaleString('fr-FR')} sur ${b[3].toLocaleString('fr-FR')}`}</p></div>${ok ? `<button class="btn plein" data-a="partagebadge" data-id="${b[0]}">${ic('envoi')}Partager</button>` : ''}<button class="btn" data-a="fermer">Fermer</button>`); },
  vueagenda: async d => { await regler('agenda', d.v); rendre(true); }, jourc: d => { jourC = d.v; rendre(true); },
  moisc: d => { const [a, m] = moisC.split('-').map(Number), n = new Date(a, m - 1 + +d.v, 1); moisC = jourDe(n).slice(0, 7); jourC = auj().startsWith(moisC) ? auj() : ''; rendre(true); },
  tricat: () => feuille(`<h2>Trier</h2>${Object.entries(TRIS).map(([k, t]) => `<button class="btn ${regl.tricat === k ? 'plein' : ''}" data-a="tricat2" data-v="${k}" aria-pressed="${regl.tricat === k}">${t}</button>`).join('')}`),
  tricat2: async d => { ferme(); await regler('tricat', d.v); if (catAct) catAct.vus = 60; rendre(); window.scrollTo(0, 0); },
  nonvus: async () => { await regler('nonvus', !regl.nonvus); rendre(true); }
});
