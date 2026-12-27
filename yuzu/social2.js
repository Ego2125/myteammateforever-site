'use strict';
/* Discussions, défis, tournoi, duels proposés, modération */

/* ---------- Réponses à un avis ---------- */
let REP = null, brouRep = { t: '', s: false };
const lireRep = () => { const z = $('#txrep'); if (z) brouRep = { t: z.value, s: $('#sprep').checked }; };
function blocReponse(r) {
  const cache = r.spoil && !r.moi && !regl.spoils && !devoiles.has('r' + r.id);
  return `<div class="rep">${avatar(r.auteur, 'mini')}<div><p><b>${esc(r.auteur.pseudo)}${r.moi ? ' (toi)' : ''}</b> <span class="doux pt">${ilya(r.cree)}</span></p>${cache ? `<button class="spl" data-a="devoile" data-k="r${r.id}">Spoil, toucher pour lire</button>` : `<p class="tx">${texteAvis(r.texte, 'r' + r.id)}</p>`}</div><button class="rond" data-a="menurep" data-id="${r.id}" aria-label="Options de la réponse">${ic('pts')}</button></div>`;
}
async function discussion(id) {
  lireRep(); const n = jeton, a = tousAvis().find(x => x.id === id), e = !a && ECH && ECH.reps.find(x => x.avis === id), f = e && carteSure(e.fiche);
  if (!REP || REP.id !== id) { REP = { id, l: null }; brouRep = { t: '', s: false }; }
  const dess = () => { lireRep(); vue.innerHTML = entete('Discussion') + (a ? blocAvis(a, true) : f ? `<button class="lig" data-a="fiche" data-id="${f.id}"><span class="aff" style="width:46px">${affiche(f).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(f.t)}</b><span class="doux">Ton avis</span></span></button>` : '')
    + `<section class="bloc" style="margin-top:18px"><header><h2>Réponses</h2></header>${REP.ko ? '<p class="vide">Les réponses ne se chargent pas. Cet avis a peut-être été supprimé.</p>' : !REP.l ? '<div class="att">Chargement</div>' : REP.l.length ? REP.l.map(blocReponse).join('') : '<p class="doux" style="padding:0 16px">Pas encore de réponse.</p>'}</section>
    ${REP.ko ? '' : `<div class="frep"><textarea class="champ zone" id="txrep" maxlength="500" placeholder="Ta réponse" aria-label="Ta réponse">${esc(brouRep.t)}</textarea><label class="bascule"><span>Contient un spoil</span><input type="checkbox" id="sprep" ${brouRep.s ? 'checked' : ''}></label><button class="btn plein large" data-a="envoirep">Répondre</button></div>`}`; };
  dess(); if (REP.l) return; try { REP.l = await rpc('reponses', { p_avis: id }); if (a) a.nr = REP.l.length; } catch { REP.ko = true; } if (n === jeton) dess();
}

