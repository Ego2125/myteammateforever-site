'use strict';
/* Bindex : confort d'usage au pouce (barre d'ajout, appui long, accès au numéro, menu rangé, idées de recherche) */

/* ---------- message avec « Annuler » ---------- */
let annule = null;
{ const av = toast; toast = (m) => { annule = null; $('#toast').classList.remove('act'); av(m); }; }
function toastA(m, f) { toast(m); annule = f; const t = $('#toast'); t.classList.add('act'); t.insertAdjacentHTML('beforeend', '<button data-a="annule">Annuler</button>'); clearTimeout(tt); tt = setTimeout(() => { t.classList.remove('on', 'act'); annule = null; }, 5000); }
ACT.annule = () => { const f = annule; annule = null; $('#toast').classList.remove('on', 'act'); f?.(); };

/* ---------- ajouter et retirer en un geste ---------- */
/** Remet le compteur et la couleur des cartes affichées, sans redessiner la page */
function majTuiles(k) {
  const q = possede(k), pv = possV();
  for (const e of $$('#v .poch .k')) { const m = e.dataset.k || decodeURIComponent((e.getAttribute('href') || '').slice(2)).split('~')[1]; if (m !== k) continue;
    const n = e.dataset.v ? pv.get(k + '\n' + e.dataset.v) || 0 : q; let b = $('.q', e); if (!n) b?.remove(); else { if (!b) { e.insertAdjacentHTML('afterbegin', '<span class="q"></span>'); b = $('.q', e); } b.textContent = n; }
    if (e.classList.contains('oui') || e.classList.contains('non')) { e.classList.toggle('oui', !!n); e.classList.toggle('non', !n && !!S.reg.gris); } }
}
const revoir = (k) => { calcul = null; garder(); instantane(); if (route()[0] === 'carte') rendre(true); else majTuiles(k); };
function ajoutVite(c, v) {
  const l = ajouter(c, v ? { v } : {}), i = l.i; calcul = null; if (route()[0] === 'carte') rendre(true); else majTuiles(c.k); const n = possede(c.k);
  toastA(`${c.nom} ajoutée${n > 1 ? ` (${n})` : ''}`, () => { const x = S.lots.find((y) => y.i === i); if (!x) return; if (--x.q < 1) S.lots = S.lots.filter((y) => y !== x); const m = S.aj?.[jour().slice(0, 7)]; if (m?.[c.k] && --m[c.k] < 1) delete m[c.k]; revoir(c.k); });
}
ACT.vite = (e) => ajoutVite(carte(e.dataset.k));
ACT.viteV = (e) => ajoutVite(carte(e.dataset.k), e.dataset.v);
/** Exemplaire que le bouton − retire : le dernier ajouté, jamais une carte gradée */
const retirable = (k) => S.lots.filter((l) => l.c === k && !l.co).at(-1);
ACT.bPlus = (e) => ajoutVite(carte(e.dataset.k));
ACT.bMoins = (e) => { const k = e.dataset.k, l = retirable(k); if (!l) return; const n = S.lots.indexOf(l); if (--l.q < 1) S.lots = S.lots.filter((x) => x !== l); revoir(k); toastA('Exemplaire retiré', () => { if (S.lots.includes(l)) l.q++; else { l.q = 1; S.lots.splice(n, 0, l); } revoir(k); }); };

