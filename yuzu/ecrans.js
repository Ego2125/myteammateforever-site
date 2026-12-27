'use strict';
const P = {
  oeil: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', liste: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><path d="M14 6h7M14 12h7M14 18h7"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  signet: '<path d="M7 4h10v16l-5-4-5 4z" fill="currentColor"/>',
  coeur: '<path d="M12 20s-7.5-4.7-9.2-9.3C1.6 7.3 3.8 4.5 6.9 4.500c2.1 0 3.9 1.1 5.1 3 1.2-1.9 3-3 5.1-3 3.1 0 5.3 2.8 4.1 6.200C19.5 15.3 12 20 12 20z"/>',
  fusee: '<path d="M12 3c3 2.500 4.500 6 4.500 10l-2 3h-5l-2-3c0-4 1.500-7.500 4.500-10zM9.500 16 8 20.500l4-2 4 2-1.500-4.500"/><circle cx="12" cy="10" r="1.500"/>', coupe: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.500c0 3 1.500 4.500 3.700 4.700M16 6h3.500c0 3-1.500 4.500-3.700 4.700M12 13v4M8.500 20h7M9.500 20c0-2 1-3 2.500-3s2.500 1 2.500 3"/>', cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>', bulle: '<path d="M4 5h16v11h-9l-4.500 4v-4H4z"/>', bouclier: '<path d="M12 3.500 5 6v6c0 4 3 7 7 8.500 4-1.500 7-4.500 7-8.500V6zM9 12l2.200 2.200L15.500 10"/>', maison: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 16.800h.01"/>', duel: '<path d="M7 4v16M7 4 3.500 8M7 4l3.500 4M17 20V4M17 20l-3.500-4M17 20l3.500-4"/>', de: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>', med: '<circle cx="12" cy="9" r="5.5"/><path d="M8.500 13.500 7 21l5-2.500L17 21l-1.500-7.500"/>', menu: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/>', roue: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>', ret: '<path d="M15 5l-7 7 7 7"/>', bas: '<path d="m6 9 6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  amis: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.8 3.2-6 6.5-6s5.9 2.2 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.400M18 14.5c1.9.8 3.100 2.600 3.5 5.5"/>', envoi: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
  range: '<path d="M4 6h11M4 12h7M4 18h7M17 11v8M13 15h8"/>', lire: '<path d="M7 4.5v15l12-7.5z"/>', barres: '<path d="M5 20v-7M12 20V5M19 20v-10"/>',
  pts: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', et: '<path d="m12 3 2.8 5.7 6.2.900-4.5 4.4 1.1 6.200L12 17.300l-5.6 2.9 1.1-6.200L3 9.600l6.2-.900z"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const KIND = { serie: 'Série', film: 'Film', anime: 'Animé', animation: 'Animation' };
const CAT = { encours: 'En cours', avoir: 'À voir', ajour: 'À jour', fini: 'Terminé', pause: 'En pause', fav: 'Favoris' };
const img = (u, a = '') => u ? `<img src="${esc(u)}" alt="${esc(a)}" loading="lazy">` : '';
const affiche = (x, o = '') => `<span class="aff"><span class="nu">${esc(x.t)}</span>${x.poster ? `<img style="position:relative" src="${esc(x.poster)}" alt="" loading="lazy">` : ''}${o}</span>`;
const initiales = n => esc(n.split(/\s+/).filter(Boolean).map(m => m[0]).slice(0, 2).join('').toUpperCase());
const tete = (n, u) => `<span class="tete" data-i="${initiales(n)}">${u ? img(u) : initiales(n)}</span>`;
// Une image qui ne charge pas laisse la place au titre ou aux initiales
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') { const g = e.target; if (navigator.onLine && !g.dataset.re) { g.dataset.re = 1; const u = g.src; setTimeout(() => { if (g.isConnected) g.src = u + (u.includes('?') ? '&' : '?') + 'r=1'; }, 1500); return; } const p = e.target.parentElement; if (p && p.classList.contains('tete')) p.textContent = p.dataset.i || '?'; else e.target.remove(); } }, true);

const vue = $('#vue');
const btnMenu = () => `<button class="rond menu" data-a="volet" aria-label="Menu et catégories">${ic('menu')}</button>`;
const yuzu = (h, l = 116) => `<img class="yz" src="yuzu-${h}.svg" alt="" width="${l}" height="${Math.round(l * 1.096)}">`;
const ouverts = new Set(); let onglet = 'eps', ficheAct = null, voixAct = null, jeton = 0, qAct = '', resAct = null, comAct = [];
const defil = {};
const route = () => (location.hash.slice(1) || 'accueil').split('/');
const va = h => { location.hash = h; };

let nouvelle = '';
/* ---------- Écran « À voir » ---------- */
function carteUne(m) {
  const s = etat(m), im = m.back || m.posterG || m.poster;
  return `<button class="une ${m.back ? '' : 'portrait'}" data-a="fiche" data-id="${m.id}">${img(im)}<div><h2>${esc(m.t)}</h2><p>${abrege(s.p)}${s.p.t ? ' · ' + esc(s.p.t) : ''}</p><p class="doux pt">${s.reste > 1 ? `Encore ${s.reste} épisodes à rattraper` : 'Dernier épisode sorti'}</p>${jaugeP(s.pct)}</div></button>
  <div class="uneact"><button class="btn plein" data-a="vuep" data-id="${m.id}" data-k="${cEp(s.p)}">${ic('ok')}Épisode vu</button><button class="btn" data-a="menuep" data-id="${m.id}" data-k="${cEp(s.p)}" aria-label="Autres options">${ic('pts')}</button></div>`;
}
function ligneSerie(m) {
  const s = etat(m), p = s.p;
  return `<div class="lig"><button class="aff" data-a="fiche" data-id="${m.id}" aria-label="${esc(m.t)}">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</button><button class="mil" data-a="fiche" data-id="${m.id}"><b>${esc(m.t)}</b><span>${abrege(p)}${p.t ? ' · ' + esc(p.t) : ''}</span><span class="doux pt">${s.reste > 1 ? pl(s.reste, 'épisode') + ' à voir' : '1 épisode à voir'}</span>${jaugeP(s.pct)}</button><button class="coche" data-a="vuep" data-id="${m.id}" data-k="${cEp(p)}" aria-label="Marquer ${abrege(p)} comme vu">${ic('ok')}</button></div>`;
}
// Avancement : une barre et son pourcentage, corail en cours, vert une fois terminé
const pasDe = p => p ? `<span class="pas ${p >= 100 ? 'plein' : ''}" role="img" aria-label="${p} % vu"><em>${p} %</em><i style="width:${p}%"></i></span>` : '';
// Repère sur une affiche : signet si le titre attend dans la liste, coche une fois terminé, sinon la barre suffit
const repere = s => s ? (s.pct >= 100 ? `<span class="pt1 fin">${ic('ok')}</span>` : s.pct ? '' : `<span class="pt1 gard">${ic('signet')}</span>`) + pasDe(s.pct) : '';
const jaugeP = (p, t = '') => `<span class="avc ${p >= 100 ? 'plein' : ''}"><span class="jauge"><i style="width:${p}%"></i></span><b>${p} %</b>${t ? `<small>${t}</small>` : ''}</span>`;
const vignette = x => { const m = lib.get(x.id), s = m && m.suivi ? etat(m) : null; return `<button class="vig" data-a="fiche" data-id="${x.id}">${affiche(x, repere(s))}<span>${esc(x.t)}</span></button>`; };
const rang = (t, l) => l.length ? `<section class="bloc"><header><h2>${esc(t)}</h2></header><div class="rang">${l.map(vignette).join('')}</div></section>` : '';

const tris = () => {
  const l = suivis().map(m => ({ m, s: etat(m) })), M = x => x.map(y => y.m);
  return { l, films: M(l.filter(x => !x.m.tv && x.s.cat === 'encours').sort((a, b) => b.m.touche - a.m.touche)), cours: M(l.filter(x => x.m.tv && x.s.cat === 'encours' && x.s.p && sorti(x.s.p)).sort((a, b) => b.m.touche - a.m.touche)), avoir: M(l.filter(x => x.s.cat === 'avoir').sort((a, b) => b.m.ajout - a.m.ajout)), bientot: l.filter(x => x.m.tv && x.s.cat === 'ajour' && x.s.p && x.s.p.d).sort((a, b) => a.s.p.d < b.s.p.d ? -1 : 1).slice(0, 5) };
};
function accueil() {
  const { l, cours, films } = tris(), repr = [...cours.slice(1), ...films].sort((a, b) => b.touche - a.touche), majB = nouvelle ? `<div style="padding:6px 16px 12px"><a class="btn plein large" style="text-decoration:none" href="${SITE}telecharger-yuzu/">Installer la version ${esc(nouvelle)}</a></div>` : '';
  const tetier = `<header class="barre marque">${btnMenu()}<img src="yuzu-nom.svg" alt="Yuzu" width="129" height="48">${regl.compte ? `<button class="rond clo" data-a="va" data-h="echos" aria-label="Nouvelles">${ic('cloche')}<i id="pastille" ${nbEchos() ? '' : 'hidden'}></i></button>` : ''}<button class="rond" data-a="va" data-h="profil" aria-label="Mon profil">${avatar(regl.compte || { avatar: 'yuzu', couleur: 2 }, 'puceA')}</button></header><h1 class="cache">Accueil</h1>` + majB;
  if (!l.length) {
    vue.innerHTML = tetier + `<div class="vide" style="padding-top:10px"><p>Ajoute une série ou un animé que tu regardes en ce moment. L’appli retient où tu en es et te prévient quand un épisode sort.</p><button class="btn plein" data-a="va" data-h="explorer">${ic('loupe')}Chercher un titre</button></div>` + accG() + fil() + `<div id="rangs"><div class="att">Chargement des séries du moment</div></div>`;
    lancerFil(); remplirRangs(); remplirPourToi(); return;
  }
  vue.innerHTML = tetier + (cours.length ? `<div class="courte">` + carteUne(cours[0]) + '</div>' : `<p class="vide" style="padding-top:12px;padding-bottom:0">Tu es à jour sur toutes tes séries en cours.</p>`)
    + `<div class="rangB"><button class="btn" data-a="va" data-h="soir">${ic('de')}Que regarder ?</button><button class="btn" data-a="va" data-h="avoir">${ic('signet')}À voir</button></div>`
    + (repr.length ? `<section class="bloc"><header><h2>${cours.length ? 'À reprendre aussi' : 'À reprendre'}</h2><button class="doux" data-a="va" data-h="avoir">Tout voir</button></header><div class="rang">${repr.slice(0, 12).map(m => vignette(m).replace(/<span>([^<]*)<\/span><\/button>$/, (_, t) => `<span class="t">${t}</span><span class="doux pt p2">${m.tv ? abrege(prochain(m)) : `Reste ${enTemps(resteMn(m))}`}</span></button>`).replace(/<span class="pt1">.*?<\/svg><\/span>/, '')).join('')}</div></section>` : '')
    + accG() + fil();
  lancerFil(); remplirPourToi();
}
function aVoir() {
  const { cours, avoir, bientot, films } = tris(); vue.innerHTML = entete('À voir') + (cours.length ? `<section class="bloc" style="margin-top:6px"><header><h2>À reprendre</h2></header>${cours.map(ligneSerie).join('')}</section>` : '') + rang('Films à finir', films) + rang('Séries à commencer', avoir.filter(m => m.tv)) + rang('Films à voir', avoir.filter(m => !m.tv))
    + (bientot.length ? `<section class="bloc"><header><h2>Prochains épisodes</h2></header>${bientot.map(x => ligneDate(x.m, x.s.p, true)).join('')}</section>` : '') + (cours.length + avoir.length + bientot.length + films.length ? '' : `<div class="vide">${yuzu('dort')}<p>Rien à voir pour l’instant.</p><button class="btn" data-a="va" data-h="explorer">Explorer</button></div>`);
}

/* ---------- Agenda ---------- */
function ligneDate(m, x, avecDate) {
  const vu = x ? m.vu[cEp(x)] : m.vu.film, d = x ? x.d : m.date, ok = d <= auj();
  return `<div class="lig"><button class="mil" style="display:flex;gap:14px;align-items:center" data-a="fiche" data-id="${m.id}"><span class="aff" style="width:46px;flex:none">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span style="flex:1"><b>${esc(m.t)}</b><span>${x ? abrege(x) + (x.t ? ' · ' + esc(x.t) : '') : 'Sortie du film'}</span>${avecDate ? `<span class="doux pt">${quand(d)}</span>` : ''}</span></button>${ok && x ? `<button class="coche ${vu ? 'ok' : ''}" data-a="vuep" data-id="${m.id}" data-k="${cEp(x)}" aria-label="${vu ? 'Marquer comme non vu' : 'Marquer comme vu'}">${ic('ok')}</button>` : ''}</div>`;
}
// « Aujourd'hui, dimanche 27 décembre » ; pour les autres jours, la date une seule fois
const titreJ = d => { const c = dateFr(d, { weekday: 'long', day: 'numeric', month: 'long' }), q = quand(d), pres = /^[A-Z][a-z’'-]+$/.test(q); return `<h2 class="jour">${pres ? q : c.replace(/^./, x => x.toUpperCase())}${pres ? `<small>${c}</small>` : ''}</h2>`; };
function agenda() {
  const j = {}, dep = dansJours(-7), fin = dansJours(120);
  for (const m of suivis()) if (!m.pause) {
    if (m.tv) m.eps.forEach(x => { if (x.d >= dep && x.d <= fin) (j[x.d] ||= []).push([m, x]); });
    else if (m.date >= dep && m.date <= fin) (j[m.date] ||= []).push([m, null]);
  }
  const k = Object.keys(j).sort(), bloc = l => l.map(d => titreJ(d) + j[d].map(([m, x]) => ligneDate(m, x)).join('')).join('');
  const av = k.filter(d => d < auj()).reverse(), ap = k.filter(d => d >= auj());
  vue.innerHTML = `<header class="barre">${btnMenu()}<h1>Agenda</h1>${seg([['liste', 'Liste'], ['mois', 'Mois']], regl.agenda, 'vueagenda')}<button class="rond" data-a="maj" aria-label="Actualiser les dates"><svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/></svg></button></header>`
    + (regl.agenda === 'mois' ? calendrier() : (ap.length ? bloc(ap) : `<p class="vide" style="padding-top:0">${yuzu('dort')}Aucune sortie annoncée pour tes séries et films. Les dates s’ajoutent ici toutes seules dès qu’elles sont connues.</p>`)
    + (av.length ? `<section class="bloc"><header><h2>Sortis ces 7 derniers jours</h2></header>${bloc(av)}</section>` : ''));
}

/* ---------- Explorer ---------- */
const puces = (l, act, a) => `<div class="puces">${l.map(([k, t]) => `<button class="puce" data-a="${a}" data-v="${k}" aria-pressed="${k === act}">${t}</button>`).join('')}</div>`;
const seg = (l, act, a) => `<div class="seg">${l.map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k === act}">${t}</button>`).join('')}</div>`;
const TYPES = [['tout', 'Tout'], ['serie', 'Séries'], ['film', 'Films'], ['anime', 'Animés'], ['animation', 'Animation']];
const sansFilms = () => tmdbOk() ? '' : `<div class="vide"><p>Les films et les fiches en français arrivent avec la clé gratuite TMDB.</p><button class="btn" data-a="va" data-h="reglages">Ajouter la clé</button></div>`;
function explorer() {
  vue.innerHTML = `<header class="barre">${btnMenu()}<h1>Explorer</h1></header><label class="cherche">${ic('loupe')}<input id="q" type="search" placeholder="Série, animé, film, voix française" value="${esc(qAct)}" enterkeyhint="search" autocomplete="off" aria-label="Rechercher un titre ou un comédien de doublage"></label>${puces(TYPES, regl.filtre, 'filtre')}<div id="rangs"></div>`;
  if (qAct) resultats(); else { $('#rangs').innerHTML = '<div class="att">Chargement</div>'; remplirRangs(); }
}
const caseT = x => vignette(x).replace('class="vig"', '').replace(/<span>([^<]*)<\/span><\/button>$/, (_, t) => `<span class="t">${t}</span><span class="doux pt">${KIND[x.kind]}${x.annee ? ' · ' + x.annee : ''}</span></button>`);
const garderType = x => regl.filtre === 'tout' || x.kind === regl.filtre;
async function remplirRangs() {
  const n = jeton; let h;
  try {
    const f = route()[0] === 'explorer' ? garderType : () => true;
    const dern = tmdbOk() && suivis().filter(m => m.touche && m.id[0] !== 'z').sort((a, b) => b.touche - a.touche)[0], sf = dern && await ficheDe(dern.id, 24 * 7).catch(() => null);
    const pour = sf ? rang('Parce que tu as regardé ' + dern.t, propre(sf.similaires || []).filter(x => !lib.has(x.id)).filter(f)) : '';
    const r = pour + (await garde('vitrine6:' + (tmdbOk() ? 't' : 'z') + auj(), 12, () => catalogue().vitrine())).map(([t, l]) => rang(t, propre(l).filter(f))).join('');
    h = r + sansFilms() || `<p class="vide">Rien dans cette catégorie pour l’instant.</p>`;
  } catch { h = `<div class="vide"><p>Impossible de charger le catalogue. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>`; }
  if (n === jeton && !qAct && $('#rangs')) $('#rangs').innerHTML = h;
}
function resultats() {
  const z = $('#rangs'); if (!z) return;
  if (!resAct) { z.innerHTML = '<div class="att">Recherche</div>'; return; }
  if (resAct === 'ko') { z.innerHTML = '<p class="vide">La recherche n’a pas abouti. Vérifie ta connexion puis réessaie.</p>'; return; }
  const l = propre(resAct).filter(garderType), cach = resAct.length - propre(resAct).length;
  z.innerHTML = (l.length ? `<div class="grille">${l.map(caseT).join('')}</div>` : `<p class="vide">Aucun résultat pour « ${esc(qAct)} »${regl.filtre !== 'tout' ? ' dans cette catégorie' : ''}. Essaie aussi le titre original.</p>`) + (cach ? `<p class="vide pt" style="padding-bottom:0">${pl(cach, 'titre pour adultes caché', 'titres pour adultes cachés')}. <button data-a="va" data-h="reglages" style="color:var(--acc);min-height:32px">Changer dans Réglages</button></p>` : '') + (comAct.length ? `<section class="bloc"><header><h2>Voix françaises</h2></header><div class="rang">${comAct.map(x => `<button class="voix" style="width:92px;flex:none" data-a="comedien" data-v="${esc(x.t)}">${tete(x.n, x.img)}<span>${esc(x.n)}</span></button>`).join('')}</div></section>` : '') + sansFilms();
}
let tQ;
document.addEventListener('input', e => {
  if (e.target.id === 'oujr') { $('#oujv').textContent = enTemps(+e.target.value); return; }
  if (e.target.id !== 'q') return;
  qAct = e.target.value.trim(); clearTimeout(tQ);
  if (!qAct) { resAct = null; $('#rangs').innerHTML = '<div class="att">Chargement</div>'; remplirRangs(); return; }
  resAct = null; comAct = []; resultats();
  tQ = setTimeout(async () => { const q = qAct; let r; VF.cherche(q).then(c => { if (q === qAct) { comAct = c; if (resAct) resultats(); } }).catch(() => {}); try { r = await catalogue().cherche(q); } catch { r = 'ko'; } if (q === qAct) { resAct = r; resultats(); } }, 350);
});

/* ---------- Volet et catégories ---------- */
const CATEG = [['serie', 'Séries'], ['film', 'Films'], ['anime', 'Animés'], ['animation', 'Dessins animés']];
const GENRES = [['action', 'Action', ['Action'], 10759, 28], ['aventure', 'Aventure', ['Adventure'], 10759, 12], ['comedie', 'Comédie', ['Comedy'], 35, 35], ['drame', 'Drame', ['Drama'], 18, 18], ['policier', 'Policier', ['Crime'], 80, 80], ['sf', 'Science-fiction', ['Science-Fiction'], 10765, 878], ['fantastique', 'Fantastique', ['Fantasy', 'Supernatural'], 10765, 14], ['horreur', 'Horreur', ['Horror'], 0, 27], ['thriller', 'Thriller', ['Thriller'], 0, 53], ['mystere', 'Mystère', ['Mystery'], 9648, 9648], ['romance', 'Romance', ['Romance'], 0, 10749], ['famille', 'Famille', ['Family', 'Children'], 10751, 10751], ['histoire', 'Guerre et histoire', ['War', 'History'], 10768, 36]].map(([id, n, maze, tv, film]) => ({ id, n, maze, tv, film }));
const genresDe = t => GENRES.filter(g => !tmdbOk() ? true : t === 'serie' ? g.tv : g.film);
let voletOuvert = '';
function volet() {
  const r = route(), ici = h => location.hash.slice(1) === h ? 'aria-current="page"' : '', lien = (h, t, i) => `<button class="vl" data-a="va" data-h="${h}" ${ici(h)}>${i ? ic(i) : ''}${t}</button>`;
  if (!voletOuvert && r[0] === 'cat') voletOuvert = r[1];
  $('#volet').innerHTML = `<div class="vt"><img src="yuzu-nom.svg" alt="Yuzu" width="118" height="44"><button class="rond" data-a="fermer" aria-label="Fermer le menu">${ic('x')}</button></div>
  <div style="padding-top:14px">${lien('soir', 'Que regarder ?', 'de')}${lien('avoir', 'À voir', 'signet')}${lien('gouts', 'Mes goûts', 'et')}</div>
  <h2>Catégories</h2>${CATEG.map(([k, t]) => `<button class="vl vc" data-a="deroule" data-v="${k}" aria-expanded="${voletOuvert === k}">${t}${ic('bas')}</button>${voletOuvert === k ? `<div class="vg">${lien('cat/' + k, 'Tout voir')}${genresDe(k).map(g => lien(`cat/${k}/${g.id}`, g.n)).join('')}</div>` : ''}`).join('')}
  <h2>Communauté</h2>${lien('communaute/jeux', 'Duels et quiz', 'duel')}${lien('communaute/avis', 'Avis', 'bulle')}
  <h2>Moi</h2>${lien('profil', 'Mon profil', 'amis')}${lien('bilan/' + new Date().getFullYear(), 'Mon bilan', 'barres')}${lien('badges', 'Mes badges', 'med')}${lien('reglages', 'Réglages', 'roue')}`;
}
let catAct = null;
async function categorie(type, gid) {
  const n = jeton, c = CATEG.find(x => x[0] === type), g = GENRES.find(x => x.id === gid) || null, k = type + '/' + (g ? g.id : '') + tmdbOk() + (regl.tricat === 'recent');
  if (!c) return va('explorer');
  const tet = `<header class="barre" style="justify-content:flex-start;gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1>${c[1]}</h1></header><div class="puces">${[['', 'Tout'], ...genresDe(type).map(x => [x.id, x.n])].map(([i, t]) => `<button class="puce" data-a="genre" data-h="cat/${type}${i ? '/' + i : ''}" aria-pressed="${i === (g ? g.id : '')}">${t}</button>`).join('')}</div>${type === 'film' && !tmdbOk() ? '' : `<div class="tri"><button data-a="tricat">${TRIS[regl.tricat]}${ic('bas')}</button><button class="puce" data-a="nonvus" aria-pressed="${regl.nonvus}">Pas encore vus</button></div>`}`;
  const dess = pied => { vue.innerHTML = tet + (catAct && catAct.k === k && catAct.l.length ? `<div class="grille">${trierCat(catAct.l).slice(0, catAct.vus).map(caseT).join('')}</div>` : '') + pied; const p = $('.puce[aria-pressed=true]'); if (p) p.parentElement.scrollLeft = p.offsetLeft - 60; };
  if (type === 'film' && !tmdbOk()) return dess(`<div class="vide" style="padding-bottom:0">${yuzu('dort')}</div>` + sansFilms());
  if (!catAct || catAct.k !== k) catAct = { k, l: [], vus: 60, n: 0, fin: false };
  const a = catAct;
  const assez = () => trierCat(a.l).length >= (regl.tricat === 'pop' ? a.vus : a.vus + (regl.tricat === 'recent' ? 0 : 120));
  if (!a.fin && !assez()) {
    dess('<div class="att">Chargement</div>');
    try { for (let i = 0; i < (regl.tricat === 'pop' ? 4 : 9) && !a.fin && !assez(); i++) { const r = await catalogue().categorie(type, g, a.n, regl.tricat); a.n++; a.fin = r.fin; const la = new Set(a.l.map(x => x.id)); a.l.push(...r.l.filter(x => !la.has(x.id))); if (n !== jeton) return; } }
    catch { if (n === jeton) dess('<div class="vide"><p>Le catalogue ne répond pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'); return; }
  }
  if (n !== jeton) return;
  const tl = trierCat(a.l).length;
  dess(tl ? (tl > a.vus || !a.fin ? '<div style="padding:18px 16px 0"><button class="btn large" data-a="pluscat">Voir plus</button></div>' : '') : `<div class="vide">${yuzu('dort')}<p>Rien dans cette catégorie pour l’instant.</p></div>`);
}