/* ---------- Nouvelles ---------- */
const nbEchos = () => ECH ? ECH.reps.filter(r => r.id > (regl.echoVu || 0)).length + ECH.defis.filter(d => d.recu && !d.fini).length : 0;
function recevoirEchos(e) {
  ECH = { reps: [], defis: [], props: [], ...e }; const j = jeu(); let g = 0;
  for (const d of ECH.defis) if (!d.recu && d.fini && !j.dg.includes(d.id)) { j.dg.push(d.id); if (d.moi > d.lui) { j.dv++; g++; gagner(30); } else if (d.moi === d.lui) gagner(10); sauveJeu(); }
  if (g) { toast(g > 1 ? `Tu as gagné ${g} défis` : 'Tu as gagné ton défi, +30 XP', null, 'content'); nouveauxBadges(); }
  const p = $('#pastille'); if (p) p.hidden = !nbEchos();
}
const carteEchos = () => { const n = nbEchos(), d = ECH ? ECH.defis.filter(x => x.recu && !x.fini) : []; return n ? `<article class="carteF" style="margin-top:26px"><p class="cf">Nouveau pour toi</p><h3>${d.length ? `${esc(d[0].autre.pseudo)} te défie au quiz` : pl(n, 'nouvelle réponse', 'nouvelles réponses')}</h3><div class="duobtn">${d.length ? `<button class="btn plein" data-a="va" data-h="quiz/d${d[0].id}">Relever le défi</button>` : ''}<button class="btn" data-a="va" data-h="echos">Tout voir</button></div></article>` : ''; };
const nomTheme = t => t === 'jour' ? 'Quiz du jour' : (HUB.quiz.find(q => q.id === t) || { t: 'Quiz' }).t;
async function echos() {
  const n = jeton; if (!regl.compte) { vue.innerHTML = entete('Nouvelles') + '<div class="vide"><p>Crée ton profil pour recevoir des réponses et des défis.</p><button class="btn plein" data-a="nouvprofil">Créer mon profil</button></div>'; return; }
  const vu = regl.echoVu || 0, dess = () => {
    const e = ECH, att = e.defis.filter(d => d.recu && !d.fini), res = e.defis.filter(d => d.fini || !d.recu);
    vue.innerHTML = entete('Nouvelles') + (e.admin ? `<div style="padding:0 16px 14px"><button class="btn large" data-a="va" data-h="moderation">${ic('bouclier')}Modération</button></div>` : '')
      + (att.length ? `<section class="bloc" style="margin-top:0"><header><h2>Défis à relever</h2></header>${att.map(d => `<div class="lig">${avatar(d.autre, 'mini')}<span class="mil"><b>${esc(d.autre.pseudo)}</b><span class="doux">${esc(nomTheme(d.theme))}</span></span><button class="btn plein" data-a="va" data-h="quiz/d${d.id}">Jouer</button></div>`).join('')}</section>` : '')
      + (e.reps.length ? `<section class="bloc"><header><h2>Réponses à tes avis</h2></header>${e.reps.map(r => { const f = carteSure(r.fiche) || { t: '' }, c = (r.spoil || /\|\|/.test(r.texte)) && !regl.spoils; return `<button class="lig" data-a="va" data-h="avis/${r.avis}">${avatar(r.auteur, 'mini')}<span class="mil"><b>${esc(r.auteur.pseudo)}${r.id > vu ? ' <i class="neuf">Nouveau</i>' : ''}</b><span>${c ? 'Réponse avec spoil' : esc(r.texte)}</span><span class="doux pt">${esc(f.t)}, ${ilya(r.cree)}</span></span></button>`; }).join('')}</section>` : '')
      + (res.length ? `<section class="bloc"><header><h2>Mes défis</h2></header>${res.map(d => `<div class="lig">${avatar(d.autre, 'mini')}<span class="mil"><b>${esc(d.autre.pseudo)}</b><span class="doux">${esc(nomTheme(d.theme))}</span></span><span class="scd ${d.fini && d.moi > d.lui ? 'gagne' : ''}">${d.fini ? `${d.moi} à ${d.lui}<small>${d.moi > d.lui ? 'Gagné' : d.moi < d.lui ? 'Perdu' : 'Égalité'}</small>` : '<small>En attente</small>'}</span></div>`).join('')}</section>` : '')
      + (e.props.length ? `<section class="bloc"><header><h2>Mes duels proposés</h2></header>${e.props.map(p => `<div class="lig"><span class="mil"><b>${esc(p.t1)} contre ${esc(p.t2)}</b><span class="doux">${esc(p.q)}</span></span><span class="tag">${{ attente: 'En attente', oui: 'Publié', non: 'Refusé' }[p.etat]}</span></div>`).join('')}</section>` : '')
      + (e.reps.length + e.defis.length + e.props.length ? '' : `<div class="vide">${yuzu('dort')}<p>Rien de neuf. Les réponses à tes avis et les défis de tes amis arriveront ici.</p></div>`);
  };
  if (ECH) dess(); else vue.innerHTML = entete('Nouvelles') + '<div class="att">Chargement</div>';
  try { await chargerHub(); recevoirEchos(await rpc('echos')); } catch { if (n === jeton && !ECH) vue.innerHTML = entete('Nouvelles') + '<p class="vide">Tes nouvelles ne se chargent pas. Vérifie ta connexion.</p>'; return; }
  if (n !== jeton) return; dess(); if (ECH.reps[0] && ECH.reps[0].id > vu) regler('echoVu', ECH.reps[0].id);
}

