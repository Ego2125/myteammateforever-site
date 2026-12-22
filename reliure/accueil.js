/* Accueil : bandeaux d'actualités, nouvelles séries et rappels de la collection */
'use strict';
let ACTUS = [], bi = 0;
const jours = (d) => Math.round((new Date(d + 'T12:00') - new Date(jour() + 'T12:00')) / 864e5);
const dlong = (d) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(d.slice(0, 4) === jour().slice(0, 4) ? {} : { year: 'numeric' }) });
const derniere = (r) => SETS.filter((s) => s.r === r && s.cat === 'ext' && s.d <= jour() && s.cartes.length > 20).at(-1);
function bandeaux() {
  const q = qtes(), L = [], t = jour();
  for (const a of ACTUS) { if (a.debut > t || a.fin < t) continue; const n = a.date ? jours(a.date) : null; L.push({ e: a.tag, t: a.titre, s: a.texte, c: a.carte, u: a.lien, p: n > 0 ? 'J-' + n : n === 0 ? 'Aujourd’hui' : '' }); }
  const nouv = [['w', 'Dernière série'], ['j', 'Dernière série japonaise'], ['c', 'Dernière série chinoise']].map(([r, e]) => { const s = derniere(r); return s && { e, t: s.nom.split(' · ')[0], s: `${s.code}${pays(s)} · ${s.cartes.length} cartes · ${dlong(s.d)}`, c: vedette(s)?.k, h: lien('serie', s.k), p: avance(s, q) ? `${avance(s, q)}/${s.cartes.length}` : '' }; }).filter(Boolean);
  L.splice(1, 0, nouv[0]); L.push(...nouv.slice(1));
  const pres = SETS.map((s) => ({ s, m: s.cartes.length - avance(s, q) })).filter((x) => x.m && x.m <= x.s.cartes.length * .5).sort((a, b) => a.m - b.m)[0];
  if (pres) L.splice(2, 0, { e: 'Bientôt complète', t: pres.s.nom.split(' · ')[0], s: `Plus que ${pres.m} carte${pres.m > 1 ? 's' : ''} à trouver`, c: vedette(pres.s)?.k, h: lien('serie', pres.s.k), p: `${Math.floor(100 - pres.m / pres.s.cartes.length * 100)} %` });
  return L.filter(Boolean);
}
const BANDEAU = () => { const L = bandeaux(); return `<section class="bd" aria-label="À la une" aria-roledescription="carrousel"><div class="bdp" id="bdp">${L.map((x) => { const c = x.c && carte(x.c); return `<a class="bn" ${x.u ? `href="${esc(x.u)}" target="_blank" rel="noopener"` : `href="${x.h}"`}>${fond(c)}<span class="bt"><small>${esc(x.e)}</small><b>${esc(x.t)}</b><span>${esc(x.s)}</span>${x.p ? `<i class="n">${esc(x.p)}</i>` : ''}</span>${c ? img(c, 'low', false) : ''}</a>`; }).join('')}</div><div class="pts">${L.map((x, i) => `<button data-a="bnd" data-n="${i}" aria-label="Bandeau ${i + 1} sur ${L.length}"></button>`).join('')}</div></section>`; };
const SORTIES = (q) => { const R = [['w', 'Dernières sorties'], ['j', 'Sorties japonaises'], ['c', 'Sorties chinoises']]; R.sort((a, b) => (b[0] === rg(S.reg.region)) - (a[0] === rg(S.reg.region))); return R.map(([r, t]) => rail(t, SETS.filter((s) => s.r === r && s.cat === 'ext' && s.d <= jour() && s.cartes.length > 20).slice(-8).reverse().map((s) => lSerie(s, q)).join(''), '#/series').replace('<a href="#/series"', `<a href="#/series" data-a="voirReg" data-v="${r}"`)).join(''); };
ACT.voirReg = (e) => { F.reg = e.dataset.v === 'w' ? LO() : e.dataset.v; F.cat = 'ext'; aller('series'); };
const allerB = (n, doux = true) => { const p = $('#bdp'); if (!p) return; const N = p.children.length; bi = (n + N) % N; p.scrollTo({ left: p.children[bi].offsetLeft - p.children[0].offsetLeft, behavior: doux ? 'smooth' : 'auto' }); };
ACT.bnd = (e) => { allerB(+e.dataset.n); };
{ const ap = APRES['']; APRES[''] = (...a) => {
  ap?.(...a); const p = $('#bdp'); if (!p) return; const P = $$('.pts button');
  const marque = () => { const w = p.children[1] ? p.children[1].offsetLeft - p.children[0].offsetLeft : 1, fin = p.scrollLeft + p.clientWidth >= p.scrollWidth - 4; bi = fin ? P.length - 1 : Math.min(P.length - 1, Math.round(p.scrollLeft / w)); P.forEach((x, i) => { x.classList.toggle('on', i === bi); if (i === bi) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }); };
  allerB(Math.min(bi, P.length - 1), false); marque(); p.addEventListener('scroll', marque, { passive: true });
  let libre = 0; const pause = () => { libre = Date.now() + 15000; }; for (const t of ['pointerdown', 'touchstart', 'wheel', 'focusin']) p.parentNode.addEventListener(t, pause, { passive: true });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const h = setInterval(() => { if (!p.isConnected) return clearInterval(h); if (document.hidden || Date.now() < libre || $('dialog[open]')) return; const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; allerB(bi + 1); }, 6000);
}; }
/* actus.json est relu à chaque ouverture : les bandeaux changent sans mettre l'appli à jour */
(async () => { try { const r = await fetch('actus.json', { cache: 'no-cache' }); if (r.ok) ACTUS = (await r.json()).actus || []; } catch {} if (D && route()[0] === '' && ACTUS.length) { bi = 0; rendre(true); } })();
/* contrôle des visuels : #/controle */
VUES.controle = () => `${tete('Contrôle des visuels')}<p id="ctl" style="white-space:pre-wrap;font-size:13px">Lecture…</p>`;
APRES.controle = async () => { const o = $('#ctl'); try {
  const r = await fetch(base + 'datas.json'), t = await r.text(), J = JSON.parse(t), O = [`taille ${t.length}`], a = (l, c) => { const x = J[l]?.[c.s.s]?.[c.s.id]; return x && (Array.isArray(x) ? x.includes(c.no) : c.no in x); };
  O.push('langues ' + Object.keys(J).join());
  for (const [r, ls] of [['fr', ['fr']], ['en', ['en']], ['j', ['ja']], ['c', ['zh-tw', 'zh-cn']]]) { const M = []; let n = 0, m = 0; for (const s of SETS) { if (!dansS(s, r)) continue; const L = s.cartes.filter((c) => dans(c, r)), b = L.filter((c) => !ls.some((l) => a(l, c))); n += L.length; m += b.length; if (b.length) M.push(`${s.id}:${b.length}/${L.length}${r === 'fr' ? '' : ' tp' + b.filter((c) => c.tp).length}`); } O.push(`${r} total ${n} sans scan ${m}\n${M.join(' | ')}`); }
  o.textContent = O.join('\n\n'); } catch (e) { o.textContent = 'Échec ' + e; } };