/* ---------- barre de la fiche carte, bouton « numéro » et retour en haut ---------- */
document.body.insertAdjacentHTML('beforeend', '<div id="barre" hidden></div><div id="flot"></div>');
function barre() {
  const [r, k] = route(), c = r === 'carte' && carte(k), b = $('#barre'), ok = !!c && !c.libre; b.hidden = !ok; document.body.classList.toggle('avb', ok); if (!ok) return;
  const n = possede(k), l = retirable(k), x = S.lots.filter((y) => y.c === k).at(-1), p = prixV(c, x?.v);
  b.innerHTML = `<div class="bp"><small>${p ? 'Cote' : 'Pas de cote'}</small>${p ? `<b class="n">${eur(p.e)}</b>` : ''}</div>${n ? `<span class="pm" role="group" aria-label="Quantité"><button data-a="bMoins" data-k="${esc(k)}" ${l ? '' : 'disabled'} aria-label="Retirer un exemplaire">−</button><b>${n}</b><button class="p" data-a="bPlus" data-k="${esc(k)}" aria-label="Ajouter un exemplaire">+</button></span>` : `<button class="b p" data-a="bPlus" data-k="${esc(k)}">${ic('plus')} Ajouter</button>`}`;
}
const LONGUES = new Set(['serie', 'series', 'collection', 'cherche', 'pokedex', 'espece', 'scelles', 'souhaits', 'doubles']);
function flot() {
  const [r, k] = route(), s = r === 'serie' && F.ong !== k && PARSET.get(k);
  $('#flot').innerHTML = `${LONGUES.has(r) ? `<button class="fl ht0" data-a="enHaut" aria-label="Remonter en haut"><span style="transform:rotate(90deg);display:grid">${ic('ret')}</span></button>` : ''}${s && s.cartes.length > 30 ? '<button class="fl" data-a="numero" aria-label="Aller à un numéro">N°</button>' : ''}`; monte();
}
const monte = () => $('#flot').classList.toggle('bas', scrollY > innerHeight * 1.2);
addEventListener('scroll', monte, { passive: true });
ACT.enHaut = () => scrollTo({ top: 0, behavior: bouge() ? 'smooth' : 'auto' });
ACT.numero = () => { const s = PARSET.get(route()[1]); feuille(`<h2 style="margin-top:0">Aller à un numéro</h2><form class="f"><label class="t">${s.cat === 'gem' ? 'Numéro du Pokémon dans le Gem Pack (les deux premiers chiffres)' : `Numéro de la carte, de 1 à ${s.cartes.length}`}<input name="n" inputmode="numeric" autocomplete="off" required></label><button class="b p t">Y aller</button></form>`, (f) => { $('input', f).focus(); soumettre(f, ({ n }) => {
  const t = n.trim().replace(/\/.*/, '').toUpperCase(), z = t.replace(/^0+(?=.)/, ''), c = s.cartes.find((x) => x.no.toUpperCase().replace(/^0+(?=.)/, '') === z) || s.cartes.find((x) => String(x.num) === z); if (!c) { toast(`Pas de numéro ${t} dans cette série`); return; }
  fermer(() => { if (F.filtre !== 'tout' && !$$('#v .poch .k').some((e) => cleT(e) === c.k)) { F.filtre = 'tout'; rendre(true); } const e = $$('#v .poch .k').find((x) => cleT(x) === c.k); if (!e) return; e.scrollIntoView({ block: 'center' }); e.classList.add('vise'); setTimeout(() => e.classList.remove('vise'), 1800); }); }); }); };
const cleT = (e) => e.dataset.k || decodeURIComponent((e.getAttribute('href') || '').slice(2)).split('~')[1];
{ const av = rendre; rendre = (g) => { av(g); if (D) { barre(); flot(); } }; }

/* ---------- réglages de la page d'une série ---------- */
ACT.filtres = (e) => { const s = PARSET.get(e.dataset.k); feuille(`<h2 style="margin-top:0">Affichage</h2>${s.fr && s.en ? `<p class="doux">Langue des cartes</p><div class="seg">${REGS.slice(0, 2).map(([x, n]) => `<button data-a="fLg" data-v="${x}" class="${LO() === x ? 'on' : ''}" aria-pressed="${LO() === x}">${n}</button>`).join('')}</div>` : ''}<label class="coche"><input type="checkbox" id="frap" ${F.rapide ? 'checked' : ''}> Ajouter en touchant une fois</label><p class="doux">Sinon, garde le doigt appuyé sur une carte pour l’ajouter.</p><button class="b p l" data-a="fOk">Terminé</button>`, (f) => $('#frap', f).addEventListener('change', (x) => { F.rapide = x.target.checked; rendre(true); })); };
ACT.fLg = (e) => { langue(e.dataset.v); fermer(() => rendre(true)); };
ACT.fOk = () => fermer();