/* ---------- Défis ---------- */
async function defiRecu(id) { if (!ECH && regl.compte) try { recevoirEchos(await rpc('echos')); } catch {} return ECH && ECH.defis.find(d => d.id === id && d.recu && !d.fini && Array.isArray(d.q)); }
const idsQ = z => z.qs.map(q => [q.th, q.ix]);
async function finDefi(z) { // fin d'un quiz : on envoie le défi préparé, ou le score du défi relevé
  try {
    if (/^d\d+$/.test(z.id)) { const s = await rpc('relever', { p_defi: +z.id.slice(1), p_score: z.ok }), j = jeu(), g = z.ok > s ? 30 : z.ok === s ? 10 : 0; const d = ECH.defis.find(x => x.id === +z.id.slice(1)); Object.assign(d, { fini: true, moi: z.ok, lui: s }); j.dg.push(d.id); if (z.ok > s) j.dv++; z.defi = `${z.ok > s ? 'Défi gagné' : z.ok < s ? 'Défi perdu' : 'Égalité'}, ${z.ok} à ${s} contre ${d.autre.pseudo}`; if (g) { z.xp += g; z.niv = gagner(g) || z.niv; } else sauveJeu(); }
    else if (DEF && DEF.theme === z.id) { await rpc('defier', { p_ami: DEF.id, p_theme: z.id, p_questions: idsQ(z), p_score: z.ok }); z.defi = `Défi envoyé à ${DEF.n}`; DEF = null; }
  } catch (e) { z.defi = /attente/.test(e.message) ? 'Cet ami a déjà 5 défis de ta part à relever' : 'Le défi n’a pas pu être envoyé'; }
}

