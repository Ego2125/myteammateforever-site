'use strict';
// Profils, amis et avis. Le compte est un identifiant et un secret créés sur le téléphone : pas d'e-mail, pas de mot de passe.
const COUL = ['#ff8a65', '#f4b942', '#6fe3bd', '#ee5a5f', '#7fb8ff', '#c59bff', '#ff9fc6', '#b7d968'];
async function rpc(f, o = {}, anonyme) {
  const c = regl.compte, r = await fetch(`${SERVEUR.url}/rest/v1/rpc/generique_${f}`, { method: 'POST', headers: { apikey: SERVEUR.cle, 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(anonyme ? {} : { p_id: c ? c.id : null, p_secret: c ? c.secret : null }), ...o }) });
  const t = await r.text(), j = t ? JSON.parse(t) : null; if (!r.ok) throw Error((j && j.message) || 'serveur'); return j;
}
const AVA = ['yuzu', 'joie', 'cinema', 'ninja', 'pirate', 'chat', 'musique', 'enquete', 'robot', 'sorcier', 'espace', 'roi'], AVN = { robot: 2, sorcier: 3, espace: 4, roi: 6 };
const avatar = (p, x = '') => `<span class="tete ava ${x}" style="background:${COUL[p.couleur] || COUL[0]}">${AVA.includes(p.avatar) ? `<img class="avi" src="av/${p.avatar}.svg" alt="">` : initiales(p.pseudo || '?')}</span>`;
const choixAva = a => `<div class="avs" role="group" aria-label="Avatar">${AVA.map(k => { const n = AVN[k] || 1, ok = niveau(jeu().xp) >= n; return `<button data-a="ava" data-v="${k}" aria-pressed="${k === a}" ${ok ? '' : 'disabled'} aria-label="Avatar ${k}"><img src="av/${k}.svg" alt="">${ok ? '' : `<small>Niv. ${n}</small>`}</button>`; }).join('')}</div>`;
const avaChoisi = () => { const b = $('.avs [aria-pressed=true]'); return b ? b.dataset.v : ''; };
const imgSure = u => /^https:\/\/(static\.tvmaze\.com|image\.tmdb\.org)\//.test(u || '') ? u : '';
const carteSure = c => c && /^[ztf]\d{1,9}$/.test(c.id) ? { id: c.id, t: String(c.t || ''), poster: imgSure(c.poster), kind: KIND[c.kind] ? c.kind : 'serie', annee: String(c.annee || '').slice(0, 4), tv: !!c.tv } : null;
const cleAvis = f => /^tt\d{5,10}$/.test(f.imdb || '') ? f.imdb : f.id;
const ilya = d => { const m = (Date.now() - new Date(d)) / 6e4; return m < 2 ? 'à l’instant' : m < 60 ? `il y a ${Math.round(m)} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : m < 43200 ? `il y a ${pl(Math.round(m / 1440), 'jour')}` : 'le ' + dateFr(jourDe(new Date(d))); };

/* ---------- Avis ---------- */
let avisAct = null, triA = 'tous'; const devoiles = new Set();
// Balise spoil : ||passage caché||. Le texte caché n'est écrit à l'écran qu'une fois touché.
const texteAvis = (t, id) => String(t).split(/\|\|([\s\S]+?)\|\|/).map((x, i) => i % 2 ? (regl.spoils || devoiles.has(id + ':' + i) ? `<mark>${esc(x)}</mark>` : `<button class="spl" data-a="devoile" data-k="${id}:${i}">Spoil, toucher pour lire</button>`) : esc(x)).join('').replace(/\n/g, '<br>');
const aSpoil = a => a.spoil || /\|\|[\s\S]+?\|\|/.test(a.texte);
function pasVu(a) { // avis sur un épisode ou une saison que la personne n'a pas encore atteint
  if (a.s == null || a.moi) return false; const m = [...lib.values()].find(m => cleAvis(m) === (a.cle || '') || (a.fiche && m.id === a.fiche.id)); if (!m) return true;
  return a.e != null ? !m.vu[`${a.s}x${a.e}`] : m.eps.some(x => x.s === a.s && sorti(x) && !m.vu[cEp(x)]);
}
const portee = a => a.s == null ? '' : a.e == null ? `Saison ${a.s}` : `S${a.s} É${a.e}`;
const etqAvis = a => a.note || portee(a) || aSpoil(a) ? `<span class="etq">${a.note ? `<span class="et5" role="img" aria-label="${a.note} sur 5">${'★'.repeat(a.note)}<i>${'★'.repeat(5 - a.note)}</i></span>` : ''}${portee(a) ? `<span class="tag">${portee(a)}</span>` : ''}${aSpoil(a) ? '<span class="tag sp">Spoil</span>' : ''}</span>` : '';
function blocAvis(a, avecTitre) {
  const nv = pasVu(a), cache = !a.moi && !regl.spoils && (a.spoil || nv) && !devoiles.has('a' + a.id), f = carteSure(a.fiche);
  return `<article class="avis"><header>${avatar(a.auteur, 'mini')}<div><b>${esc(a.auteur.pseudo)}${a.moi ? ' (toi)' : ''}</b><span class="doux pt">${[a.ami ? 'Ami' : '', ilya(a.cree), a.prive ? 'visible par les amis' : ''].filter(Boolean).join(' · ')}</span></div><button class="rond" data-a="menuavis" data-id="${a.id}" aria-label="Options de l’avis">${ic('pts')}</button></header>
  ${avecTitre && f ? `<button class="lig" style="padding:10px 0 4px" data-a="fiche" data-id="${f.id}"><span class="aff" style="width:40px">${affiche(f).replace(/^<span class="aff">|<\/span>$/g, '')}</span><span class="mil"><b>${esc(f.t)}</b>${etqAvis(a)}</span></button>` : etqAvis(a)}
  ${cache ? `<button class="valise" data-a="devoile" data-k="a${a.id}">${yuzu('cache', 60)}<span><b>${nv && !a.spoil ? `Tu n’as pas encore vu ${a.e == null ? 'la saison ' + a.s : portee(a)}` : 'Cet avis contient des spoils'}</b><span>Toucher pour l’afficher quand même</span></span></button>` : `<p class="tx">${texteAvis(a.texte, a.id)}</p>`}<div class="pied">${a.n != null ? `<button class="aime ${a.jaime ? 'on' : ''}" data-a="aimer" data-id="${a.id}" aria-pressed="${!!a.jaime}" aria-label="J’aime">${ic('coeur')}${a.n || ''}</button>` : ''}${route()[0] === 'avis' ? '' : `<button class="aime" data-a="va" data-h="avis/${a.id}">${ic('bulle')}${a.nr ? pl(a.nr, 'réponse') : 'Répondre'}</button>`}${a.b == null || a.prive ? '' : a.moi ? (a.b ? `<span class="aime on">${ic('fusee')}${a.b}</span>` : '') : `<button class="aime ${a.booste ? 'on' : ''}" data-a="booster" data-id="${a.id}" aria-label="Mettre en avant">${ic('fusee')}${a.b || 'Booster'}</button>`}</div></article>`;
}
function ongletAvis() {
  const f = ficheAct, moi = avisAct && avisAct.find(a => a.moi && a.s == null);
  const tete2 = `<div style="padding:18px 16px 6px"><button class="btn plein large" data-a="ecrire" data-id="${f.id}">${moi ? 'Modifier mon avis' : 'Donner mon avis'}</button></div>`;
  if (!avisAct || avisAct.cle !== cleAvis(f)) return tete2 + '<div class="att">Chargement des avis</div>';
  if (avisAct.ko) return tete2 + '<p class="vide">Les avis ne se chargent pas. Vérifie ta connexion.</p>';
  const l = [...avisAct].filter(a => triA === 'tous' || (triA === 'sans') !== aSpoil(a)).sort((a, b) => b.moi - a.moi || b.ami - a.ami || b.id - a.id), n = avisAct.filter(a => a.note), moy = n.length ? (n.reduce((s, a) => s + a.note, 0) / n.length).toFixed(1).replace('.', ',') : '';
  return tete2 + (avisAct.length ? `<p class="doux" style="padding:8px 16px 14px">${pl(avisAct.length, 'avis', 'avis')}${moy ? `, ${moy} sur 5 en moyenne` : ''}</p>` + puces([['tous', 'Tous'], ['sans', 'Sans spoil'], ['avec', 'Avec spoil']], triA, 'tria') + (l.length ? l.map(a => blocAvis(a)).join('') : '<p class="vide">Aucun avis de ce type.</p>') : '<p class="vide">Personne n’a encore donné son avis. Lance-toi, tu peux cacher les passages qui révèlent l’histoire.</p>');
}
async function chargerAvis(f, force) {
  const c = cleAvis(f); if (!force && avisAct && avisAct.cle === c && !avisAct.ko) return;
  let l; try { l = (await rpc('avis', { p_cle: c, p_avant: null })).map(a => ({ ...a, cle: c })); } catch { l = []; l.ko = true; } l.cle = c; avisAct = l;
  if (ficheAct === f && onglet === 'avis' && $('#onglet')) $('#onglet').innerHTML = ongletAvis();
}
const redessineAvis = () => { if (route()[0] === 'fiche' && onglet === 'avis') $('#onglet').innerHTML = ongletAvis(); else rendre(true); };
const tousAvis = () => [...(HAV || []), ...UNE, ...(avisAct || []), ...(amiAct && amiAct.avis || []), ...(filAct || [])];
const REVELE = /\b(meur[ts]|meurent|mort de|se fait tuer|tu[eé]e?s? par|à la fin|coup de théâtre|twist|coupable|l[’']assassin|le tueur est|trahi[ts]?|trahison|ressuscite|se révèle être|en fait c[’']est)\b/i;
let brouillon = null;
function formulaire(b) {
  brouillon = b; const p = portee(b);
  feuille(`<h2>${b.t ? esc(b.t) : 'Mon avis'}</h2><p class="doux">${p ? 'Avis sur ' + (b.e == null ? 'la saison ' + b.s : p) : 'Avis sur l’ensemble'}</p>
  <div class="etoiles" style="padding:6px 0;margin-left:-8px">${[1, 2, 3, 4, 5].map(i => `<button data-a="noteavis" data-v="${i}" class="${b.note >= i ? 'on' : ''}" aria-label="${i} sur 5">${ic('et')}</button>`).join('')}</div>
  <textarea class="champ zone" id="txavis" maxlength="1500" placeholder="Ce que tu en as pensé" aria-label="Ton avis">${esc(b.texte)}</textarea>
  <button class="btn" data-a="balise">${ic('oeil')}Cacher le passage sélectionné</button>
  <p class="doux pt" style="margin-top:8px">Sélectionne une phrase puis touche ce bouton : elle sera masquée, et chacun choisira de la lire ou non.</p>
  <label class="bascule"><span>Tout l’avis contient des spoils</span><input type="checkbox" id="spavis" ${b.spoil ? 'checked' : ''}></label>
  <label class="bascule"><span>Seulement pour mes amis</span><input type="checkbox" id="pravis" ${b.prive ? 'checked' : ''}></label>
  <button class="btn plein" data-a="publier">Publier</button>`);
}
const lireForm = () => { if ($('#txavis')) Object.assign(brouillon, { texte: $('#txavis').value, spoil: $('#spavis').checked, prive: $('#pravis').checked }); };

/* ---------- Amis ---------- */
let moiAct = null, filAct = null, amiAct = null, tPart = 0;
function creation(suite) {
  feuille(`<h2>Crée ton profil</h2><p class="doux">Un pseudo suffit, sans e-mail ni mot de passe. Il s’affiche à côté de tes avis.</p><input class="champ" id="psd" maxlength="20" style="margin-top:14px" placeholder="Pseudo" aria-label="Pseudo" autocomplete="off">${choixAva('yuzu')}
  <div class="coul">${COUL.map((c, i) => `<button data-a="coul" data-v="${i}" aria-pressed="${i === 0}" aria-label="Couleur ${i + 1}" style="background:${c}"></button>`).join('')}</div>
  <label class="bascule"><span>Montrer à mes amis ce que je regarde et mes favoris</span><input type="checkbox" id="montre" checked></label>
  <label class="bascule"><span>Partager ma liste complète pour la comparer avec mes amis</span><input type="checkbox" id="liste"></label>
  <label class="bascule"><span>Partager mes goûts pour choisir à deux</span><input type="checkbox" id="duo"></label>
  <button class="btn plein" data-a="creerprofil" data-suite="${suite || ''}">Créer mon profil</button><p class="doux pt" style="margin-top:12px">En créant un profil, tu acceptes les <a href="${SITE}yuzu/confidentialite.html">règles et la politique de confidentialité</a>.</p>`);
}
function partage() { // ce que les amis voient
  const co = regl.compte; if (!co || (!co.montre && !co.liste && !co.duo)) return null; const st = stats(), tout = { ...(co.liste ? { tout: listeCompacte() } : {}), ...(co.duo && VIV ? { gouts: goutsPartage() } : {}) }; if (!co.montre) return tout;
  return { ...tout, cours: suivis().filter(m => !m.ad).filter(m => m.tv && !m.pause).map(m => ({ m, s: etat(m) })).filter(x => x.s.v && (x.s.cat === 'encours' || x.s.cat === 'ajour')).sort((a, b) => b.m.touche - a.m.touche).slice(0, 9).map(({ m, s }) => ({ ...carte(m), pct: s.pct, ou: s.p && s.cat === 'encours' ? abrege(s.p) : 'à jour' })),
    fav: [...lib.values()].filter(m => m.fav && !m.ad).slice(0, 18).map(carte), ep: st.ep, fi: st.fi, h: st.h, xp: jeu().xp, carte: maCarte() };
}
let dernPart = '';
function prevoirPartage() { if (!regl.compte) return; clearTimeout(tPart); tPart = setTimeout(envoyerPartage, 15000); }
async function envoyerPartage(force) { const c = regl.compte; if (c.duo) { await chargerV().catch(() => {}); if (!VIV) { if (force) throw Error('catalogue'); return; } await chargerHub().catch(() => {}); } const p = partage(), t = JSON.stringify([p, c.pseudo, c.couleur]); if (!force && t === dernPart) return; await rpc('maj', { p_pseudo: c.pseudo, p_couleur: c.couleur, p_partage: p }).then(() => dernPart = t, e => { if (force) throw e; }); }
const ligneAmi = (p, d) => `<div class="lig"><button class="mil" style="display:flex;gap:14px;align-items:center" ${d ? 'disabled' : `data-a="va" data-h="ami/${p.id}"`}>${avatar(p, 'moy')}<span style="flex:1"><b>${esc(p.pseudo)}</b><span class="doux pt">${d ? '' : (+p.xp ? `Niveau ${niveau(+p.xp)}` + (p.cours ? ', r' : '') : p.cours ? 'R' : '') + (p.cours ? `egarde ${esc(p.cours.t)}` : +p.xp ? '' : 'Voir son profil')}</span></span></button>${d || ''}</div>`;
async function amis() {
  const n = jeton, h = `<header class="barre">${btnMenu()}<h1>Amis</h1>${regl.compte ? `<button class="rond" data-a="va" data-h="profil" aria-label="Mon profil">${avatar(regl.compte, 'puceA')}</button>` : ''}</header>`;
  if (!regl.compte) { vue.innerHTML = h + `<div class="vide" style="padding-top:0"><p>Ajoute tes amis pour voir ce qu’ils regardent, leurs favoris et leurs avis. Les spoils restent cachés tant que tu ne les touches pas.</p><button class="btn plein" data-a="nouvprofil">Créer mon profil</button></div>`; return; }
  const dess = () => {
    const m = moiAct, c = regl.compte;
    const aj = `<section class="bloc"><header><h2>Ajouter un ami</h2></header><div class="macarte"><div><span class="doux pt">Ton code ami</span><strong>${esc(c.code.replace(/(.{4})/, '$1 '))}</strong></div><button class="btn" data-a="inviter">${ic('envoi')}Envoyer</button></div>
    <form class="ajout" id="fami"><input class="champ" id="code" placeholder="Code d’un ami" maxlength="12" autocapitalize="characters" autocomplete="off" aria-label="Code d’un ami"><button class="btn">Ajouter</button></form></section>`;
    vue.innerHTML = h + (!m ? '<div class="att">Chargement</div>' : (m.recues.length ? `<section class="bloc"><header><h2>Demandes reçues</h2></header>${m.recues.map(p => ligneAmi(p, `<button class="btn plein" data-a="repondre" data-id="${p.id}" data-v="1">Accepter</button><button class="rond" data-a="repondre" data-id="${p.id}" data-v="" aria-label="Refuser">${ic('x')}</button>`)).join('')}</section>` : '')
        + (m.amis.length ? '' : aj) + `<section class="bloc"><header><h2>Mes amis</h2></header>${m.amis.length ? m.amis.map(p => ligneAmi(p)).join('') : '<p class="doux" style="padding:0 16px">Envoie ton code à un ami, ou entre le sien juste au-dessus.</p>'}${m.envoyees.map(p => ligneAmi(p, `<button class="btn" data-a="repondre" data-id="${p.id}" data-v="">Annuler la demande</button>`)).join('')}</section>` + (m.amis.length ? aj : '')
        + (m.amis.some(p => +p.xp) ? `<section class="bloc"><header><h2>Classement quiz</h2></header>${[...m.amis.map(p => ({ ...p, x: +p.xp || 0 })), { ...c, x: jeu().xp, toi: true }].sort((a, b) => b.x - a.x).map((p, i) => `<div class="lig"><span class="rg">${i + 1}</span>${avatar(p, 'mini')}<span class="mil"><b>${esc(p.pseudo)}${p.toi ? ' (toi)' : ''}</b><span class="doux pt">Niveau ${niveau(p.x)}, ${p.x.toLocaleString('fr-FR')} XP</span></span></div>`).join('')}</section>` : '')
        + (filAct && filAct.length ? `<section class="bloc"><header><h2>Leurs derniers avis</h2></header>${filAct.map(a => blocAvis(a, true)).join('')}</section>` : ''));
  };
  dess();
  try { const [m, f] = await Promise.all([rpc('moi'), rpc('fil')]); moiAct = m; filAct = f; if (n === jeton && !(document.activeElement && document.activeElement.id === 'code')) dess(); }
  catch (e) { if (n === jeton && !moiAct) $('.att').outerHTML = `<p class="vide">${/compte inconnu/.test(e.message) ? 'Ce profil n’existe plus sur le serveur.' : 'Tes amis ne se chargent pas. Vérifie ta connexion.'}</p>`; }
}
async function ecranAmi(id) {
  const n = jeton, r = `<div class="haut"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><button class="rond" data-a="menuami" data-id="${id}" aria-label="Options">${ic('pts')}</button></div>`;
  if (!amiAct || amiAct.id !== id) { vue.innerHTML = r + '<div class="att" style="padding-top:120px">Chargement</div>'; try { amiAct = await rpc('ami_profil', { p_ami: id }); } catch { if (n === jeton) vue.innerHTML = r + '<p class="vide" style="padding-top:90px">Ce profil n’est pas accessible.</p>'; return; } }
  if (n !== jeton) return; const p = amiAct, x = p.partage || {}, L = l => (Array.isArray(l) ? l : []).map(c => ({ ...carteSure(c), ou: String(c.ou || ''), pct: +c.pct || 0 })).filter(c => c.id);
  const ca = x.carte && typeof x.carte === 'object' ? x.carte : null;
  vue.innerHTML = r + `<div style="padding-top:64px">${carteProfil({ ...p, xp: +x.xp || 0, vf: ca && ca.vf, nb: ca && +ca.nb, ligne: x.ep != null ? `${pl(+x.ep || 0, 'épisode vu', 'épisodes vus')}, ${pl(+x.fi || 0, 'film vu', 'films vus')}` : 'Ne partage pas ce qu’il ou elle regarde' })}</div><div style="padding:18px 16px 0"><button class="btn plein large" data-a="va" data-h="commun/${p.id}">${ic('amis')}Comparer nos listes</button><button class="btn large" style="margin-top:10px" data-a="duoami" data-id="${p.id}">${ic('de')}Que regarder à deux ?</button><button class="btn large" style="margin-top:10px" data-a="defiami" data-id="${p.id}" data-n="${esc(p.pseudo)}">${ic('duel')}Défier au quiz</button></div>`
    + (L(x.cours).length ? `<section class="bloc"><header><h2>Regarde en ce moment</h2></header><div class="rang">${L(x.cours).map(c => `<button class="vig" data-a="fiche" data-id="${c.id}">${affiche(c, pasDe(Math.max(0, Math.min(100, Math.round(c.pct)))))}<span class="t">${esc(c.t)}</span><span class="doux pt p2">${esc(c.ou)}</span></button>`).join('')}</div></section>` : '') + (ca ? sectionsCarte(ca, L) : '') + (ca && L(ca.top).length ? '' : rang('Ses favoris', L(x.fav)))
    + `<section class="bloc"><header><h2>Ses avis</h2></header>${p.avis.length ? p.avis.map(a => blocAvis(a, true)).join('') : '<p class="doux" style="padding:0 16px">Aucun avis pour l’instant.</p>'}</section>`;
}
// Comparaison : chaque ami qui l'accepte envoie sa liste en version courte { k: titre commun aux deux catalogues, i, t, p, n: type, e: état, f: favori }
function listeCompacte() {
  const l = [...lib.values()].filter(m => !m.ad && (m.suivi || m.fav || Object.keys(m.vu).length)).sort((a, b) => Math.max(b.touche, b.ajout) - Math.max(a.touche, a.ajout)).slice(0, 400).map(m => ({ k: cleAvis(m), i: m.id, t: m.t.slice(0, 80), p: m.poster || '', n: m.kind, e: etat(m).cat, ...(m.fav ? { f: 1 } : {}) }));
  while (JSON.stringify(l).length > 50000) l.length = Math.floor(l.length * .9); return l;
}
let duoAct = null;
function comparer(eux) {
  const nous = new Map(listeCompacte().map(x => [x.k, x])), lui = new Map((Array.isArray(eux) ? eux : []).filter(x => x && typeof x.k === 'string').map(x => [x.k, x])), C = x => carteSure({ id: x.i, t: x.t, poster: x.p, kind: x.n, tv: x.i && x.i[0] !== 'f' }), cl = f => [...nous].filter(([k, a]) => lui.has(k) && f(a.e, lui.get(k).e)).map(([, a]) => C(a)).filter(Boolean);
  const suit = e => e === 'encours' || e === 'ajour';
  return { n: [...nous.keys()].filter(k => lui.has(k)).length, voir: cl((a, b) => a === 'avoir' && b === 'avoir'), suivent: cl((a, b) => suit(a) && suit(b)), finis: cl((a, b) => a === 'fini' && b === 'fini'),
    moi: cl((a, b) => a === 'avoir' && b !== 'avoir'), eux: cl((a, b) => a !== 'avoir' && b === 'avoir'),
    conseil: [...lui.values()].filter(x => x.f && !nous.has(x.k)).map(C).filter(Boolean), offre: [...nous.values()].filter(x => x.f && !lui.has(x.k)).map(C).filter(Boolean) };
}
async function commun(id) {
  const n = jeton, h = `<header class="barre" style="justify-content:flex-start;gap:6px;padding-left:6px"><button class="rond" data-a="retour" aria-label="Retour">${ic('ret')}</button><h1>Nos listes</h1></header>`;
  if (!regl.compte) return va('amis');
  if (!amiAct || amiAct.id !== id) { vue.innerHTML = h + '<div class="att">Chargement</div>'; try { amiAct = await rpc('ami_profil', { p_ami: id }); } catch { if (n === jeton) vue.innerHTML = h + '<p class="vide">Ce profil n’est pas accessible.</p>'; return; } }
  if (n !== jeton) return; const p = amiAct, nom = esc(p.pseudo);
  if (!regl.compte.liste) { vue.innerHTML = h + `<div class="vide">${yuzu('content')}<p>Pour comparer, partage ta liste complète avec tes amis : les titres, où tu en es et tes favoris. Les titres pour adultes n’en font pas partie. Tu peux arrêter à tout moment dans ton profil.</p><button class="btn plein" data-a="partageliste">Partager ma liste</button></div>`; return; }
  if (!p.partage || !Array.isArray(p.partage.tout)) { vue.innerHTML = h + `<div class="vide">${yuzu('dort')}<p>${nom} n’a pas encore partagé sa liste complète.</p><button class="btn plein" data-a="demandeliste">${ic('envoi')}Lui demander</button></div>`; return; }
  const c = duoAct = comparer(p.partage.tout), tirage = c.voir.length + c.conseil.length + c.moi.length + c.eux.length;
  vue.innerHTML = h + `<div class="fete" style="padding:0 16px 6px">${yuzu(c.n ? 'content' : 'dort', 110)}<h2>${c.n ? pl(c.n, 'titre') + ' en commun' : 'Rien en commun pour l’instant'}</h2><p class="doux">Toi et ${nom}</p></div>${tirage ? `<div style="padding:12px 16px 0"><button class="btn plein large" data-a="choisirnous">${ic('de')}Choisir pour nous</button></div>` : ''}`
    + rang('Vous voulez le voir tous les deux', c.voir) + rang('Vous suivez tous les deux', c.suivent) + rang(`Dans ta liste à voir, déjà commencé par ${p.pseudo}`, c.moi) + rang(`Dans sa liste à voir, déjà commencé par toi`, c.eux) + rang(`Les coups de cœur de ${p.pseudo} à découvrir`, c.conseil) + rang(`Tes coups de cœur à lui conseiller`, c.offre) + rang('Vous l’avez fini tous les deux', c.finis);
}
Object.assign(A, {
  partageliste: async () => { regl.compte.liste = true; try { await envoyerPartage(true); } catch (e) { regl.compte.liste = false; throw e; } await regler('compte', regl.compte); rendre(true); toast('Ta liste est partagée avec tes amis'); },
  demandeliste: () => envoyerTexte(`Partage ta liste sur Yuzu pour qu’on compare nos séries : Amis, réglages en haut à droite, « Partager ma liste complète ».\n${SITE}telecharger-yuzu/`),
  choisirnous: () => { const c = duoAct, l = c.voir.length ? c.voir : [...c.moi, ...c.eux].length ? [...c.moi, ...c.eux] : c.conseil, x = l[Math.floor(Math.random() * l.length)]; feuille(`<div class="fete"><span class="aff" style="width:130px;margin-bottom:10px">${affiche(x).replace(/^<span class="aff">|<\/span>$/g, '')}</span><h2>${esc(x.t)}</h2><p class="doux">${c.voir.length ? 'Vous voulez le voir tous les deux' : 'Un bon choix pour vous deux'}</p></div><button class="btn plein" data-a="fiche" data-id="${x.id}">Voir la fiche</button>${l.length > 1 ? `<button class="btn" data-a="choisirnous">Un autre</button>` : ''}`); }
});
const envoyerTexte = async t => { if (Natif && Natif.partagerTexte) return Natif.partagerTexte(t); if (navigator.share) return navigator.share({ text: t }).catch(() => {}); await navigator.clipboard.writeText(t); toast('Copié, tu peux le coller dans un message'); };
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fami') return; e.preventDefault(); const c = $('#code').value.replace(/[^0-9a-z]/gi, ''); if (c.length !== 8) return toast('Un code ami a 8 caractères');
  try { const r = await rpc('ami', { p_code: c }); toast({ inconnu: 'Aucun profil avec ce code', toi: 'C’est ton propre code', deja: `${r.pseudo} est déjà ton ami`, ami: `Toi et ${r.pseudo} êtes amis`, envoye: `Demande envoyée à ${r.pseudo}` }[r.etat]); if (r.etat === 'ami' || r.etat === 'envoye') { moiAct = null; document.activeElement.blur(); setTimeout(() => route()[0] === 'amis' && amis(), 300); } } catch { toast('Envoi impossible pour le moment'); }
});

Object.assign(A, {
  devoile: d => { devoiles.add(d.k); redessineAvis(); }, tria: d => { triA = d.v; redessineAvis(); },
  spoils: async () => { await regler('spoils', !regl.spoils); rendre(true); },
  ecrire: async d => {
    const f = ficheAct && ficheAct.id === d.id ? ficheAct : await ficheDe(d.id), s = d.s === undefined ? null : +d.s, e = d.e === undefined ? null : +d.e;
    if (!regl.compte) { brouillon = { id: d.id, s, e }; return creation('avis'); }
    let l = avisAct && avisAct.cle === cleAvis(f) ? avisAct : null; if (!l) l = await rpc('avis', { p_cle: cleAvis(f), p_avant: null }).catch(() => []);
    const a = l.find(x => x.moi && x.s === s && x.e === e), m = lib.get(f.id);
    formulaire({ f, id: f.id, t: f.t, s, e, note: a ? a.note : s == null && m ? m.note : 0, texte: a ? a.texte : '', spoil: a ? a.spoil : false, prive: a ? a.prive : false });
  },
  noteavis: d => { lireForm(); brouillon.note = brouillon.note === +d.v ? 0 : +d.v; formulaire(brouillon); },
  balise: () => { const z = $('#txavis'), a = z.selectionStart, b = z.selectionEnd; if (a === b) { z.focus(); return z.setRangeText('||passage à cacher||', a, b, 'select'); } const t = z.value.slice(a, b).trim(); z.setRangeText(`||${t.replace(/\|\|/g, '')}||`, a, b, 'end'); z.focus(); },
  publier: async d => {
    lireForm(); const b = brouillon; if (!b.texte.trim()) return $('#txavis') && $('#txavis').focus();
    if (!d.sur && !b.spoil && !b.texte.includes('||') && REVELE.test(b.texte)) return feuille(`<h2>Ça révèle peut-être l’histoire</h2><p class="doux">Ton avis semble parler d’un moment clé. Tu veux le masquer pour ceux qui n’ont pas vu ?</p><button class="btn plein" data-a="publier" data-sur="spoil">Le marquer comme spoil</button><button class="btn" data-a="publier" data-sur="non">Publier tel quel</button><button class="btn" data-a="reecrire">Modifier mon texte</button>`);
    if (d.sur === 'spoil') b.spoil = true;
    await rpc('publier', { p_cle: cleAvis(b.f), p_fiche: carte(b.f), p_saison: b.s, p_episode: b.e, p_note: b.note, p_texte: b.texte, p_spoil: b.spoil, p_prive: b.prive });
    if (b.s == null && b.note) { const m = lib.get(b.id); if (m) { m.note = b.note; await sauve(m); } }
    ferme(); avisAct = filAct = HAV = null; toast('Avis publié'); if (route()[0] === 'accueil') rendre(true); if (route()[0] === 'fiche' && ficheAct && ficheAct.id === b.id) { onglet = 'avis'; dessinerFiche(); }
  },
  reecrire: () => formulaire(brouillon),
  menuavis: d => { const a = tousAvis().find(x => x.id === +d.id); if (!a) return; feuille(`<h2>Avis de ${esc(a.auteur.pseudo)}</h2>` + (a.moi ? `${a.fiche ? `<button class="btn" data-a="ecrire" data-id="${esc((carteSure(a.fiche) || {}).id || '')}" ${a.s != null ? `data-s="${+a.s}"` : ''} ${a.e != null ? `data-e="${+a.e}"` : ''}>Modifier</button>` : ''}<button class="btn" data-a="retireravis" data-id="${a.id}">Supprimer mon avis</button>` : `<button class="btn" data-a="signaler" data-id="${a.id}" data-v="spoil">Spoil non signalé</button><button class="btn" data-a="signaler" data-id="${a.id}" data-v="insulte">Insultes ou harcèlement</button><button class="btn" data-a="signaler" data-id="${a.id}" data-v="haine">Propos haineux</button><button class="btn" data-a="signaler" data-id="${a.id}" data-v="autre">Autre problème</button><button class="btn" data-a="bloquer" data-id="${a.auteur.id}" data-n="${esc(a.auteur.pseudo)}">Bloquer ${esc(a.auteur.pseudo)}</button>`)); },
  retireravis: async d => { ferme(); await rpc('retirer', { p_avis: +d.id }); [avisAct, filAct, HAV, UNE, amiAct && amiAct.avis].forEach(l => { if (l) { const i = l.findIndex(x => x.id === +d.id); if (i >= 0) l.splice(i, 1); } }); redessineAvis(); toast('Avis supprimé'); },
  signaler: async d => { if (!regl.compte) return creation(); ferme(); await rpc('signaler', { p_avis: +d.id, p_motif: d.v }); [avisAct, filAct, HAV, UNE].forEach(l => { if (l) { const x = l.find(y => y.id === +d.id); if (x) d.v === 'spoil' ? x.spoil = true : l.splice(l.indexOf(x), 1); } }); redessineAvis(); toast('Merci, le signalement est envoyé'); },
  bloquer: async d => { if (!regl.compte) return creation(); ferme(); await rpc('bloquer', { p_cible: d.id, p_oui: true }); avisAct = filAct = moiAct = amiAct = HAV = null; toast(`${d.n} est bloqué`); route()[0] === 'ami' ? location.replace('#amis') : route()[0] === 'fiche' ? chargerAvis(ficheAct, true) : rendre(true); },
  debloquer: async d => { await rpc('bloquer', { p_cible: d.id, p_oui: false }); moiAct = await rpc('moi'); A.monprofil(); },
  nouvprofil: () => creation(),
  ava: d => { document.querySelectorAll('.avs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); },
  coul: d => { document.querySelectorAll('.coul button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); },
  creerprofil: async d => {
    const p = $('#psd').value.trim(); if (p.length < 2) { $('#psd').focus(); return toast('Choisis un pseudo d’au moins 2 caractères'); }
    const c = { id: crypto.randomUUID(), secret: [...crypto.getRandomValues(new Uint8Array(32))].map(x => x.toString(16).padStart(2, '0')).join(''), pseudo: p, couleur: +$('.coul [aria-pressed=true]').dataset.v, montre: $('#montre').checked, liste: $('#liste').checked, duo: $('#duo').checked, avatar: avaChoisi() };
    const r = await rpc('creer', { p_id: c.id, p_secret: c.secret, p_pseudo: c.pseudo, p_couleur: c.couleur }, true); c.code = r.code; await regler('compte', c); rpc('avatar', { p_avatar: c.avatar }).catch(() => {}); envoyerPartage(true).catch(() => {}); ferme();
    if (d.suite === 'avis' && brouillon) return A.ecrire({ id: brouillon.id, ...(brouillon.s != null ? { s: brouillon.s } : {}), ...(brouillon.e != null ? { e: brouillon.e } : {}) }); if (!regl.gouts) va('choix/film'); else { va('amis'); rendre(true); } toast('Profil créé');
  },
  monprofil: () => { const c = regl.compte, b = moiAct ? moiAct.bloques : []; feuille(`<h2>Mon profil</h2><input class="champ" id="psd" maxlength="20" style="margin-top:10px" value="${esc(c.pseudo)}" aria-label="Pseudo">${choixAva(c.avatar)}<div class="coul">${COUL.map((x, i) => `<button data-a="coul" data-v="${i}" aria-pressed="${i === c.couleur}" aria-label="Couleur ${i + 1}" style="background:${x}"></button>`).join('')}</div><label class="bascule"><span>Montrer à mes amis ce que je regarde et mes favoris</span><input type="checkbox" id="montre" ${c.montre ? 'checked' : ''}></label><label class="bascule"><span>Partager ma liste complète pour la comparer avec mes amis</span><input type="checkbox" id="liste" ${c.liste ? 'checked' : ''}></label><label class="bascule"><span>Partager mes goûts pour choisir à deux</span><input type="checkbox" id="duo" ${c.duo ? 'checked' : ''}></label><button class="btn plein" data-a="majprofil">Enregistrer</button>${b.length ? `<h2 style="margin-top:22px">Personnes bloquées</h2>${b.map(x => `<button class="btn" data-a="debloquer" data-id="${x.id}">Débloquer ${esc(x.pseudo)}</button>`).join('')}` : ''}<button class="btn" style="margin-top:26px" data-a="supprofil">Supprimer mon profil</button>`); },
  majprofil: async () => { const p = $('#psd').value.trim(); if (p.length < 2) return $('#psd').focus(); const av = { ...regl.compte }; Object.assign(regl.compte, { pseudo: p, couleur: +$('.coul [aria-pressed=true]').dataset.v, montre: $('#montre').checked, liste: $('#liste').checked, duo: $('#duo').checked, avatar: avaChoisi() }); try { await envoyerPartage(true); await rpc('avatar', { p_avatar: regl.compte.avatar || '' }); } catch (e) { regl.compte = av; throw e; } await regler('compte', regl.compte); ferme(); rendre(true); toast('Profil enregistré'); },
  supprofil: () => feuille('<h2>Supprimer ton profil ?</h2><p class="doux">Ton pseudo, tes amis et tous tes avis seront effacés du serveur, sans retour possible. Ta liste de séries reste sur ce téléphone.</p><button class="btn plein" data-a="supprofil2">Tout supprimer</button><button class="btn" data-a="fermer">Garder mon profil</button>'),
  supprofil2: async () => { await rpc('supprimer'); await regler('compte', null); moiAct = filAct = avisAct = amiAct = null; ferme(); rendre(true); toast('Ton profil est supprimé'); },
  fermer: () => ferme(),
  repondre: async d => { await rpc('repondre', { p_ami: d.id, p_oui: !!d.v }); moiAct = await rpc('moi'); amis(); if (d.v) toast('Vous êtes amis'); },
  menuami: d => { const n = amiAct ? amiAct.pseudo : ''; feuille(`<h2>${esc(n)}</h2><button class="btn" data-a="plusami" data-id="${d.id}">Retirer de mes amis</button><button class="btn" data-a="bloquer" data-id="${d.id}" data-n="${esc(n)}">Bloquer</button>`); },
  plusami: async d => { ferme(); await rpc('repondre', { p_ami: d.id, p_oui: false }); amiAct = moiAct = filAct = null; location.replace('#amis'); },
  inviter: () => envoyerTexte(`Ajoute-moi sur Yuzu pour suivre nos séries. Mon code ami : ${regl.compte.code}\n${SITE}telecharger-yuzu/`)
});