/* ---------- Ma liste ---------- */
function liste() {
  const v = regl.vue, L = [...lib.values()], dans = (m, k) => k === 'fav' ? m.fav : m.suivi && (k === 'tout' || etat(m).cat === k), nb = k => k === 'listes' ? regl.listes.length : L.filter(m => dans(m, k)).length;
  const o = [['encours', CAT.encours], ['avoir', CAT.avoir], ['ajour', CAT.ajour], ['fini', CAT.fini], ['fav', CAT.fav], ['listes', 'Mes listes'], ...(nb('pause') || v === 'pause' ? [['pause', CAT.pause]] : []), ['tout', 'Tout']];
  const l = v === 'listes' ? [] : L.filter(m => dans(m, v) && garderType(m)).sort((a, b) => Math.max(b.touche, b.ajout) - Math.max(a.touche, a.ajout));
  vue.innerHTML = `<header class="barre" style="padding-bottom:4px">${btnMenu()}<h1>Ma liste</h1><button class="rond" data-a="va" data-h="bilan/${new Date().getFullYear()}" aria-label="Mon bilan">${ic('barres')}</button></header><div class="onglets defile" role="tablist">${o.map(([k, t]) => `<button role="tab" data-a="cat" data-v="${k}" aria-selected="${k === v}">${t}</button>`).join('')}</div>`
    + (v === 'listes' ? `<div class="grille listes">${rangListes()}</div>` : `<div class="tri"><span class="doux">${pl(l.length, 'titre')}</span><button data-a="typeliste">${regl.filtre === 'tout' ? 'Toutes les catégories' : TYPES.find(x => x[0] === regl.filtre)[1]}${ic('bas')}</button></div>`
      + (l.length ? `<div class="grille">${l.map(m => { const s = etat(m); return `<button data-a="fiche" data-id="${m.id}">${affiche(m, pasDe(s.pct))}<span class="t">${esc(m.t)}</span><span class="doux pt">${m.tv ? (s.reste && s.v ? s.reste + ' à voir' : pl(m.eps.length, 'épisode')) : m.annee}</span></button>`; }).join('')}</div>`
        : `<div class="vide">${yuzu('dort')}<p>${v === 'fav' ? 'Touche le cœur sur une fiche pour la retrouver ici.' : regl.filtre !== 'tout' && L.some(m => dans(m, v)) ? 'Rien dans cette catégorie.' : 'Rien ici pour l’instant.'}</p>${regl.filtre !== 'tout' && L.some(m => dans(m, v)) ? '<button class="btn" data-a="typel2" data-v="tout">Toutes les catégories</button>' : '<button class="btn" data-a="va" data-h="explorer">Explorer</button>'}</div>`));
  const p = $('.defile [aria-selected=true]'); if (p) p.parentElement.scrollLeft = p.offsetLeft - 60;
}