/* ---------- Tournoi de la semaine ---------- */
const phaseT = () => !TOUR ? 0 : TOUR.jour <= 2 ? 1 : TOUR.jour <= 4 ? 2 : 3;
const leTournoi = () => TOUR && HUB.tournois.length ? HUB.tournois[Math.round((dateDe(TOUR.semaine) - new Date(2026, 0, 5)) / 6048e5) % HUB.tournois.length] : null;
function partiesT() { // les 7 rencontres ; un tour fini donne ses gagnants (à égalité, le premier de la liste passe)
  const t = leTournoi(); if (!t) return []; const ph = phaseT(), g = (p, a, b) => { const v = TOUR.votes[p] || [0, 0]; return v[1] > v[0] ? b : a; }, l = t.l, r = [];
  const mk = (p, a, b, q) => ({ id: 't' + p, p, a, b, q: `${q} : ${t.t}` });
  for (let i = 0; i < 4; i++) r.push(mk(i + 1, l[i * 2], l[i * 2 + 1], 'Quart de finale')); if (ph < 2) return r;
  const w = r.map(x => g(x.p, x.a, x.b)); r.push(mk(5, w[0], w[1], 'Demi-finale'), mk(6, w[2], w[3], 'Demi-finale')); if (ph < 3) return r;
  r.push(mk(7, g(5, w[0], w[1]), g(6, w[2], w[3]), 'Finale')); return r;
}
const enCoursT = () => { const ph = phaseT(); return partiesT().filter(x => ph === 1 ? x.p < 5 : ph === 2 ? x.p === 5 || x.p === 6 : x.p === 7); };
const finT = () => ({ 1: 'Vote jusqu’à mardi soir', 2: 'Vote jusqu’à jeudi soir', 3: 'Vote jusqu’à dimanche soir' }[phaseT()]);
function carteTournoi() { const l = enCoursT(), d = l.find(x => !monVote(x.id)) || l[0]; return d ? carteDuel(d, 'Tournoi de la semaine').replace(/<\/article>$/, `<div class="duobtn"><button class="btn" data-a="va" data-h="tournoi">Voir le tournoi</button></div></article>`) : ''; }
async function tournoi() {
  const n = jeton; if (!TOUR || !HUB.duels.length) { vue.innerHTML = entete('Tournoi') + '<div class="att">Chargement</div>'; await chargerHub(); await chargerFil(!TOUR); if (n !== jeton) return; }
  const t = leTournoi(); if (!t) { vue.innerHTML = entete('Tournoi') + '<div class="vide"><p>Le tournoi ne se charge pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; }
  const l = partiesT(), c = enCoursT(), ph = phaseT(), finis = l.filter(x => !c.some(y => y.id === x.id)), ligne = x => { const v = TOUR.votes[x.p] || [0, 0], b = v[1] > v[0]; return `<div class="mt"><span class="${b ? '' : 'g'}">${esc(x.a.t)}<b>${v[0]}</b></span><span class="${b ? 'g' : ''}">${esc(x.b.t)}<b>${v[1]}</b></span></div>`; };
  vue.innerHTML = entete('Tournoi') + `<div style="padding:0 16px 14px"><h2 style="font-size:28px">${esc(t.t)}</h2><p class="doux">${finT()}. Un nouveau tournoi commence chaque lundi.</p><div class="etT">${['Quarts', 'Demies', 'Finale'].map((x, i) => `<span class="${i + 1 === ph ? 'ici' : i + 1 < ph ? 'fait' : ''}">${x}</span>`).join('')}</div></div>
  <div class="filC">${c.map(d => carteDuel(d, ['', 'Quart de finale', 'Demi-finale', 'Finale'][ph])).join('')}</div>`
    + (ph > 2 ? `<section class="bloc"><header><h2>Demi-finales</h2></header>${finis.filter(x => x.p > 4).map(ligne).join('')}</section>` : '') + (ph > 1 ? `<section class="bloc"><header><h2>Quarts de finale</h2></header>${finis.filter(x => x.p < 5).map(ligne).join('')}</section>` : `<section class="bloc"><header><h2>Le tirage</h2></header><p class="doux" style="padding:0 16px">Le gagnant du premier quart affronte celui du deuxième, puis le troisième affronte le quatrième. À égalité, le premier nommé passe.</p></section>`);
  imagesDuel();
}

/* ---------- Proposer un duel ---------- */
let PROP = { k: 'serie', q: '', a: '', b: '' };
const lireProp = () => { if ($('#pq')) Object.assign(PROP, { q: $('#pq').value, a: $('#pa').value, b: $('#pb').value }); };
function formProp() {
  feuille(`<h2>Proposer un duel</h2><p class="doux">Il sera publié après validation, avec ton pseudo.</p><div class="puces" style="padding:14px 0 12px;margin:0">${[['serie', 'Séries'], ['film', 'Films'], ['anime', 'Animés'], ['animation', 'Dessins animés'], ['personne', 'Personnes']].map(([k, t]) => `<button class="puce" data-a="propk" data-v="${k}" aria-pressed="${PROP.k === k}">${t}</button>`).join('')}</div>
  <input class="champ" id="pq" maxlength="80" placeholder="La question : Quelle série gagne ?" aria-label="La question" value="${esc(PROP.q)}"><input class="champ" id="pa" maxlength="60" style="margin-top:10px" placeholder="Premier nom" aria-label="Premier nom" value="${esc(PROP.a)}"><input class="champ" id="pb" maxlength="60" style="margin-top:10px" placeholder="Deuxième nom" aria-label="Deuxième nom" value="${esc(PROP.b)}"><button class="btn plein" data-a="envoiprop">Envoyer</button>`);
}
async function resoudre(t, k) { // retrouve le titre exact et son année dans le catalogue
  t = t.trim(); if (k === 'personne' || (k === 'film' && !tmdbOk())) return { t, an: 0 };
  const l = propre(await catalogue().cherche(t)).filter(x => k === 'film' ? !x.tv : k === 'anime' ? x.kind === 'anime' : k === 'animation' ? x.kind === 'animation' : x.tv), x = l.find(y => norm(y.t) === norm(t)) || l.find(y => norm(y.t).startsWith(norm(t))) || l[0]; return x ? { t: x.t.slice(0, 60), an: +x.annee || 0 } : null;
}

/* ---------- Modération ---------- */
async function moderation() {
  const n = jeton; vue.innerHTML = entete('Modération') + '<div class="att">Chargement</div>'; let m; try { m = await rpc('moderation'); } catch { if (n === jeton) vue.innerHTML = entete('Modération') + '<p class="vide">Cette page est réservée à la personne qui gère Yuzu.</p>'; return; } if (n !== jeton) return;
  const bt = (q, id, o, k) => `<div class="duobtn"><button class="btn plein" data-a="juger" data-q="${q}" data-id="${id}" data-v="1">${o}</button><button class="btn" data-a="juger" data-q="${q}" data-id="${id}" data-v="">${k}</button></div>`, sig = (l, q) => l.map(x => `<article class="carteF"><p class="cf">${esc(x.pseudo)}${x.masque ? ', masqué automatiquement' : ''}</p><p class="tx">${esc(x.texte)}</p><p class="doux pt">Signalé : ${esc((x.motifs || []).join(', '))}</p>${bt(q, x.id, 'Garder', 'Supprimer')}</article>`).join('');
  vue.innerHTML = entete('Modération') + `<section class="bloc" style="margin-top:0"><header><h2>Duels proposés</h2></header><div class="filC">${m.props.map(p => `<article class="carteF"><p class="cf">Par ${esc(p.par)}</p><h3>${esc(p.q)}</h3><p>${esc(p.t1)} contre ${esc(p.t2)}</p>${bt('prop', p.id, 'Publier', 'Refuser')}</article>`).join('') || '<p class="doux" style="padding:0 16px">Aucune proposition en attente.</p>'}</div></section>
  <section class="bloc"><header><h2>Contenus signalés</h2></header><div class="filC">${sig(m.avis, 'avis') + sig(m.reps, 'rep') || '<p class="doux" style="padding:0 16px">Aucun signalement.</p>'}</div></section>`;
}

Object.assign(A, {
  envoirep: async d => {
    if (!regl.compte) return creation(); lireRep(); const t = brouRep.t.trim(); if (!t) return $('#txrep') && $('#txrep').focus();
    if (!d.sur && !brouRep.s && !t.includes('||') && REVELE.test(t)) return feuille('<h2>Ça révèle peut-être l’histoire</h2><p class="doux">Tu veux masquer ta réponse pour ceux qui n’ont pas vu ?</p><button class="btn plein" data-a="envoirep" data-sur="spoil">La marquer comme spoil</button><button class="btn" data-a="envoirep" data-sur="non">Répondre telle quelle</button>');
    if (d.sur === 'spoil') brouRep.s = true; ferme(); await rpc('commenter', { p_avis: REP.id, p_texte: t, p_spoil: brouRep.s }); if ($('#txrep')) { $('#txrep').value = ''; $('#sprep').checked = false; } brouRep = { t: '', s: false }; REP.l = null; rendre(true); toast('Réponse envoyée');
  },
  menurep: d => { const r = REP && REP.l.find(x => x.id === +d.id); if (!r) return; feuille(`<h2>Réponse de ${esc(r.auteur.pseudo)}</h2>` + (r.moi ? `<button class="btn" data-a="suprep" data-id="${r.id}">Supprimer ma réponse</button>` : [['spoil', 'Spoil non signalé'], ['insulte', 'Insultes ou harcèlement'], ['haine', 'Propos haineux'], ['autre', 'Autre problème']].map(([k, t]) => `<button class="btn" data-a="signalrep" data-id="${r.id}" data-v="${k}">${t}</button>`).join('') + `<button class="btn" data-a="bloquer" data-id="${r.auteur.id}" data-n="${esc(r.auteur.pseudo)}">Bloquer ${esc(r.auteur.pseudo)}</button>`)); },
  suprep: async d => { ferme(); await rpc('retirer_reponse', { p_reponse: +d.id }); REP.l = REP.l.filter(x => x.id !== +d.id); rendre(true); toast('Réponse supprimée'); },
  signalrep: async d => { if (!regl.compte) return creation(); ferme(); await rpc('signaler_reponse', { p_reponse: +d.id, p_motif: d.v }); if (d.v === 'spoil') REP.l.find(x => x.id === +d.id).spoil = true; else REP.l = REP.l.filter(x => x.id !== +d.id); rendre(true); toast('Merci, le signalement est envoyé'); },
  defier: async () => { if (!regl.compte) return creation(); moiAct ||= await rpc('moi'); const l = moiAct.amis; feuille(l.length ? `<h2>Qui veux-tu défier ?</h2><p class="doux">Il ou elle aura les mêmes questions. Ton score reste caché jusqu’à sa réponse.</p>${l.map(p => `<button class="lig" style="padding:8px 0" data-a="envoidefi" data-id="${p.id}" data-n="${esc(p.pseudo)}">${avatar(p, 'mini')}<span class="mil"><b>${esc(p.pseudo)}</b></span></button>`).join('')}` : '<h2>Pas encore d’ami</h2><p class="doux">Ajoute un ami avec son code pour le défier.</p><button class="btn plein" data-a="va" data-h="amis">Ajouter un ami</button>'); },
  envoidefi: async d => { const z = QZ; if (!z || !z.fin) return ferme(); ferme(); DEF = { id: d.id, n: d.n, theme: z.id }; await finDefi(z); DEF = null; rendre(true); },
  defiami: async d => { await chargerHub(); feuille(`<h2>Défier ${esc(d.n)}</h2><p class="doux">Choisis un thème. Tu joues en premier, puis ${esc(d.n)} aura les mêmes questions.</p>${HUB.quiz.map(q => `<button class="btn" data-a="defitheme" data-id="${d.id}" data-n="${esc(d.n)}" data-v="${esc(q.id)}">${esc(q.t)}</button>`).join('')}`); },
  defitheme: d => { DEF = { id: d.id, n: d.n, theme: d.v }; QZ = null; va('quiz/' + d.v); },
  proposer: () => { if (!regl.compte) return creation(); formProp(); }, propk: d => { lireProp(); PROP.k = d.v; formProp(); },
  envoiprop: async () => {
    lireProp(); const p = PROP; if (p.q.trim().length < 5 || !p.a.trim() || !p.b.trim()) return toast('Remplis la question et les deux noms');
    toast('Vérification des titres'); const [a, b] = await Promise.all([resoudre(p.a, p.k), resoudre(p.b, p.k)]); if (!a || !b) return toast(`« ${(a ? p.b : p.a).trim()} » est introuvable. Essaie le titre original.`); if (norm(a.t) === norm(b.t)) return toast('Choisis deux noms différents');
    try { await rpc('proposer', { p_question: p.q, p_t1: a.t, p_a1: a.an, p_t2: b.t, p_a2: b.an, p_genre: p.k }); } catch (e) { if (/attente/.test(e.message)) return toast('Tu as déjà 5 duels en attente'); throw e; } PROP = { k: p.k, q: '', a: '', b: '' }; ferme(); toast(`Duel envoyé : ${a.t} contre ${b.t}`);
  },
  juger: async d => { if (!d.v && d.q !== 'prop' && !d.sur) return feuille(`<h2>Supprimer ce contenu ?</h2><p class="doux">Il sera effacé pour tout le monde, sans retour possible.</p><button class="btn plein" data-a="juger" data-q="${d.q}" data-id="${d.id}" data-v="" data-sur="1">Supprimer</button><button class="btn" data-a="fermer">Annuler</button>`); ferme(); await rpc('juger', { p_quoi: d.q, p_num: +d.id, p_oui: !!d.v }); hubTs = 0; rendre(true); toast(d.v ? (d.q === 'prop' ? 'Duel publié' : 'Contenu gardé') : d.q === 'prop' ? 'Duel refusé' : 'Contenu supprimé'); }
});