/* ---------- appui long sur une carte : l'ajouter ---------- */
{ const v = $('#v'), OU = new Set(['serie', 'series', 'cherche', 'espece']); let t = 0, x = 0, y = 0, el = null, avale = false;
  const stop = () => { clearTimeout(t); el?.classList.remove('tenu'); el = null; };
  v.addEventListener('pointerdown', (e) => { stop(); avale = false; const k = e.isPrimary && !e.button && OU.has(route()[0]) && e.target.closest('.poch .k'); if (!k || !cleT(k) || !carte(cleT(k))) return; el = k; x = e.clientX; y = e.clientY; k.classList.add('tenu');
    t = setTimeout(() => { const g = el; stop(); if (!g) return; avale = true; navigator.vibrate?.(18); ajoutVite(carte(cleT(g)), g.dataset.v); if (!S.reg.appui) { S.reg.appui = 1; garder(); $('#astuce')?.remove(); } }, 430); });
  v.addEventListener('pointermove', (e) => { if (el && Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) v.addEventListener(n, stop); addEventListener('scroll', stop, { passive: true });
  addEventListener('click', (e) => { if (!avale) return; avale = false; if (e.target.closest?.('.poch .k')) { e.preventDefault(); e.stopPropagation(); } }, true);
  v.addEventListener('contextmenu', (e) => { if (OU.has(route()[0]) && e.target.closest('.poch .k')) e.preventDefault(); }); v.addEventListener('dragstart', (e) => { if (e.target.closest('.poch .k')) e.preventDefault(); }); }
const ASTUCE = () => S.reg.appui || F.rapide ? '' : '<p class="doux" id="astuce">Garde le doigt appuyé sur une carte pour l’ajouter.</p>';

/* ---------- scanner : tout tient sur un écran ---------- */
{ const av = APRES.scan; APRES.scan = () => { av(); const a = $('#v a[href="#/slab"]'), l = $('#ct')?.closest('label'), c = $('.cam'); if (!a || !l || !c) return; const d = document.createElement('div'); d.className = 'sco'; c.before(d); l.childNodes[1].textContent = ' En continu'; a.lastChild.textContent = ' Carte gradée'; d.append(l, a); }; }

/* ---------- menu « Plus » rangé par thème ---------- */
const THEMES = [['Vitrine 3D', ['gradees', 'etagere', 'apercu']], ['Échanges et partage', ['echange', 'amis', 'vitrine']], ['Ma progression', ['dresseur', 'badges', 'pokedex', 'bilan', 'stats']], ['Outils de gradation', ['centrage', 'opportunites', 'rentabilite']], ['Appli', ['sauvegarde', 'nuRec', 'reglages']]];
{ const av = VUES.plus; VUES.plus = () => { const d = document.createElement('div'); d.innerHTML = av(); const m = $('.menu', d); if (!m) return d.innerHTML; const L = new Map([...m.children].map((e) => [e.dataset.a || (e.getAttribute('href') || '').slice(2), e]));
  const bloc = (t, X) => X.length ? `<h2>${t}</h2><div class="mth">${X.map((e) => e.outerHTML).join('')}</div>` : ''; let h = ''; for (const [t, K] of THEMES) { h += bloc(t, K.map((k) => L.get(k)).filter(Boolean)); K.forEach((k) => L.delete(k)); }
  const r = document.createElement('div'); r.className = 'mths'; r.innerHTML = h + bloc('Autres', [...L.values()]); m.replaceWith(r); return d.innerHTML; }; }

/* ---------- recherche : idées de départ ---------- */
const lireR = () => { try { return JSON.parse(localStorage.getItem('bindex-rech')) || []; } catch { return []; } };
const noterR = (t) => { t = (t || '').trim(); if (t.length < 2) return; try { localStorage.setItem('bindex-rech', JSON.stringify([t, ...lireR().filter((x) => norm(x) !== norm(t))].slice(0, 6))); } catch {} };
const PREFS = [6, 25, 133, 150, 151, 249, 384, 197, 94, 130, 448, 9];
const IDEES = () => { const L = lireR(); return `${L.length ? `<div class="et" style="margin-top:4px"><h2>Dernières recherches</h2><button class="lk ef" data-a="effR">Effacer</button></div><div class="rang">${L.map((t) => `<button class="pt pr" data-a="idee" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}<h2${L.length ? '' : ' style="margin-top:4px"'}>Pokémon populaires</h2><div class="idg">${PREFS.map((n) => { const A = PARDEX.get(n) || [], c = A.filter((x) => x.s.r === 'w' && x.n1 && sources(x).length).at(-1) || A.at(-1); return c ? `<button class="idp" data-a="idee" data-v="${esc(D.sp.fr[n - 1])}">${fond(c)}<b>${esc(D.sp.fr[n - 1])}</b></button>` : ''; }).join('')}</div>`; };
ACT.idee = (e) => { const i = $('#cq'); i.value = e.dataset.v; noterR(i.value); i.blur(); i.dispatchEvent(new Event('input')); };
ACT.effR = () => { try { localStorage.removeItem('bindex-rech'); } catch {} $('#cq').dispatchEvent(new Event('input')); };
$('#v').addEventListener('click', (e) => { if (route()[0] === 'cherche' && e.target.closest('#res .k')) noterR($('#cq')?.value); }, true);

/* ---------- finition : mouvements et gestes ---------- */
{ const av = rendre; let der = null; rendre = (g) => { const h = location.hash, r = route()[0], pr = der; document.documentElement.classList.toggle('fixe', !bouge()); av(g); der = h; if (!g && D && pr !== null && pr !== h && bouge() && !(r === 'carte' && pr.startsWith('#/carte'))) $('#v').animate?.([{ opacity: .3 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' }); }; }
/* toucher l'onglet déjà ouvert remonte en haut */
$('#nav').addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && (a.getAttribute('href') === location.hash || a.getAttribute('href') === '#/' && !route()[0]) && scrollY > 0) { e.preventDefault(); ACT.enHaut(); } });
/* tirer une fenêtre vers le bas la ferme */
{ const f = $('#feuille'); let y = 0, x = 0, d = 0, ok = false, pris = false;
  f.addEventListener('touchstart', (e) => { ok = e.touches.length === 1 && f.scrollTop <= 0 && !e.target.closest('input,select,textarea,canvas,.rail,.cats'); pris = false; d = 0; y = e.touches[0].clientY; x = e.touches[0].clientX; }, { passive: true });
  f.addEventListener('touchmove', (e) => { if (!ok) return; d = e.touches[0].clientY - y; if (!pris) { if (Math.abs(d) < 8 && Math.abs(e.touches[0].clientX - x) < 8) return; if (d <= 0 || Math.abs(e.touches[0].clientX - x) > d) { ok = false; return; } pris = true; } if (e.cancelable) e.preventDefault(); f.style.transition = 'none'; f.style.transform = `translateY(${Math.max(0, d - 8)}px)`; }, { passive: false });
  const fin = () => { if (!pris) return; pris = ok = false; f.style.transition = ''; if (d > 110) { f.style.transform = 'translateY(100%)'; setTimeout(() => { fermer(); setTimeout(() => { f.style.transform = ''; }, 60); }, bouge() ? 150 : 0); } else f.style.transform = ''; };
  f.addEventListener('touchend', fin); f.addEventListener('touchcancel', () => { d = 0; fin(); }); }