/* ---------- Fiche ---------- */
async function fiche(id) {
  const n = jeton;
  if (!ficheAct || ficheAct.id !== id) {
    ficheAct = voixAct = null; ouverts.clear(); vue.innerHTML = `<div class="hero"></div><div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button></div><div class="att">Ouverture de la fiche</div>`;
    let f; try { f = await ficheDe(id); } catch {
      const m = lib.get(id); if (m) f = { ...m, ot: m.t, genres: [], resume: '', statut: '', cast: [], equipe: [], langue: '', partiel: true };
      else { if (n === jeton) vue.innerHTML = `<div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button></div><div class="vide" style="padding-top:90px"><p>Cette fiche ne s’ouvre pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>`; return; }
    }
    if (n !== jeton) return;
    ficheAct = f; onglet = f.tv ? 'eps' : 'cast';
    const m = lib.get(id); if (m && !f.partiel) await sauve(depuisFiche(f, m));
    if (f.tv) { const p = m && prochain(m); const s = p ? p.s : (f.eps[0] || {}).s; if (s != null) ouverts.add(s); }
    if (n !== jeton) return;
    chargerVoix(f);
  }
  dessinerFiche();
}
async function chargerVoix(f) {
  let v; try { v = await voixDe(f); } catch { v = { lignes: f.cast.map(c => ({ ...c, vf: '' })), resume: '', rate: true }; }
  const mien = await lire('regl', 'vf:' + f.id).catch(() => null) || {};
  v = { ...v, lignes: v.lignes.map(l => mien[norm(l.n + l.r)] ? { ...l, vf: mien[norm(l.n + l.r)], vimg: '', lien: '' } : l) };
  if (ficheAct === f) { voixAct = v; if (onglet !== 'eps') dessinerOnglet(); }
}
// Avancement sur la fiche : épisodes vus et temps restant, ou minute atteinte pour un film
function avance(f, m, s) {
  if (!f.tv) {
    if (m && m.vu.film) return `<div class="avance">${jaugeP(100, 'Film vu en entier')}</div>`;
    if (!f.duree || (f.date && f.date > auj())) return '';
    return m && m.min ? `<button class="avance" data-a="ouj" aria-label="Changer la minute atteinte">${jaugeP(etat(m).pct, `${enTemps(m.min)} sur ${enTemps(f.duree)}, reste ${enTemps(resteMn(m))}`)}</button>` : m && m.suivi ? `<button class="avance lien" data-a="ouj">${ic('lire')}Commencé ? Note où tu t’es arrêté</button>` : '';
  }
  if (!s || !s.v) return ''; const r = resteMn(m);
  return `<div class="avance">${jaugeP(s.pct, `${s.v} sur ${pl(s.sortis, 'épisode vu', 'épisodes vus')}${s.reste && r ? `, reste environ ${enTemps(r < 600 ? r : Math.round(r / 60) * 60)}` : s.pct === 100 && !m.fini ? ', tu es à jour' : ''}`)}</div>`;
}
function dessinerFiche() {
  const f = ficheAct, m = lib.get(f.id), su = m && m.suivi, s = su ? etat(m) : null, dur = f.duree ? (f.duree >= 60 ? `${Math.floor(f.duree / 60)} h ${f.duree % 60 ? String(f.duree % 60).padStart(2, '0') : ''}` : f.duree + ' min').trim() : '';
  const meta = [KIND[f.kind], f.annee, f.statut, f.tv ? '' : dur].filter(Boolean).join(' · ');
  let a1;
  if (!su) a1 = `<button class="btn plein" data-a="suivre">${ic('plus')}${f.tv ? 'Suivre' : 'À voir'}</button>${f.tv ? '' : `<button class="btn" data-a="filmvu">${ic('ok')}Déjà vu</button>`}`;
  else if (!f.tv) a1 = m.vu.film ? `<button class="btn" data-a="filmvu">${ic('ok')}Vu le ${dateFr(jourDe(new Date(m.vu.film)), { day: 'numeric', month: 'short', year: 'numeric' })}</button>` : `<button class="btn plein" data-a="filmvu">${ic('ok')}Marquer comme vu</button>`;
  else if (s.p && sorti(s.p)) a1 = `<button class="btn plein" data-a="vuep" data-id="${f.id}" data-k="${cEp(s.p)}">${ic('ok')}${abrege(s.p)} vu</button>`;
  else a1 = `<button class="btn" data-a="menufiche">${s.p && s.p.d ? `${abrege(s.p)} : ${quand(s.p.d).toLowerCase()}` : s.cat === 'fini' ? 'Série terminée' : 'Tu es à jour'}</button>`;
  vue.innerHTML = `<div class="hero">${f.back ? img(f.back) : f.poster ? `<img class="flou" src="${esc(f.poster)}" alt="">` : ''}</div>
  <div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button>${su ? `<button class="rond" data-a="menufiche" aria-label="Options">${ic('pts')}</button>` : ''}</div>
  <div class="id">${affiche(f)}<div><h1>${esc(f.t)}</h1><p>${esc(meta)}</p></div></div>
  <div class="acts">${a1}<button class="rond ${m && m.fav ? 'on' : ''}" data-a="fav" aria-pressed="${!!(m && m.fav)}" aria-label="Favori">${ic('coeur')}</button><button class="rond" data-a="ranger" aria-label="Ajouter à une liste">${ic('range')}</button></div>
  ${avance(f, m, s)}<div class="onglets" role="tablist">${[f.tv && ['eps', 'Épisodes'], ['cast', 'Casting'], ['avis', 'Avis'], ['infos', 'Infos']].filter(Boolean).map(([k, t]) => `<button role="tab" data-a="onglet" data-v="${k}" aria-selected="${k === onglet}">${t}</button>`).join('')}</div><div id="onglet"></div>`;
  dessinerOnglet();
}
function dessinerOnglet() { const z = $('#onglet'); if (z && ficheAct) z.innerHTML = { eps: ongletEps, cast: ongletCast, avis: ongletAvis, infos: ongletInfos }[onglet](); if (z && ficheAct && onglet === 'infos') chargerProches(ficheAct); if (z && ficheAct && onglet === 'avis') chargerAvis(ficheAct); }
function ongletEps() {
  const f = ficheAct, m = lib.get(f.id), vu = m ? m.vu : {}, p = m && m.suivi ? prochain(m) : null, par = {};
  f.eps.forEach(x => (par[x.s] ||= []).push(x));
  const k = Object.keys(par); if (!k.length) return '<p class="vide">Aucun épisode annoncé pour l’instant.</p>';
  return k.map(s => {
    const l = par[s], so = l.filter(sorti), n = l.filter(x => vu[cEp(x)]).length, o = ouverts.has(+s), plein = so.length && so.every(x => vu[cEp(x)]);
    return `<div class="saison"><button data-a="saison" data-s="${s}" aria-expanded="${o}"><b>Saison ${s}</b>${n ? `<span class="jsa ${plein ? 'plein' : ''}"><i style="width:${Math.round(n / l.length * 100)}%"></i></span>` : ''}<span class="doux">${n}/${l.length}</span>${ic('bas')}</button>${o ? (so.length ? `<div class="outils"><button class="btn" data-a="toutsaison" data-s="${s}" data-on="${plein ? 0 : 1}">${plein ? 'Tout décocher' : 'Tout marquer comme vu'}</button></div>` : '') + l.map(x => {
      const c = cEp(x), v = vu[c], ok = sorti(x);
      return `<div class="ep ${v ? 'vu' : ''} ${p && cEp(p) === c ? 'ici' : ''}"><button data-a="menuep" data-id="${f.id}" data-k="${c}"><span class="no">${x.e}</span><span><b>${esc(x.t || 'Épisode ' + x.e)}</b><span class="doux pt">${quand(x.d)}${x.r ? ` · ${x.r} min` : ''}</span></span></button><button class="coche ${v ? 'ok' : ''}" ${ok || v ? '' : 'disabled'} data-a="vuep" data-id="${f.id}" data-k="${c}" aria-label="${v ? 'Décocher' : 'Marquer'} ${abrege(x)}">${ic('ok')}</button></div>`;
    }).join('') : ''}</div>`;
  }).join('');
}
const estVF = f => /^(fr|french)$/i.test(f.langue);
function ongletCast() {
  const f = ficheAct, eq = f.equipe.length ? `<section class="bloc"><header><h2>Derrière la caméra</h2></header><div class="equipe">${f.equipe.map(p => `<button class="voix" ${p.id ? '' : 'disabled'} data-a="pers" data-id="${p.id}">${tete(p.n, p.img)}<span>${esc(p.n)}<small>${p.job}</small></span></button>`).join('')}</div></section>` : '';
  if (f.partiel) return '<p class="vide">Le casting s’affichera dès que tu seras reconnecté.</p>';
  if (!voixAct) return eq + '<div class="att">Recherche des voix françaises</div>';
  const l = voixAct.lignes; if (!l.length) return eq + '<p class="vide">Le casting de ce titre n’est pas encore renseigné.</p>';
  const vo = (x, i) => `<button class="voix" data-a="${x.id ? 'pers' : 'voixinfo'}" data-id="${x.id || ''}" data-i="${i}">${tete(x.n, x.img)}<span>${esc(x.n)}</span></button>`;
  if (estVF(f)) return eq + `<section class="bloc"><header><h2>Distribution</h2></header><div class="equipe">${l.map((x, i) => vo(x, i).replace('</span></button>', `<small>${esc(x.r)}</small></span></button>`)).join('')}</div></section>`;
  const jp = /^(ja|japanese)$/i.test(f.langue), fin = Math.max(12, l.reduce((a, x, i) => x.vf ? i + 1 : a, 0)), nb = voixAct.tout || l.length - fin < 4 ? l.length : fin; // les petits rôles sans voix connue se déplient à la demande
  return `<div class="langues"><b>VO<small>${jp ? 'Japonais' : 'Version originale'}</small></b><span></span><b>VF<small>Voix françaises</small></b></div>`
    + l.slice(0, nb).map((x, i) => `<div class="duo">${vo(x, i)}<div class="role"><span>${esc(x.r)}</span></div>${x.vf ? `<button class="voix" data-a="voixinfo" data-i="${i}">${tete(x.vf, x.vimg)}<span>${esc(x.vf)}</span></button>` : `<button class="voix non" data-a="ajoutvf" data-i="${i}"><span class="tete">${ic('plus')}</span><span>Non renseigné</span></button>`}</div>`).join('') + (nb < l.length ? `<div style="padding:8px 16px 0"><button class="btn large" data-a="toutcast">Voir les ${l.length - nb} autres rôles</button></div>` : '') + eq
    + `<p class="vide pt">${voixAct.rate ? 'Les voix françaises n’ont pas pu être chargées. Rouvre la fiche avec une bonne connexion.' : 'Voix françaises : Wikipédia. S’il en manque une, touche le + pour l’ajouter. Un nom est faux ? Appuie longtemps dessus.'}</p>`;
}
// Où regarder, bande-annonce, titres proches
const recherche = (u, f) => u + encodeURIComponent(f.t + (f.tv ? '' : ' ' + f.annee));
function blocOu(f) {
  if (f.partiel) return '';
  const jw = `<a class="btn" style="color:#fff;text-decoration:none" href="${esc(recherche('https://www.justwatch.com/fr/recherche?q=', { ...f, annee: '' }))}">Voir sur JustWatch</a>`;
  if (!f.ou) return `<section class="bloc"><header><h2>Où regarder</h2></header><p class="doux" style="padding:0 16px 12px">${f.chaine ? `Diffuseur d’origine : ${esc(f.chaine)}. ` : ''}Avec la clé TMDB, les plateformes françaises s’affichent ici.</p><div style="padding:0 16px">${jw}</div></section>`;
  const g = (t, l, abo) => l.length ? `<h3 class="soust">${t}</h3><div class="plats">${l.map(p => { const a = regl.abos.includes(p.id); return `<${abo ? `button data-a="abo" data-id="${p.id}" data-n="${esc(p.n)}" aria-pressed="${a}"` : 'span'} class="plat ${abo && a ? 'mien' : ''}">${p.img ? img(p.img) : ''}<span>${esc(p.n)}${abo && a ? '<small>Dans tes abonnements</small>' : ''}</span></${abo ? 'button' : 'span'}>`; }).join('')}</div>` : '';
  const o = f.ou, abo = [...o.abo].sort((a, b) => regl.abos.includes(b.id) - regl.abos.includes(a.id)), h = g('Avec un abonnement ou gratuit', abo, 1) + g('À louer ou à acheter', [...new Map([...o.louer, ...o.acheter].map(p => [p.id, p])).values()]);
  return `<section class="bloc"><header><h2>Où regarder en France</h2></header>${h ? h + `<p class="doux pt" style="padding:12px 16px 0">${o.abo.length ? 'Touche une plateforme pour l’ajouter à tes abonnements. ' : ''}Source : JustWatch.</p>` : `<p class="doux" style="padding:0 16px 12px">Aucune plateforme connue en France pour l’instant.</p><div style="padding:0 16px">${jw}</div>`}</section>`;
}
const blocBande = f => f.partiel ? '' : `<div style="padding:18px 16px 0"><a class="btn large" style="color:#fff;text-decoration:none" href="${f.bande ? 'https://www.youtube.com/watch?v=' + f.bande.k : esc(recherche('https://www.youtube.com/results?search_query=', { ...f, t: f.t + ' bande annonce VF' }))}">${ic('lire')}${f.bande ? (f.bande.fr ? 'Bande-annonce en français' : 'Bande-annonce en VO') : 'Chercher la bande-annonce'}</a></div>`;
// Sans TMDB : titres du catalogue déjà chargé qui partagent le plus de genres
async function proches(f) {
  if (f.similaires) return ['Dans le même esprit', propre(f.similaires)];
  await chargerV(); const e = connu({ t: f.t, o: f.ot, an: +f.annee || 0, k: f.kind, tv: f.tv, id: f.id }); if (e && e.th.length) { const v = vec(e), nv = norme(v); return ['Dans le même esprit', VIV.l.filter(x => x !== e && x.th.length).map(x => ({ x, s: cosinus(v, vec(x), nv) })).sort((a, b) => b.s - a.s).slice(0, 12).map(y => ({ ent: y.x }))]; }
  const l = await garde('genres', 24 * 7, async () => (await json('https://api.tvmaze.com/shows?page=0')).filter(s => s.image).map(s => ({ ...Maze.court(s), g: Maze.genres(s) })));
  const r = l.filter(x => x.id !== f.id && (x.kind === f.kind || f.kind === 'anime' && x.kind !== 'serie')).map(x => ({ x, n: x.g.filter(g => f.genres.includes(g)).length })).filter(y => y.n >= Math.min(2, f.genres.length || 9)).sort((a, b) => b.n - a.n || b.x.poids - a.x.poids).slice(0, 15).map(y => y.x);
  return ['Dans le même genre', r];
}
async function chargerProches(f) { if (f.partiel) return; const [t, l] = await proches(f).catch(() => ['', []]); if (ficheAct === f && $('#proches')) { $('#proches').innerHTML = l[0] && l[0].ent ? `<section class="bloc"><header><h2>${esc(t)}</h2></header><div class="rang">${l.map(x => vigG(x.ent)).join('')}</div></section>` : rang(t, l); imagesG($('#proches')); } }

