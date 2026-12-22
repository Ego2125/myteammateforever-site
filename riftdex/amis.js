/* Partage : un lien pour montrer sa collection. Le contenu est chiffré, la clé est dans le lien et n'est jamais envoyée au serveur */
'use strict';
const SITE = 'https://myteammateforever.com/riftdex/', VO = {}; let voT = 'c', voQ = '', voP = 120, pgT = 0, pgEnCours = false, pgErr = '';
const lienP = (code) => `${SITE}#voir-${code}`;
/* #voir-CODE est plus sûr dans les messageries que notre écriture habituelle */
const entree = () => { const m = location.hash.match(/^#voir-([0-9A-Za-z-]+)$/); if (m) history.replaceState(history.state, '', '#/voir~' + m[1].toUpperCase()); return !!m; };
entree(); addEventListener('hashchange', () => { if (entree()) rendre(); }, true);
const codeP = (t) => { const s = String(t || ''), m = s.match(/voir[-~]([0-9A-Za-z]{20})/i) || s.trim().match(/^([0-9A-Za-z-]{20,24})$/), c = m && lireCode(m[1]); return c ? c.replace(/-/g, '') : null; };
async function clesP(code) {
  const k = await crypto.subtle.importKey('raw', octets(code), 'HKDF', false, ['deriveBits', 'deriveKey']), p = (i) => ({ name: 'HKDF', hash: 'SHA-256', salt: octets('riftdex-partage-v1'), info: octets(i) });
  return { id: [...new Uint8Array(await crypto.subtle.deriveBits(p('id'), k, 256))].map((x) => x.toString(16).padStart(2, '0')).join(''), aes: await crypto.subtle.deriveKey(p('aes'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
}
/** Ce qui part : jamais les prix d'achat, les remarques, les photos ni le rangement */
function contenuP() {
  const o = S.pg.o, q = qtes(), lb = {}, m = (k) => { if (S.libres[k]) { const x = S.libres[k]; lb[k] = [x.nom, x.serie || '', x.no || '']; } return k; }, r = { n: T0().nom || 'Invocateur', a: T0().av };
  const L = [...q].filter(([k]) => carte(k)); if (o.c) r.c = L.map(([k, n]) => [m(k), n]); if (o.d) r.d = L.filter(([, n]) => n > 1).map(([k, n]) => [m(k), n - 1]);
  if (o.s) r.s = S.souhaits.filter((w) => w.s !== 'h' && carte(w.c)).map((w) => [m(w.c), vNom(w.v || vDef(carte(w.c)))]);
  if (o.v) { r.v = Math.round(bilan().v); r.p = {}; for (const [k] of [...(r.c || []), ...(r.d || [])]) { const e = prixV(carte(k))?.e; if (e) r.p[k] = Math.round(e * 100) / 100; } }
  if (Object.keys(lb).length) r.l = lb; return r;
}
const empP = (r) => { const t = JSON.stringify({ ...r, p: null, v: null }); let a = 7; for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 2654435761) + i | 0; return t.length + '.' + (a >>> 0); };
async function publierP(force) {
  if (!S?.pg || !D || pgEnCours || !nuageOk()) return false; const moi = S.pg, r = contenuP(), e = empP(r); if (!force && e === moi.e) return true;
  if (!navigator.onLine) { pgErr = 'Hors connexion, mise à jour en attente'; return false; } pgEnCours = true;
  try { const K = await clesP(moi.code); await appel('partager', { p_id: K.id, p_secret: moi.sec, p_donnees: await chiffrer({ ...r, d8: jour() }, K.aes) }); moi.e = e; moi.t = Date.now(); pgErr = ''; if (S.pg === moi) garder(); delete VO[moi.code]; return true; }
  catch (x) { pgErr = /trop gros/.test(x.message) ? 'Collection trop grosse pour le partage' : /limite/.test(x.message) ? 'Serveur plein, réessaie plus tard' : 'Envoi impossible, nouvel essai automatique'; return false; }
  finally { pgEnCours = false; if (route()[0] === 'amis' && !pileF) rendre(true); }
}
const prevoirP = (ms = 15000) => { if (!S?.pg) return; clearTimeout(pgT); pgT = setTimeout(() => publierP(), ms); };
{ const w = ecrireSuivi; ecrireSuivi = async (k, v) => { const r = await w(k, v); if (k === 'etat') prevoirP(); return r; }; }
addEventListener('online', () => prevoirP(3000)); document.addEventListener('visibilitychange', () => { if (S?.pg && document.hidden) { clearTimeout(pgT); publierP(); } });
async function arreterP() { const K = await clesP(S.pg.code); await appel('fermer', { p_id: K.id, p_secret: S.pg.sec }); }
/* ---------- mon partage ---------- */
ACT.pgOn = () => { const o = S.pg?.o || { c: true, d: true, s: true, v: false }, c = (n, t, x) => `<label class="coche t"><input type="checkbox" name="${n}" ${o[n] ? 'checked' : ''}> ${t}${x ? `<small style="display:block">${x}</small>` : ''}</label>`;
  feuille(`<h2 style="margin-top:0">${S.pg ? 'Ce que je partage' : 'Partager ma collection'}</h2><form class="f">${ch('nom', 'Ton nom, visible par tes amis', T0().nom, { type: 'text', t: 1, ph: 'Invocateur' })}${c('c', 'Mes cartes')}${c('d', 'Mes doubles')}${c('s', 'Les cartes que je cherche')}${c('v', 'La valeur de mes cartes')}<p class="doux t" style="margin:0">Toute personne qui a le lien peut voir ce que tu coches. Tes prix d’achat, tes remarques et tes photos ne sont jamais partagés.</p><button class="b p t">${S.pg ? 'Enregistrer' : 'Créer mon lien'}</button></form>`, (f) => { const F = $('form', f); F.onsubmit = async (ev) => {
    ev.preventDefault(); const n = {}; for (const k of 'cdsv') n[k] = F[k].checked; if (!n.c && !n.d && !n.s) { toast('Coche au moins une liste'); return; } const b = $('button.p', F); b.disabled = true; b.textContent = 'Envoi…'; T0().nom = F.nom.value.trim().slice(0, 22); const avant = S.pg;
    S.pg = avant ? { ...avant, o: n } : { code: nouveauCode().replace(/-/g, ''), sec: [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, '0')).join(''), o: n, e: '' };
    if (await publierP(true)) { fermer(() => { rendre(true); if (!avant) ACT.pgEnv(); else toast('Partage mis à jour'); }); } else { S.pg = avant; garder(); b.disabled = false; b.textContent = 'Réessayer'; toast(pgErr || 'Envoi impossible, réessaie'); } }; }); };
ACT.pgEnv = () => partager('Ma collection Riftbound', `Regarde ma collection Riftbound sur Riftdex : ${lienP(S.pg.code)}`);
ACT.pgCop = async () => { try { await navigator.clipboard.writeText(lienP(S.pg.code)); toast('Lien copié'); } catch { ACT.pgEnv(); } };
ACT.pgOff = () => feuille('<h2 style="margin-top:0">Arrêter le partage ?</h2><p>Le lien ne marchera plus, même pour ceux qui l’ont déjà. Si tu repartages plus tard, le lien sera différent.</p><button class="b d l" id="o1">Arrêter le partage</button><button class="b l" id="o2" style="margin-top:8px">Annuler</button>', (f) => { $('#o2', f).onclick = () => fermer(); $('#o1', f).onclick = async (e) => { e.currentTarget.disabled = true; try { await arreterP(); } catch { toast('Pas de connexion, réessaie'); $('#o1', f).disabled = false; return; } S.pg = null; pgErr = ''; garder(); fermer(() => { rendre(true); toast('Partage arrêté'); }); }; });
VUES.amis = () => {
  const p = S.pg, A = S.amis || [], q = p?.t ? new Date(p.t).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  return `${tete('Amis et partage')}${p ? `<div class="bloc"><b>Ta collection est partagée</b><p class="doux" style="margin:4px 0 12px">${pgErr ? esc(pgErr) : `Mise à jour toute seule. Dernier envoi : ${q}.`}</p><div style="display:grid;gap:8px"><button class="b p" data-a="pgEnv">Envoyer mon lien</button><div class="rang" style="margin:0"><button class="b" data-a="pgCop">Copier</button><a class="b" href="${lien('voir', p.code)}">Aperçu</a><button class="b" data-a="pgOn">Modifier</button></div><button class="b d" data-a="pgOff">Arrêter le partage</button></div></div>`
    : `<div class="bloc"><b>Montre ta collection</b><p class="doux" style="margin:4px 0 12px">Tes amis voient tes cartes, tes doubles et ce que tu cherches avec un simple lien, sans installer l’appli.</p><button class="b p l" data-a="pgOn">Créer mon lien</button></div>`}
  <div class="et"><h2>Mes amis</h2><button class="b" data-a="amiPlus">Ajouter</button></div>${A.length ? `<div class="bloc li0">${A.map((a, i) => `<div class="li"><a class="g" style="color:inherit;text-decoration:none;display:flex;gap:12px;align-items:center" href="${lien('voir', a.code)}">${portrait(a.a || 'Jinx', 44, 0)}<span><b>${esc(a.nom)}</b><small style="display:block">Voir sa collection</small></span></a><button class="ic" data-a="amiX" data-n="${i}" aria-label="Retirer ${esc(a.nom)}">×</button></div>`).join('')}</div>` : '<p class="vide">Colle ici le lien d’un ami : l’appli te montre les échanges possibles entre vos deux collections.</p>'}`;
};
ACT.amiX = (e) => { const [a] = S.amis.splice(+e.dataset.n, 1); garder(); rendre(true); toast(`${a.nom} retiré`); };
ACT.amiPlus = () => feuille('<h2 style="margin-top:0">Ajouter un ami</h2><p>Colle le lien qu’il t’a envoyé.</p><form><input id="al0" style="width:100%" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lien de partage" placeholder="Lien de partage"><button class="b p l" style="margin-top:10px">Ouvrir</button></form><p id="am" role="status" class="doux"></p>', (f) => { $('form', f).onsubmit = (e) => { e.preventDefault(); const c = codeP($('#al0', f).value); if (!c) { $('#am', f).textContent = 'Ce lien n’est pas un partage Riftdex.'; return; } fermer(() => aller('voir~' + c)); }; });
{ const av = VUES.plus; VUES.plus = () => nuageOk() ? av().replace('<a href="#/dresseur">', `<a href="#/amis">${ic('part')}<span><b>Amis et partage</b><small>Un lien pour montrer tes cartes et échanger</small></span></a><a href="#/dresseur">`) : av(); }
/* ---------- collection d'un ami : tout ce qui vient du lien est contrôlé ---------- */
const txt = (x, n = 60) => String(x ?? '').slice(0, n), ent = (x, m) => Math.max(1, Math.min(m, Math.trunc(+x) || 1));
function lireP(r) {
  const lb = r.l && typeof r.l === 'object' ? r.l : {}, C1 = (k) => { k = txt(k); if (C.has(k)) return C.get(k); const x = Object.hasOwn(lb, k) && lb[k]; return Array.isArray(x) ? { k: 'ami:' + k, s: { ...LIBRE, nom: txt(x[1]) || 'Hors catalogue' }, libre: true, no: txt(x[2], 20), nom: txt(x[0]), n1: txt(x[0]), n2: txt(x[0]), rar: '', dex: [], dm: [], tags: [], sup: [], v: ['normal|||'], ill: '', ty: -1, pv: 0, cat: 0 } : null; };
  const T = (x) => Array.isArray(x) ? x.slice(0, 30000).filter(Array.isArray).map(([k, n]) => ({ c: C1(k), n })).filter((y) => y.c) : null, p = r.p && typeof r.p === 'object' ? r.p : {}, px = (o) => { const e = +p[o.c.k]; return e > 0 ? { ...o, e } : o; };
  return { nom: txt(r.n, 22) || 'Invocateur', av: String(r.a || '').slice(0, 24).replace(/[^\p{L}' ]/gu, ''), date: /^\d{4}-\d\d-\d\d$/.test(r.d8) ? r.d8 : '', v: +r.v > 0 ? +r.v : null, c: T(r.c)?.map((o) => px({ ...o, n: ent(o.n, 9999) })), d: T(r.d)?.map((o) => px({ ...o, n: ent(o.n, 9999) })), s: T(r.s)?.map((o) => ({ c: o.c, v: txt(o.n, 40) })) };
}
async function chargerV(code) {
  try { const K = await clesP(code), r = await appel('voir', { p_id: K.id }); VO[code] = r.etat === 'ok' ? { x: lireP(await dechiffrer(r.donnees, K.aes)), t: Date.now() } : { err: 'Ce partage n’existe plus, ou le lien est incomplet.' }; }
  catch { VO[code] = { err: navigator.onLine ? 'Impossible d’ouvrir ce partage pour l’instant.' : 'Pas de connexion.', re: 1 }; }
  const a = S.amis?.find((y) => y.code === code), x = VO[code].x; if (a && x && (a.nom !== x.nom || a.a !== x.av)) { a.nom = x.nom; a.a = x.av; garder(); }
  if (route()[0] === 'voir' && route()[1] === code && !pileF) rendre(true);
}
/** échanges possibles : ses doubles contre les miens */
function accord(x) {
  const q = qtes(), W = new Set(S.souhaits.filter((w) => w.s !== 'h').map((w) => w.c)), mes = new Set([...q.keys()].map((k) => carte(k)?.s.k)), d = (x.d || []).filter((o) => !o.c.libre && !q.has(o.c.k)), veut = new Set((x.s || []).map((o) => o.c.k)), lui = x.c && new Set(x.c.map((o) => o.c.k)), ls = x.c && new Set(x.c.map((o) => o.c.s.k));
  const mi = [...q].filter(([, n]) => n > 1).map(([k, n]) => ({ c: carte(k), n: n - 1 })).filter((o) => o.c && !o.c.libre);
  return { a1: d.filter((o) => W.has(o.c.k)), a2: d.filter((o) => !W.has(o.c.k) && mes.has(o.c.s.k)), b1: mi.filter((o) => veut.has(o.c.k)), b2: mi.filter((o) => !veut.has(o.c.k) && lui && !lui.has(o.c.k) && ls.has(o.c.s.k)) };
}
const pocheA = (o, n) => { const h = poche(o.c, n, { serie: 1, prix: o.e ? eur(o.e) : o.v ? `<small>${esc(o.v)}</small>` : '' }); return o.c.libre ? h.replace(/href="[^"]*"/, 'role="group"') : h; };
VUES.voir = (code) => {
  code = codeP(code || ''); if (!code || !nuageOk()) return `${tete('Partage')}<p class="vide">Ce lien n’est pas valide. Demande à ton ami de te le renvoyer.</p>`;
  const o = VO[code]; if (!o) return `${tete('Partage')}<p class="vide" role="status">Ouverture de la collection…</p>`; if (o.err) return `${tete('Partage')}<p class="vide">${o.err}</p>${o.re ? '<button class="b p l" data-a="voRe">Réessayer</button>' : ''}`;
  const x = o.x, moi = S.pg?.code === code, ami = S.amis?.some((a) => a.code === code), ec = !moi && (S.lots.length || S.souhaits.length) ? accord(x) : null, ne = ec ? ec.a1.length + ec.a2.length + ec.b1.length + ec.b2.length : 0;
  const T = [x.c && ['c', 'Cartes', x.c.length], x.d && ['d', 'Doubles', x.d.length], x.s && ['s', 'Recherche', x.s.length], ec && ['e', 'Échanges', ne]].filter(Boolean); if (!T.some((t) => t[0] === voT)) voT = T[0]?.[0] || 'c';
  let c = ''; if (voT === 'e') { const S1 = (t, d, L) => L.length ? `<h2>${t}</h2><p class="doux">${d}</p><div class="poch">${L.slice(0, 60).map((y) => pocheA(y, y.n)).join('')}</div>` : ''; const nm = esc(x.nom); c = ne ? `${S1('Tu les cherches', `Dans les doubles de ${nm} et dans tes souhaits.`, ec.a1)}${S1('Elles te manquent', `Dans les doubles de ${nm}, pour des séries que tu as commencées.`, ec.a2)}${S1(`${nm} les cherche`, 'Tu les as en double.', ec.b1)}${S1(`Elles manquent à ${nm}`, 'Tu les as en double, pour des séries qu’il ou elle a commencées.', ec.b2)}<button class="b p l" data-a="voEch" style="margin-top:16px">Proposer un échange</button>` : '<p class="vide">Pas d’échange évident pour l’instant. Ajoute tes doubles et tes souhaits, puis reviens.</p>'; }
  else { const m = norm(voQ).split(' ').filter(Boolean), L0 = x[voT] || [], L = m.length ? L0.filter((y) => { const t = y.c.q || norm(y.c.nom + ' ' + y.c.s.nom); return m.every((w) => t.includes(w)); }) : L0; c = L0.length ? `<input id="voq" type="search" placeholder="Chercher un champion, une série…" aria-label="Chercher dans cette collection" value="${esc(voQ)}"><div class="poch" style="margin-top:14px">${L.slice(0, voP).map((y) => pocheA(y, voT === 's' || voT === 'c' && y.n < 2 ? 0 : y.n)).join('')}</div>${L.length ? '' : '<p class="vide">Aucune carte trouvée.</p>'}${L.length > voP ? `<button class="b l" data-a="voPl" style="margin-top:14px">Voir plus (${L.length - voP})</button>` : ''}` : '<p class="vide">Rien ici pour l’instant.</p>'; }
  const nb0 = x.c && x.c.reduce((n, y) => n + y.n, 0);
  return `${tete('Collection')}<div class="dr" style="margin-bottom:14px">${portrait(x.av, 60, 0)}<span class="g"><b>${esc(x.nom)}</b><small>${[x.c && nbc(nb0), x.v && eur(x.v), x.date && 'à jour du ' + fdate(x.date)].filter(Boolean).join(' · ')}</small></span></div>${moi ? '<p class="doux">C’est ce que voient tes amis.</p>' : ami ? '' : '<button class="b l" data-a="amiOk" style="margin-bottom:14px">Garder dans mes amis</button>'}<div class="seg">${T.map(([k, t, n]) => `<button data-a="voT" data-k="${k}" class="${k === voT ? 'on' : ''}" aria-pressed="${k === voT}">${t} <small class="n">${n}</small></button>`).join('')}</div>${c}${!S.lots.length && !moi ? '<div class="bloc" style="margin-top:22px"><b>Toi aussi, range tes cartes</b><p class="doux" style="margin:4px 0 12px">Riftdex est gratuit, sans compte et sans pub.</p><a class="b p l" href="#/">Découvrir Riftdex</a></div>' : ''}`;
};
APRES.voir = (code) => { code = codeP(code || ''); if (code && nuageOk() && (!VO[code] || VO[code].x && Date.now() - VO[code].t > 3e5)) { if (VO[code]) VO[code].t = Date.now(); chargerV(code); } let t; $('#voq')?.addEventListener('input', (e) => { clearTimeout(t); const p = e.target.selectionStart; voQ = e.target.value; voP = 120; t = setTimeout(() => { rendre(true); const i = $('#voq'); i?.focus(); i?.setSelectionRange(p, p); }, 250); }); };
addEventListener('hashchange', () => { if (!/^(voir|carte)$/.test(route()[0])) { voQ = ''; voP = 120; voT = 'c'; } });
ACT.voT = (e) => { voT = e.dataset.k; voQ = ''; voP = 120; rendre(true); }; ACT.voPl = () => { voP += 120; rendre(true); }; ACT.voRe = () => { delete VO[codeP(route()[1])]; rendre(true); };
ACT.amiOk = () => { const c = codeP(route()[1]), x = VO[c]?.x; if (!x) return; (S.amis ||= []).push({ code: c, nom: x.nom, a: x.av, d: jour() }); garder(); rendre(true); toast(`${x.nom} est dans tes amis`); };
ACT.voEch = () => { const x = VO[codeP(route()[1])].x, a = accord(x), l = (L) => L.slice(0, 25).map((o) => `- ${o.c.nom}, ${cod(o.c)} ${numero(o.c)}`).join('\n'), A = [...a.a1, ...a.a2], B = [...a.b1, ...a.b2]; partager('Échange Riftbound', `Salut ${x.nom}, un échange ?${A.length ? `\n\nTes doubles qui m’intéressent :\n${l(A)}` : ''}${B.length ? `\n\nJe peux te donner :\n${l(B)}` : ''}${S.pg ? `\n\nMa collection : ${lienP(S.pg.code)}` : ''}`); };
GRP.voir = GRP.amis = 'plus';
/* effacer l'appli ferme aussi le lien ; récupérer une copie ne fait pas perdre le partage en cours */
{ const av = ACT.vider; ACT.vider = () => { av(); const o = $('#oui'); if (!o || !S.pg) return; $('#feuille p').insertAdjacentHTML('afterend', '<p>Ton lien de partage sera fermé.</p>'); const f = o.onclick; o.onclick = async () => { o.disabled = true; try { await arreterP(); } catch { o.disabled = false; toast('Connexion nécessaire pour fermer ton lien'); return; } f(); }; }; }
{ const av = appliquer; appliquer = async (j) => { const p = S.pg, a = S.amis; await av(j); if (p && !S.pg) S.pg = p; if (a?.length && !S.amis) S.amis = a; if (S.pg) garder(); }; }
(async () => { for (let i = 0; i < 100 && !D; i++) await new Promise((r) => setTimeout(r, 200)); prevoirP(8000); })();