/* ---------- Listes perso et bilan ---------- */
const colle = l => `<span class="colle">${[0, 1, 2].map(i => l.t[i] ? `<span class="aff">${affiche(l.t[i]).replace(/^<span class="aff">|<\/span>$/g, '')}</span>` : '<span class="aff"></span>').join('')}</span>`;
const rangListes = () => `${regl.listes.map(l => `<button class="carteL" data-a="va" data-h="perso/${l.id}">${colle(l)}<b>${esc(l.n)}</b><span class="doux pt">${pl(l.t.length, 'titre')}</span></button>`).join('')}<button class="carteL neuve" data-a="nouvliste">${ic('plus')}<b>Nouvelle liste</b></button>`;
const laListe = id => regl.listes.find(l => l.id === id);
function perso(id) {
  const l = laListe(id); if (!l) return va('liste');
  vue.innerHTML = `<header class="barre" style="gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1 style="flex:1">${esc(l.n)}</h1><button class="rond" data-a="menuliste" data-id="${l.id}" aria-label="Options de la liste">${ic('pts')}</button></header>`
    + (l.t.length ? `<div class="grille">${l.t.map(x => { const m = lib.get(x.id), s = m && m.suivi ? etat(m) : null; return `<button data-a="fiche" data-id="${x.id}">${affiche(x, s ? pasDe(s.pct) : '')}<span class="t">${esc(x.t)}</span><span class="doux pt">${KIND[x.kind]}${x.annee ? ' · ' + x.annee : ''}</span></button>`; }).join('')}</div>` : `<div class="vide"><p>Cette liste est vide. Ouvre une fiche, puis touche ${'« Ajouter à une liste »'}, à droite du cœur.</p><button class="btn" data-a="va" data-h="explorer">Explorer</button></div>`);
}
const heures = mn => mn < 60 ? `${mn} min` : pl(Math.round(mn / 60), 'heure');
const voixTentees = new Set();
async function ecranBilan(an) {
  const n = jeton, b = await bilan(an, regl.bloc); if (n !== jeton) return;
  const annees = new Set([new Date().getFullYear()]); lib.forEach(m => Object.values(m.vu).forEach(t => annees.add(new Date(t).getFullYear())));
  const M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], mx = Math.max(...b.mois), im = b.mois.indexOf(mx), top = b.titres[0], tm = top ? top.mn || 1 : 1;
  const barre = (t, v, max, d) => `<div class="hb"><div><b>${esc(t)}</b><span class="doux">${d}</span></div><div class="jauge"><i style="width:${Math.max(2, v / max * 100)}%"></i></div></div>`;
  vue.innerHTML = `<header class="barre" style="gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1 style="flex:1">Ton année ${an}</h1>${b.titres.length ? `<button class="btn plein" style="min-height:42px" data-a="partagebilan" data-v="${an}">${ic('envoi')}Partager</button>` : ''}</header>`
    + (annees.size > 1 ? puces([...annees].sort((x, y) => y - x).map(y => [y, y]), an, 'annee').replace(`data-v="${an}" aria-pressed="false"`, `data-v="${an}" aria-pressed="true"`) : '')
    + (!b.titres.length ? `<p class="vide">Rien de compté pour ${an}. Coche tes épisodes et tes films au fil de l’eau, le bilan se remplit tout seul.</p>`
      : `<div class="gros"><b>${heures(b.mn)}</b><p>devant l’écran, avec ${pl(b.ep, 'épisode')} et ${pl(b.films, 'film')}</p></div>
      <section class="bloc"><header><h2>Mois par mois</h2></header><div class="mois" role="group" aria-label="Temps devant l’écran par mois">${b.mois.map((v, i) => `<button data-a="mois" data-t="${M[i].replace(/^./, c => c.toUpperCase())} : ${v ? heures(v) : 'rien'}" aria-label="${M[i]} : ${v ? heures(v) : 'rien'}"><span class="val">${i === im && v ? (v < 60 ? v + ' min' : Math.round(v / 60) + ' h') : ''}</span><i style="height:${v ? Math.max(3, v / mx * 100) : 0}%"></i><small>${M[i][0].toUpperCase()}</small></button>`).join('')}</div><p class="doux pt" id="moisd" style="padding:8px 16px 0">Touche un mois pour voir le détail.</p></section>
      <section class="bloc"><header><h2>Ce que tu as le plus regardé</h2></header>${b.titres.slice(0, 5).map(({ m, mn, n }) => `<button class="lig" data-a="fiche" data-id="${m.id}"><span class="aff" style="width:46px">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(m.t)}</b><span class="doux">${m.tv ? pl(n, 'épisode') + ', ' : ''}${heures(mn)}</span><span class="jauge" style="margin-top:7px"><i style="width:${Math.max(2, mn / tm * 100)}%"></i></span></span></button>`).join('')}</section>`
      + (b.voix.length ? `<section class="bloc"><header><h2>Les voix de ton année</h2></header><p class="doux" style="padding:0 16px 14px">Les comédiens de doublage présents dans plusieurs de tes titres.</p><div class="equipe">${b.voix.map(x => `<button class="voix" data-a="${x.lien ? 'comedien' : 'voixan'}" data-v="${esc(x.lien || x.titres.join(', '))}">${tete(x.n, x.img)}<span>${esc(x.n)}<small>${pl(x.titres.length, 'titre')}</small></span></button>`).join('')}</div></section>` : '')
      + (b.genres.length ? `<section class="bloc"><header><h2>Tes genres</h2></header><div style="padding:0 16px">${b.genres.map(([g, v]) => barre(g, v, b.genres[0][1], heures(v))).join('')}</div></section>` : ''))
    + (b.exclus || regl.bloc ? `<div class="vide"><p>${regl.bloc ? 'Les épisodes cochés d’un coup sont comptés.' : `${pl(b.exclus, 'épisode coché', 'épisodes cochés')} d’un coup ${b.exclus > 1 ? 'ne sont pas comptés' : 'n’est pas compté'} : c’est souvent du rattrapage d’avant ${an}.`}</p><button class="btn" data-a="bloc">${regl.bloc ? 'Ne plus les compter' : 'Les compter aussi'}</button></div>` : '');
  // Voix des titres principaux jamais chargées : on les cherche puis on complète l'écran
  const l = b.manque.sort((x, y) => y[1] - x[1]).map(x => x[0]).filter(id => !voixTentees.has(id)).slice(0, 12); if (!l.length) return;
  for (const id of l) { voixTentees.add(id); await ficheDe(id, 24 * 14).then(voixDe).catch(() => {}); if (n !== jeton) return; }
  rendre(true);
}

function ongletInfos() {
  const f = ficheAct, m = lib.get(f.id), fr = f.langueResume === 'en' && voixAct && voixAct.resume, r = fr || f.resume || (voixAct && voixAct.resume) || '';
  const d = [['Titre original', f.ot !== f.t ? f.ot : ''], ['Genres', genresFr(f.genres).join(', ')], [f.tv ? 'Première diffusion' : 'Sortie', f.date ? dateFr(f.date) : ''], ['Diffuseur', f.chaine], ['Durée', f.duree ? f.duree + ' min' + (f.tv ? ' par épisode' : '') : ''], ['Épisodes', f.tv ? f.eps.length : '']].filter(x => x[1]);
  return `<p class="texte">${r ? esc(r.length > 900 ? r.slice(0, 900).replace(/\s\S*$/, '') + '…' : r) : 'Pas encore de résumé pour ce titre.'}</p>${fr ? '<p class="doux pt" style="padding:8px 16px 0">Texte : Wikipédia</p>' : ''}${blocBande(f)}${blocOu(f)}<dl>${d.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl><section class="bloc"><header><h2>Ta note</h2></header><div class="etoiles">${[1, 2, 3, 4, 5].map(i => `<button data-a="note" data-v="${i}" class="${m && m.note >= i ? 'on' : ''}" aria-label="${i} sur 5">${ic('et')}</button>`).join('')}</div></section><div id="proches"></div>`;
}

/* ---------- Personne ---------- */
let persAct = null, catP = 'tout', triP = 'connus', plusP = 60, bioP = false;
const nomCP = (c, sx) => c === 'acteur' && sx === 1 ? 'Actrice' : CP[c], LIEUX = [[/\b(USA|U\.S\.A?\.?|United States( of America)?)$/, 'États-Unis'], [/\b(UK|U\.K\.|United Kingdom)$/, 'Royaume-Uni'], [/\bEngland\b/, 'Angleterre'], [/\bCalifornia\b/, 'Californie'], [/\bGermany$/, 'Allemagne'], [/\bSpain$/, 'Espagne'], [/\bItaly$/, 'Italie'], [/\bJapan$/, 'Japon'], [/\bSouth Korea$/, 'Corée du Sud'], [/\bBelgium$/, 'Belgique'], [/\bSwitzerland$/, 'Suisse'], [/\bAustralia$/, 'Australie'], [/\bIreland$/, 'Irlande'], [/\bNew Zealand$/, 'Nouvelle-Zélande'], [/\bMexico$/, 'Mexique'], [/\bBrazil$/, 'Brésil'], [/\bChina$/, 'Chine']], lieuFr = t => LIEUX.reduce((a, [q, b]) => a.replace(q, b), t);
const CP = { acteur: 'Acteur', voix: 'Voix', real: 'Réalisation', musique: 'Musique', creation: 'Création', scen: 'Scénario', prod: 'Production', appar: 'Apparitions' };
async function personne(id) {
  const n = jeton, r = `<div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button></div>`;
  if (!persAct || persAct.id !== id) {
    vue.innerHTML = r + '<div class="att" style="padding-top:120px">Recherche de tous ses films et séries</div>';
    let p; try { p = await garde('pers7:' + id + (tmdbOk() ? 'k' : ''), 24 * 7, async () => { if (id[0] === 'z' && tmdbOk()) { const f = await garde('pers1:' + id, 24 * 30, () => json(`https://api.tvmaze.com/people/${id.slice(1)}`)).catch(() => null), t = f && await Tmdb.parNom(f.name).catch(() => ''); if (t) return Tmdb.personne(t); } return src(id).personne(id); }); }
    catch { if (n === jeton) vue.innerHTML = r + '<div class="vide" style="padding-top:90px"><p>Cette page ne s’ouvre pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; }
    persAct = { ...p, credits: propre(p.credits), id }; catP = 'tout'; triP = 'connus'; plusP = 60; bioP = false;
  }
  if (n !== jeton) return;
  const p = persAct, age = p.ne ? Math.floor(((p.mort ? dateDe(p.mort) : Date.now()) - dateDe(p.ne)) / 315576e5) : 0, nb = {};
  p.credits.forEach(x => x.c.forEach(c => nb[c.c] = (nb[c.c] || 0) + 1));
  const cats = Object.keys(CP).filter(c => nb[c]).sort((a, b) => (a === 'appar') - (b === 'appar') || (b === p.metier) - (a === p.metier) || nb[b] - nb[a]), top = [...p.credits].filter(x => x.c.some(c => c.c === cats[0])).sort((a, b) => b.poids - a.poids).slice(0, 12);
  vue.innerHTML = r + `<div class="voix" style="padding:70px 16px 0;font-size:16px">${tete(p.n, p.img).replace('class="tete"', 'class="tete" style="width:150px;height:150px;font-size:44px"')}<h1>${esc(p.n)}</h1><p class="doux">${cats.filter(c => c !== 'appar' && nb[c] >= nb[cats[0]] / 12).slice(0, 3).map(c => nomCP(c, p.sexe)).join(', ')}</p><p class="doux pt">${p.ne ? `${p.mort ? '' : p.sexe === 1 ? 'Née le ' : p.sexe === 2 ? 'Né le ' : 'Naissance : '}${dateFr(p.ne)}${p.mort ? ' – ' + dateFr(p.mort) : ''}${age ? ` (${age} ans)` : ''}` : ''}${p.lieu ? '<br>' + esc(lieuFr(p.lieu)) : ''}</p></div>`
    + (p.bio ? `<p class="texte">${esc(bioP || p.bio.length < 280 ? p.bio : p.bio.slice(0, 240).replace(/\s\S*$/, '') + '…')}${p.bio.length >= 280 ? ` <button data-a="biop" style="color:var(--acc);min-height:32px">${bioP ? 'Réduire' : 'Lire la suite'}</button>` : ''}</p>` : '')
    + (top.length > 3 ? `<section class="bloc"><header><h2>Ses titres les plus connus</h2></header><div class="rang">${top.map(x => carteP(x, 'vig')).join('')}</div></section>` : '')
    + (p.credits.length ? `<section class="bloc"><header><h2>Toute sa carrière</h2><button class="doux" data-a="trip" style="min-height:44px">${triP === 'connus' ? 'Les plus connus' : 'Les plus récents'} ⇅</button></header>${puces([['tout', `Tout (${p.credits.length})`], ...cats.map(c => [c, `${CP[c]} (${nb[c]})`])], catP, 'catp')}<div id="carriere"></div></section>` : '<p class="vide">Aucun titre connu pour l’instant.</p>');
  dessinerCarriere();
}
const carteP = (x, cl) => { const m = x.id && lib.get(x.id), s = m && m.suivi ? etat(m) : null, r = x.c.map(c => c.r).filter(Boolean)[0]; return `<button class="${cl}" data-a="${x.id ? 'fiche' : 'titrepers'}" data-id="${x.id || ''}" data-i="${persAct.credits.indexOf(x)}">${affiche(x, repere(s))}<span class="t">${esc(x.t)}</span><span class="doux pt p2">${[x.annee, r ? esc(r) : x.c.filter(c => c.c !== 'appar').map(c => CP[c.c]).slice(0, 2).join(', ')].filter(Boolean).join(' · ')}</span></button>`; };
function dessinerCarriere() {
  const z = $('#carriere'); if (!z) return; const f = x => +(x.date || x.annee || '0').slice(0, 4);
  const l = persAct.credits.filter(x => catP === 'tout' ? x.c.some(c => c.c !== 'appar') || persAct.credits.length < 30 : x.c.some(c => c.c === catP)).sort((a, b) => triP === 'connus' ? b.poids - a.poids : f(b) - f(a) || b.poids - a.poids);
  z.innerHTML = `<div class="grille">${l.slice(0, plusP).map(x => carteP(x, '')).join('')}</div>` + (l.length > plusP ? `<div style="padding:18px 16px 0"><button class="btn large" data-a="plusp">Voir plus (${l.length - plusP})</button></div>` : '');
}

/* ---------- Comédien de doublage ---------- */
let voixPers = null, catV = 'tout', plusV = 60;
const CATV = [['tout', 'Tout'], ['film', 'Films'], ['serie', 'Séries'], ['anim', 'Animation'], ['jeu', 'Jeux vidéo']];
async function comedien(cle) {
  const n = jeton, k = 'w:' + cle, r = `<div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button></div>`;
  if (!voixPers || voixPers.k !== k) {
    vue.innerHTML = r + '<div class="att" style="padding-top:120px">Recherche de ses rôles</div>'; catV = 'tout'; plusV = 60;
    let p; try { p = await garde('com3:' + (tmdbOk() ? 't' : '') + k, 24 * 7, () => VF.comedien(cle)); } catch { if (n === jeton) vue.innerHTML = r + '<div class="vide" style="padding-top:90px"><p>Cette fiche ne s’ouvre pas. Vérifie ta connexion.</p><button class="btn" data-a="recharger">Réessayer</button></div>'; return; }
    voixPers = { ...p, k };
  }
  if (n !== jeton) return;
  const p = voixPers, titres = new Map([...lib.values()].map(m => [norm(m.t), m])), mien = new Map();
  p.roles.forEach(x => { const m = x.cat !== 'jeu' && (titres.get(norm(x.t)) || titres.get(norm(x.t2))); if (m && m.tv === (x.cat === 'film' ? false : x.cat === 'serie' ? true : m.tv) && !mien.has(m.id)) mien.set(m.id, [m, x]); });
  vue.innerHTML = r + `<div class="voix" style="padding:70px 16px 0;font-size:16px">${tete(p.n, p.img).replace('class="tete"', 'class="tete" style="width:150px;height:150px;font-size:44px"')}<h1>${esc(p.n)}</h1><p class="doux">Comédien${/actrice|comédienne/i.test(p.intro.slice(0, 200)) ? 'ne' : ''} de doublage${p.roles.length ? ' · ' + pl(p.roles.length, 'rôle') : ''}</p></div><div style="padding:14px 16px 0"><button class="btn large" data-a="dblfav" aria-pressed="${regl.dbl.some(x => x.t === cle)}">${ic('coeur')}${regl.dbl.some(x => x.t === cle) ? 'Dans mes voix préférées' : 'Ajouter à mes voix préférées'}</button></div>`
    + (p.hab.length ? `<section class="bloc"><header><h2>Prête souvent sa voix à</h2></header><div class="rang">${p.hab.map(x => `<button class="voix" style="width:92px;flex:none" data-a="roleacteur" data-v="${esc(x.n)}">${tete(x.n, x.img)}<span>${esc(x.n)}<small class="doux" style="display:block;font-weight:400;font-size:14px">${x.nb} titres</small></span></button>`).join('')}</div></section>` : '')
    + (mien.size ? `<section class="bloc"><header><h2>Dans ta liste</h2></header>${[...mien.values()].map(([m, x]) => `<button class="lig" data-a="fiche" data-id="${m.id}"><span class="aff" style="width:46px">${affiche(m).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(m.t)}</b><span>${esc(x.r || 'Rôle non précisé')}</span></span></button>`).join('')}</section>` : '')
    + `<section class="bloc"><header><h2>Tous ses rôles</h2></header>${puces(CATV.filter(([c]) => c === 'tout' || p.roles.some(x => x.cat === c)), catV, 'catv')}<div id="roles"></div></section><p class="vide pt">Source : <a href="${esc(p.url)}">Wikipédia</a></p>`;
  dessinerRoles();
}
function dessinerRoles() {
  const l = voixPers.roles.map((x, i) => ({ ...x, i })).filter(x => catV === 'tout' || x.cat === catV || (catV[0] === '@' && norm(x.vo) === catV.slice(1))).sort((a, b) => (b.an.slice(0, 4) || 0) - (a.an.slice(0, 4) || 0));
  $('#roles').innerHTML = (catV[0] === '@' && l[0] ? `<p class="doux" style="padding:0 16px 10px">Rôles où il ou elle double ${esc(l[0].vo)}. <button data-a="catv" data-v="tout" style="color:var(--acc);min-height:40px">Tout revoir</button></p>` : '') + (l.length ? l.slice(0, plusV).map(x => `<button class="lig roleLig" data-a="titrerole" data-i="${x.i}"><span class="an">${x.an.slice(0, 4) || '–'}</span><span class="mil"><b>${esc(x.t)}</b><span>${esc(x.r || (x.vo ? '' : 'Rôle non précisé'))}${x.vo ? `<span class="doux" style="display:inline">${x.r ? ', ' : ''}joué par ${esc(x.vo)}</span>` : ''}</span></span></button>`).join('') : '<p class="vide">Aucun rôle listé pour l’instant.</p>')
    + (l.length > plusV ? `<div style="padding:12px 16px"><button class="btn large" data-a="plusroles">Voir plus (${l.length - plusV})</button></div>` : '');
}

/* ---------- Réglages ---------- */
const ACC = [['yuzu', 'Yuzu', '#ffd34e'], ['corail', 'Corail', '#ff8a65'], ['safran', 'Safran', '#f4b942'], ['menthe', 'Menthe', '#6fe3bd'], ['rideau', 'Rideau', '#ee5a5f']];
const inter = (a, t, d, on) => `<button class="rl" role="switch" aria-checked="${!!on}" data-a="${a}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i class="sw"></i></button>`;
const rligne = (a, t, d) => `<button class="rl" ${a}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span>${chv()}</button>`;
const groupe = (t, c) => `<h2>${t}</h2><div class="gr">${c}</div>`;
function reglages() {
  const ok = Natif && Natif.notifOk(), heure = (id, t, v) => `<label class="rl"><span><b>${t}</b></span><input type="time" id="${id}" value="${esc(v)}"></label>`;
  vue.innerHTML = entete('Réglages') + `<div class="regl">
  ${groupe('Apparence', `<div class="rl"><span><b>Couleur</b></span><div class="pastilles">${ACC.map(([k, t, c]) => `<button data-a="accent" data-v="${k}" aria-pressed="${regl.accent === k}" aria-label="${t}"><i style="background:${c}"></i></button>`).join('')}</div></div>`)}
  ${groupe('Notifications', !Natif ? '<div class="rl"><span><small>Les rappels et l’idée du soir fonctionnent dans l’appli Android.</small></span></div>' : (ok ? '' : rligne('data-a="essainotif"', 'Activer les notifications', 'Elles sont coupées pour cette appli')) + heure('heure', 'Sorties du jour', regl.heure) + `<div class="rl"><span><b>L’idée du soir</b><small>Un titre à regarder, choisi pour toi</small></span></div><div class="rl sans">${seg([['non', 'Jamais'], ['we', 'Ven. et sam.'], ['tous', 'Chaque soir']], regl.idee, 'idees')}</div>` + (regl.idee === 'non' ? '' : heure('heureidee', 'Heure de l’idée', regl.ideeH)) + (ok ? rligne('data-a="essainotif"', 'Tester une notification', '') : ''))}
  ${groupe('Contenu', inter('spoils', 'Cacher les spoilers', 'Tu touches un passage pour le lire', !regl.spoils) + inter('popduel', 'Duel à l’ouverture', 'Une fois par jour', regl.pop) + inter('adultes', 'Titres pour adultes', 'Dans la recherche et les catégories', regl.adultes))}
  ${groupe('Sauvegarde', blocCopie() + rligne('data-a="exporter"', 'Enregistrer une copie', regl.compte ? 'Un fichier à garder pour toi : il ouvre ton profil' : 'Ta liste dans un fichier') + rligne('data-a="importer"', 'Restaurer une copie', ''))}<input type="file" id="fic" accept="application/json,.json" hidden>
  ${regl.cle ? groupe('Catalogue', rligne('data-a="otercle"', 'Retirer ma clé TMDB', 'Elle est active')) : regl.serveur ? '' : `<h2>Films et fiches en français</h2><p>Le catalogue TMDB apporte les films, les titres et résumés en français, les plateformes et les bandes-annonces. La clé est gratuite :</p><ol><li>Crée un compte sur <a href="https://www.themoviedb.org/signup">themoviedb.org</a></li><li>Ouvre <a href="https://www.themoviedb.org/settings/api">Paramètres, puis API</a> et demande une clé développeur</li><li>Colle-la ici</li></ol><input class="champ" id="cle" placeholder="Clé API TMDB" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Clé API TMDB"><button class="btn plein large" data-a="cle">Activer</button>`}
  ${groupe('À propos', rligne('data-a="revoirtuto"', 'Revoir la présentation', '') + `<a class="rl" href="${SITE}yuzu/confidentialite.html"><span><b>Confidentialité et règles des avis</b></span>${chv()}</a>`)}
  <p class="doux pt src"><a href="https://www.themoviedb.org/"><img src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg" alt="TMDB"></a>Séries et épisodes : TVmaze (CC BY-SA). Voix françaises et textes : Wikipédia (CC BY-SA). Films : TMDB. Plateformes : JustWatch. Ce produit utilise l’API TMDB mais n’est ni approuvé ni certifié par TMDB.<br><br>Yuzu ${VERSION}</p></div>`;
}

/* ---------- Feuille, toast ---------- */
function feuille(h) { $('#toast').hidden = $('#volet').hidden = true; $('#feuille').innerHTML = h; $('#feuille').hidden = $('#voile').hidden = false; $('#feuille').scrollTop = 0; }
function ferme() { $('#feuille').classList.remove('popD'); $('#feuille').hidden = $('#voile').hidden = $('#volet').hidden = true; }
let tT, annule;
function toast(t, f, h, b = 'Annuler') { annule = f; const z = $('#toast'); z.innerHTML = `${h ? yuzu(h, 40) : ''}<span>${esc(t)}</span>${f ? '<button data-a="annuler">' + b + '</button>' : ''}`; z.hidden = false; clearTimeout(tT); tT = setTimeout(() => z.hidden = true, f ? 6000 : 3200); }
$('#voile').onclick = ferme;

// Ouvre la fiche d'un titre dont on ne connaît que le nom et l'année
async function ouvrirTitre(x) {
  if (x.cat === 'jeu') return toast('Les jeux vidéo n’ont pas de fiche dans l’appli');
  if (x.cat === 'film' && !tmdbOk()) return toast('Les fiches de films arrivent avec le catalogue TMDB (voir Réglages)');
  toast('Ouverture de la fiche'); const h = location.hash, an = +x.an.slice(0, 4); let l = await catalogue().cherche(x.t); if (!l.length && x.t2) l = await catalogue().cherche(x.t2);
  const bon = l.filter(y => [norm(x.t), norm(x.t2)].includes(norm(y.t)) && (x.cat === 'film' ? !y.tv : x.cat === 'serie' ? y.tv : 1)), f = bon.find(y => an && Math.abs(+y.annee - an) < 2) || (bon.length === 1 ? bon[0] : null); if (location.hash !== h) return;
  if (f) return va('fiche/' + f.id);
  qAct = x.t; resAct = l; comAct = []; regler('filtre', 'tout'); va('explorer');
}

/* ---------- Actions ---------- */
async function assure(id) { // élément de la collection, créé au besoin
  const m = lib.get(id); if (m) return m;
  return depuisFiche(ficheAct && ficheAct.id === id ? ficheAct : await ficheDe(id));
}
const redessine = () => { if (route()[0] === 'fiche' && ficheAct) dessinerFiche(); else rendre(true); };
const copie = m => structuredClone(m);
async function modifie(id, f, msg) {
  const m = await assure(id), av = lib.has(id) ? copie(m) : null, c0 = m.tv && etat(m).cat; f(m);
  await sauve(m); redessine();
  const defaire = async () => { av ? await sauve(av) : await retire(id); redessine(); }, c1 = m.tv && etat(m).cat;
  const nb = await nouveauxBadges(), gagne = nb.map(b => b[1]).join(', ');
  if (c1 === 'fini' && c0 !== 'fini') { feuille(`<div class="fete">${yuzu('content', 150)}<h2>Série terminée</h2><p class="doux">${esc(m.t)}, ${pl(m.eps.length, 'épisode')}</p>${gagne ? `<p class="gagne">${nb.length > 1 ? 'Badges gagnés' : 'Badge gagné'} : ${esc(gagne)}</p>` : ''}</div><button class="btn plein" data-a="ecrire" data-id="${m.id}">Donner mon avis</button><button class="btn" data-a="fermer">Fermer</button><button class="btn nu2" data-a="annuler">Annuler, je ne l’ai pas finie</button>`); annule = defaire; }
  else if (msg) { const fete = c1 === 'ajour' && c0 !== 'ajour'; toast(gagne ? `${nb.length > 1 ? 'Badges gagnés' : 'Badge gagné'} : ${gagne}` : fete ? 'Tu es à jour sur ' + m.t : msg, defaire, (gagne || fete) && 'content'); }
  if (navigator.vibrate) navigator.vibrate(12);
}
function cocher(m, l, on = true) { const t = Date.now(); l.forEach(x => { if (on) m.vu[cEp(x)] ||= t; else delete m.vu[cEp(x)]; }); if (on) { m.suivi = true; m.touche = t; m.pause = false; } }
const demanderNotif = () => { if (Natif && !Natif.notifOk() && !regl.notifDemande) { regler('notifDemande', 1); Natif.demanderNotif(); } };

const A = {
  ranger: () => { const c = ficheAct; feuille(`<h2>Ajouter à une liste</h2><p class="doux">${esc(c.t)}</p>${regl.listes.map(l => { const o = l.t.some(x => x.id === c.id); return `<button class="btn ${o ? 'plein' : ''}" data-a="dansliste" data-id="${l.id}" aria-pressed="${o}">${o ? ic('ok') : ''}${esc(l.n)}</button>`; }).join('')}<input class="champ" id="noml" maxlength="40" style="margin-top:14px" placeholder="Nom d’une nouvelle liste" aria-label="Nom d’une nouvelle liste"><button class="btn" data-a="creerliste" data-avec="1">Créer et ajouter</button>`); },
  dansliste: async d => { const l = laListe(d.id), c = ficheAct, i = l.t.findIndex(x => x.id === c.id); i < 0 ? l.t.unshift(carte(c)) : l.t.splice(i, 1); await sauveListes(); A.ranger(); },
  nouvliste: () => { feuille(`<h2>Nouvelle liste</h2><p class="doux" style="margin-bottom:14px">Par exemple : À voir en couple, Films de Noël, Animés cultes.</p><input class="champ" id="noml" maxlength="40" placeholder="Nom de la liste" aria-label="Nom de la liste"><button class="btn plein" data-a="creerliste">Créer</button>`); $('#noml').focus(); },
  creerliste: async d => { const n = $('#noml').value.trim(); if (!n) return $('#noml').focus(); regl.listes.unshift({ id: Date.now().toString(36), n, t: d.avec ? [carte(ficheAct)] : [] }); await sauveListes(); ferme(); if (!d.avec) rendre(true); toast(d.avec ? `Ajouté à « ${n} »` : 'Liste créée'); },
  menuliste: d => { const l = laListe(d.id); feuille(`<h2>${esc(l.n)}</h2><input class="champ" id="noml" maxlength="40" style="margin-top:10px" value="${esc(l.n)}" aria-label="Nom de la liste"><button class="btn plein" data-a="renomliste" data-id="${l.id}">Renommer</button><button class="btn" data-a="supliste" data-id="${l.id}">Supprimer la liste</button>`); },
  renomliste: async d => { const n = $('#noml').value.trim(); if (!n) return; laListe(d.id).n = n; await sauveListes(); ferme(); rendre(true); },
  supliste: async d => { const i = regl.listes.findIndex(l => l.id === d.id), l = regl.listes[i]; regl.listes.splice(i, 1); await sauveListes(); ferme(); location.replace('#liste'); setTimeout(() => toast('Liste supprimée', async () => { regl.listes.splice(i, 0, l); await sauveListes(); rendre(true); }), 80); },
  toutcast: () => { voixAct.tout = true; const y = scrollY; dessinerOnglet(); scrollTo(0, y); },
  abo: async d => { const i = +d.id, on = !regl.abos.includes(i); await regler('abos', on ? [...regl.abos, i] : regl.abos.filter(x => x !== i)); dessinerOnglet(); toast(on ? `${d.n} ajouté à tes abonnements` : `${d.n} retiré de tes abonnements`); },
  annee: d => location.replace('#bilan/' + d.v), bloc: async () => { await regler('bloc', !regl.bloc); rendre(true); },
  mois: d => { $('#moisd').textContent = d.t; }, voixan: d => toast(d.v),
  va: d => { if (location.hash === '#' + d.h) return ferme(); va(d.h); }, fiche: d => va('fiche/' + d.id), pers: d => va('pers/' + d.id), retour: () => history.length > 1 ? history.back() : va('accueil'),
  volet: () => { voletOuvert = ''; volet(); $('#volet').hidden = $('#voile').hidden = false; $('#volet').scrollTop = 0; $('#toast').hidden = true; },
  deroule: d => { voletOuvert = voletOuvert === d.v ? '-' : d.v; volet(); $(`#volet [data-v=${d.v}]`).focus(); },
  maliste: async d => { await regler('vue', d.v); await regler('filtre', 'tout'); route()[0] === 'liste' ? rendre() : va('liste'); },
  genre: d => location.replace('#' + d.h), pluscat: () => { catAct.vus += 60; rendre(true); },
  recharger: () => { ficheAct = voixPers = persAct = null; rendre(); },
  typeliste: () => feuille(`<h2>Afficher</h2>${TYPES.map(([k, t]) => `<button class="vl" data-a="typel2" data-v="${k}" aria-pressed="${k === regl.filtre}">${k === 'tout' ? 'Toutes les catégories' : t}${k === regl.filtre ? `<small>${ic('ok')}</small>` : ''}</button>`).join('')}`), typel2: d => { regler('filtre', d.v); ferme(); rendre(true); },
  filtre: d => { regler('filtre', d.v); rendre(true); }, cat: d => { regler('vue', d.v); rendre(true); },
  onglet: d => { onglet = d.v; dessinerFiche(); },
  saison: d => { const s = +d.s; ouverts.has(s) ? ouverts.delete(s) : ouverts.add(s); dessinerOnglet(); },
  suivre: async () => { const f = ficheAct; await modifie(f.id, m => { m.suivi = true; m.ajout = Date.now(); }, f.tv ? 'Ajoutée à tes séries' : 'Ajouté aux films à voir'); demanderNotif(); },
  fav: () => modifie(ficheAct.id, m => { m.fav = !m.fav; }),
  note: d => modifie(ficheAct.id, m => { m.note = m.note === +d.v ? 0 : +d.v; }),
  ouj: () => { const f = ficheAct, m = lib.get(f.id), v = m && m.min || Math.round(f.duree / 2); feuille(`<h2>Où t’es-tu arrêté ?</h2><p class="doux">${esc(f.t)}, ${enTemps(f.duree)}</p><output class="oujv" id="oujv">${enTemps(v)}</output><input type="range" id="oujr" min="1" max="${f.duree - 1}" value="${v}" aria-label="Minute atteinte"><button class="btn plein" data-a="ouj2">Enregistrer</button><button class="btn" data-a="oujfin">Je l’ai fini</button>${m && m.min ? '<button class="btn" data-a="ouj0">Remettre à zéro</button>' : ''}`); },
  ouj2: () => { const v = +$('#oujr').value; ferme(); return modifie(ficheAct.id, m => { m.min = v; m.suivi = true; m.touche = Date.now(); }, `Noté : tu reprendras à ${enTemps(v)}`); },
  oujfin: () => { ferme(); return A.filmvu(); }, ouj0: () => { ferme(); return modifie(ficheAct.id, m => { delete m.min; }, 'Film remis au début'); },
  filmvu: () => { const m = lib.get(ficheAct.id), v = m && m.vu.film; return modifie(ficheAct.id, m => { v ? delete m.vu.film : m.vu.film = m.touche = Date.now(); delete m.min; m.suivi = true; }, v ? 'Film remis à voir' : 'Film marqué comme vu'); },
  vuep: async d => {
    const m = await assure(d.id), i = m.eps.findIndex(x => cEp(x) === d.k), x = m.eps[i], on = !m.vu[d.k]; if (!x) return;
    const av = on ? m.eps.slice(0, i).filter(y => !m.vu[cEp(y)] && sorti(y)) : [];
    const p = prochain(m);
    if (av.length && !(p && cEp(p) === d.k)) return feuille(`<h2>${abrege(x)} vu</h2><p class="doux">${av.length > 1 ? `${av.length} épisodes d’avant ne sont pas cochés.` : 'L’épisode d’avant n’est pas coché.'} Tu les as vus aussi ?</p><button class="btn plein" data-a="coche2" data-id="${d.id}" data-k="${d.k}" data-m="1">Oui, tout marquer jusqu’ici</button><button class="btn" data-a="coche2" data-id="${d.id}" data-k="${d.k}" data-m="0">Non, seulement cet épisode</button>`);
    return modifie(d.id, y => cocher(y, [x], on), on ? `${abrege(x)} vu` : `${abrege(x)} remis à voir`);
  },
  coche2: async d => { ferme(); const m = await assure(d.id), i = m.eps.findIndex(x => cEp(x) === d.k), l = d.m === '1' ? m.eps.slice(0, i + 1).filter(sorti) : [m.eps[i]]; return modifie(d.id, y => cocher(y, l), l.length > 1 ? `Vu jusqu’à ${abrege(m.eps[i])}` : `${abrege(m.eps[i])} vu`); },
  menuep: async d => { const m = await assure(d.id), x = m.eps.find(y => cEp(y) === d.k), v = m.vu[d.k]; feuille(`<h2>${esc(x.t || abrege(x))}</h2><p class="doux">${esc(m.t)}, ${abrege(x)} · ${dateFr(x.d)}</p>${v ? `<p class="doux pt">Vu le ${dateFr(jourDe(new Date(v)))}</p>` : ''}${sorti(x) || v ? `<button class="btn plein" data-a="coche1" data-id="${d.id}" data-k="${d.k}">${v ? 'Remettre à voir' : 'Marquer comme vu'}</button>` : ''}<button class="btn" data-a="reprendre" data-id="${d.id}" data-k="${d.k}">Reprendre à cet épisode</button>${sorti(x) ? `<button class="btn" data-a="ecrire" data-id="${d.id}" data-s="${x.s}" data-e="${x.e}">Donner mon avis sur l’épisode</button>` : ''}<p class="doux pt" style="margin-top:12px">« Reprendre » coche tout ce qui précède et remet la suite à voir.</p>`); },
  coche1: async d => { ferme(); const m = await assure(d.id), x = m.eps.find(y => cEp(y) === d.k), on = !m.vu[d.k]; return modifie(d.id, y => cocher(y, [x], on), on ? `${abrege(x)} vu` : `${abrege(x)} remis à voir`); },
  reprendre: async d => { ferme(); const m = await assure(d.id), i = m.eps.findIndex(x => cEp(x) === d.k); await modifie(d.id, y => { cocher(y, y.eps.slice(i), false); cocher(y, y.eps.slice(0, i).filter(sorti)); y.suivi = true; }, `Tu reprends à ${abrege(m.eps[i])}`); },
  toutsaison: d => modifie(ficheAct.id, m => cocher(m, m.eps.filter(x => x.s === +d.s && (d.on === '0' || sorti(x))), d.on === '1'), d.on === '1' ? `Saison ${d.s} vue` : `Saison ${d.s} remise à voir`),
  menufiche: () => { const m = lib.get(ficheAct.id); feuille(`<h2>${esc(m.t)}</h2>${m.tv ? `<button class="btn" data-a="basc" data-c="pause">${m.pause ? 'Reprendre le suivi' : 'Mettre en pause'}</button>` : ''}<button class="btn" data-a="basc" data-c="muet">${m.muet ? 'Réactiver les rappels' : 'Couper les rappels'}</button><button class="btn" data-a="oublier">Retirer de ma liste</button>`); },
  basc: d => { ferme(); return modifie(ficheAct.id, m => { m[d.c] = !m[d.c]; }, d.c === 'pause' ? (lib.get(ficheAct.id).pause ? 'Suivi repris' : 'Mise en pause') : (lib.get(ficheAct.id).muet ? 'Rappels réactivés' : 'Rappels coupés')); },
  oublier: async () => { ferme(); const m = lib.get(ficheAct.id); await retire(m.id); redessine(); toast('Retiré de ta liste', async () => { await sauve(m); redessine(); }); },
  comedien: d => va('voix/' + encodeURIComponent(d.v)),
  catv: d => { catV = d.v; plusV = 60; if (d.v[0] !== '@') document.querySelectorAll('[data-a=catv].puce').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); dessinerRoles(); },
  roleacteur: d => { A.catv({ v: '@' + norm(d.v) }); document.querySelectorAll('[data-a=catv].puce').forEach(b => b.setAttribute('aria-pressed', false)); $('#roles').scrollIntoView({ block: 'center' }); },
  plusroles: () => { plusV += 100; dessinerRoles(); },
  titrerole: d => ouvrirTitre(voixPers.roles[d.i]),
  titrepers: d => { const x = persAct.credits[d.i]; return ouvrirTitre({ t: x.t, t2: x.t2, an: x.annee || '', cat: x.tv ? 'serie' : 'film' }); },
  biop: () => { bioP = !bioP; rendre(true); }, trip: () => { triP = triP === 'connus' ? 'recents' : 'connus'; plusP = 60; rendre(true); }, plusp: () => { plusP += 90; dessinerCarriere(); }, catp: d => { catP = d.v; plusP = 60; rendre(true); },
  voixinfo: d => { const y = voixAct.lignes[d.i]; if (!d.menu && y.vf && y.lien) return va('voix/' + encodeURIComponent(y.lien)); const l = voixAct.lignes[d.i], w = l.lien ? 'https://fr.wikipedia.org/wiki/' + encodeURIComponent(l.lien) : ''; feuille(`<div class="voix" style="font-size:16px">${tete(l.vf || l.n, l.vf ? l.vimg : l.img)}<h2>${esc(l.vf || l.n)}</h2><p class="doux">${l.vf ? `Voix française de ${esc(l.n)}` : ''}${l.r ? ` (${esc(l.r)})` : ''}</p></div>${l.vf && w ? `<a class="btn" style="color:#fff;text-decoration:none" href="${esc(w)}">Voir sa page Wikipédia</a>` : ''}${l.vf ? `<button class="btn" data-a="ajoutvf" data-i="${d.i}">Corriger le nom</button>` : ''}`); },
  ajoutvf: d => { const l = voixAct.lignes[d.i]; feuille(`<h2>Voix française</h2><p class="doux" style="margin-bottom:14px">${esc(l.n)}${l.r ? ` (${esc(l.r)})` : ''}</p><input class="champ" id="nomvf" value="${esc(l.vf)}" placeholder="Prénom et nom" aria-label="Prénom et nom"><button class="btn plein" data-a="okvf" data-i="${d.i}">Enregistrer</button>`); $('#nomvf').focus(); },
  okvf: async d => { const l = voixAct.lignes[d.i], k = 'vf:' + ficheAct.id, o = await lire('regl', k) || {}, v = $('#nomvf').value.trim(); if (v) o[norm(l.n + l.r)] = v; else delete o[norm(l.n + l.r)]; await ecrire('regl', k, o); l.vf = v; l.vimg = l.lien = l.url = ''; ferme(); dessinerOnglet(); toast(v ? 'Voix française enregistrée' : 'Voix française retirée'); },
  accent: d => { regler('accent', d.v); document.documentElement.dataset.acc = d.v; rendre(true); },
  maj: async () => { toast('Actualisation des dates'); const n = await rafraichir(true); if (route()[0] === 'agenda') rendre(true); toast(n ? 'Dates à jour' : 'Actualisation impossible pour le moment'); },
  essainotif: () => { if (Natif.notifOk()) { Natif.testNotif(); } else Natif.demanderNotif(); setTimeout(() => route()[0] === 'reglages' && rendre(true), 1500); },
  cle: async () => {
    const c = $('#cle').value.trim(); if (!c) return toast('Colle d’abord ta clé');
    toast('Vérification de la clé');
    try { await Tmdb.essai(c); } catch (e) { return toast(e.code === 401 ? 'Cette clé est refusée par TMDB. Vérifie la copie.' : 'TMDB ne répond pas. Réessaie dans un instant.'); }
    await regler('cle', c); VIV = PRO = soirX = null; for (const m of lib.values()) if (m.id[0] === 'f' && !m.poster) m.maj = 0; rafraichir(); qAct = ''; resAct = null; ficheAct = null; rendre();
    const r = await migrer((i, n) => toast(`Passage de ta liste en français : ${i}/${n}`)); toast(r.total ? `Clé active. ${r.ok} ${r.ok > 1 ? 'séries passées' : 'série passée'} en français.` : 'Clé active, les films sont là');
  },
  otercle: () => { regler('cle', ''); ficheAct = null; resAct = null; qAct = ''; rendre(); },
  exporter: () => {
    const t = contenuCopie(), n = `yuzu-${auj()}.json`;
    if (Natif) return Natif.sauver(n, t);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = n; a.click();
  },
  importer: () => $('#fic').click(),
  annuler: async () => { $('#toast').hidden = true; ferme(); const f = annule; annule = null; f && await f(); }
};
// Remet une copie en place. « fusion » : garde aussi ce qui est coché sur ce téléphone
async function reprendreCopie(d, fusion) {
  if (!d || d.app !== 'generique' || !Array.isArray(d.titres)) throw 0;
  const l = d.titres.filter(m => m && /^[ztf]\d+$/.test(m.id) && KIND[m.kind] && typeof m.vu === 'object' && m.vu && (!m.tv || Array.isArray(m.eps)));
  l.forEach(m => { if (m.tv) m.eps = m.eps.map(x => ({ s: +x.s, e: +x.e, t: String(x.t || ''), d: /^\d{4}-\d\d-\d\d$/.test(x.d) ? x.d : '', r: +x.r || 0 })); });
  l.forEach(m => { if (m.min !== undefined) { m.min = Math.max(0, Math.round(+m.min) || 0); if (!m.min) delete m.min; } });
  for (const m of l) { const a = fusion && lib.get(m.id); if (a) { const r = a.touche >= m.touche ? a : m; await sauve({ ...r, vu: { ...m.vu, ...a.vu }, suivi: a.suivi || m.suivi, fav: a.fav || m.fav, note: r.note || a.note || m.note }); } else await sauve(m); }
  if (Array.isArray(d.listes)) { d.listes.filter(x => x && /^\w+$/.test(x.id) && Array.isArray(x.t)).forEach(x => { const y = { id: x.id, n: String(x.n).slice(0, 40), t: x.t.filter(c => c && /^[ztf]\d+$/.test(c.id) && KIND[c.kind]).map(carte) }, i = regl.listes.findIndex(z => z.id === y.id); i < 0 ? regl.listes.push(y) : regl.listes[i] = y; }); await sauveListes(); }
  const co = d.compte; if (!regl.compte && co && /^[0-9a-f-]{36}$/.test(co.id) && typeof co.secret === 'string') await regler('compte', { id: co.id, secret: co.secret, pseudo: String(co.pseudo || ''), code: String(co.code || ''), couleur: +co.couleur || 0, montre: !!co.montre, liste: !!co.liste, avatar: AVA.includes(co.avatar) ? co.avatar : '' });
  if (Array.isArray(d.abos)) await regler('abos', [...new Set([...regl.abos, ...d.abos.filter(Number.isInteger)])]);
  await reprendreGouts(d.gouts); fusionJeu(d.jeu); const pf = d.profil; if (pf && typeof pf === 'object') { if (!regl.top.length && Array.isArray(pf.top)) await regler('top', pf.top.filter(x => /^[ztf]\d+$/.test(x)).slice(0, 9)); if (Array.isArray(pf.dbl)) await regler('dbl', [...new Map([...regl.dbl, ...dblSur(pf.dbl)].map(x => [x.t, x])).values()].slice(0, 12)); if (!regl.vovf && ['vf', 'vo', 'deux'].includes(pf.vovf)) await regler('vovf', pf.vovf); } await nouveauxBadges(true); return l.length;
}
const contenuCopie = () => JSON.stringify({ app: 'generique', v: 1, date: new Date().toISOString(), titres: [...lib.values()], listes: regl.listes, gouts: regl.gouts, abos: regl.abos, compte: regl.compte, jeu: regl.jeu, profil: { top: regl.top, dbl: regl.dbl, vovf: regl.vovf } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  Promise.resolve().then(() => A[b.dataset.a]({ ...b.dataset })).catch(() => toast('Ça n’a pas marché. Vérifie ta connexion et réessaie.'));
});
document.addEventListener('contextmenu', e => { const b = e.target.closest('[data-a=voixinfo]'); if (b) { e.preventDefault(); A.voixinfo({ ...b.dataset, menu: 1 }); } });
document.addEventListener('change', async e => {
  if (e.target.id === 'heureidee' && e.target.value) { await regler('ideeH', e.target.value); planifier(); toast('Idée du soir à ' + e.target.value.replace(':', ' h ')); }
  if (e.target.id === 'heure' && e.target.value) { await regler('heure', e.target.value); planifier(); toast('Rappel réglé à ' + e.target.value.replace(':', ' h ')); }
  if (e.target.id === 'fic' && e.target.files[0]) {
    try {
      const n = await reprendreCopie(JSON.parse(await e.target.files[0].text())); toast(pl(n, 'titre restauré', 'titres restaurés')); rendre(true);
    } catch { toast('Ce fichier n’est pas une copie de Yuzu'); }
  }
});

/* ---------- Navigation ---------- */
const NAV = [['accueil', 'Accueil', 'maison'], ['agenda', 'Agenda', 'cal'], ['explorer', 'Explorer', 'loupe'], ['liste', 'Ma liste', 'liste'], ['amis', 'Amis', 'amis']];
let ecranPrec = '', tabAct = 'accueil';
function rendre(garderPos) {
  const [r, id] = route(), cle = location.hash; if (r !== 'quiz' || (QZ && QZ.id !== id)) QZ = null; if (r !== 'quiz') DEF = null; jeton++; ferme(); if (!garderPos) $('#toast').hidden = true;
  if (!garderPos && ecranPrec !== cle) defil[ecranPrec] = window.scrollY;
  const y = garderPos ? window.scrollY : defil[cle] || 0; ecranPrec = cle;
  if (NAV.some(n => n[0] === r)) tabAct = r; else tabAct = { cat: 'explorer', communaute: 'accueil', soir: 'accueil', gouts: 'accueil', choix: 'accueil', avoir: 'accueil', quiz: 'accueil', duels: 'accueil', tournoi: 'accueil', echos: 'accueil', moderation: 'accueil', avis: 'accueil', palmares: 'accueil', profil: 'amis', badges: 'liste', bilan: 'liste' }[r] || tabAct;
  $('#nav').hidden = r === 'choix'; $('#nav').innerHTML = NAV.map(([k, t, i]) => `<button data-a="va" data-h="${k}" ${k === tabAct ? 'aria-current="page"' : ''}>${ic(i)}${t}</button>`).join('');
  const bonId = /^[ztf]\d+$/.test(id || '');
  const p = r === 'amis' ? amis() : r === 'ami' && /^[0-9a-f-]{36}$/.test(id || '') ? ecranAmi(id) : r === 'commun' && /^[0-9a-f-]{36}$/.test(id || '') ? commun(id) : r === 'avis' && /^\d+$/.test(id || '') ? discussion(+id) : r === 'quiz' ? quiz(id) : r === 'choix' ? ecranChoix(id) : r === 'cat' ? categorie(id, route()[2]) : r === 'perso' ? perso(id) : r === 'bilan' && /^20\d\d$/.test(id || '') ? ecranBilan(+id) : r === 'voix' && id ? comedien(decodeURIComponent(id)) : r === 'fiche' && bonId ? fiche(id) : r === 'pers' && bonId ? personne(id) : ({ agenda, explorer, liste, reglages, soir, communaute: () => communaute(id), gouts: ecranGouts, badges, avoir: aVoir, duels, tournoi, echos, moderation, palmares, profil }[r] || accueil)();
  window.scrollTo(0, y); if (p && p.then) p.then(() => ecranPrec === cle && window.scrollTo(0, y));
}
addEventListener('hashchange', () => rendre());
// Bouton retour d'Android : true si l'appli s'en est occupée
window.retour = () => { if ($('#tuto')) { finTuto(); return true; } if (!$('#feuille').hidden || !$('#volet').hidden) { ferme(); return true; } const r = route()[0]; if (r === 'accueil') return false; if (NAV.some(n => n[0] === r)) va('accueil'); else history.back(); return true; };
const rendreDoux = () => { if ($('#feuille').hidden && $('#volet').hidden && !$('#tuto')) rendre(true); };
window.auRetour = async () => { await appliquerCoches(); if (['accueil', 'avoir', 'agenda', 'reglages'].includes(route()[0])) rendreDoux(); popupDuel(); rafraichir(); };

