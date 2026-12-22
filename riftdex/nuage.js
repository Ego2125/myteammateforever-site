/* Sauvegarde automatique en ligne, chiffrée sur le téléphone : le serveur ne peut pas la lire */
'use strict';
const SERVEUR = { url: 'https://wpoxpnqkgpigsjlqmjvm.supabase.co', cle: 'sb_publishable_2Q2JNW3FhyrHR08YZI9JBQ_8DTXP0ns' }; // clé publique, faite pour être visible
const nuageOk = () => !!(SERVEUR.url && SERVEUR.cle && crypto.subtle);
let NU = null, nuT = 0, nuEnCours = false, nuDer = '', nuErr = '', nuConf = null; // NU : {code, version, date, n, photosExclues}
const ALPH = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', octets = (t) => new TextEncoder().encode(t);
const nouveauCode = () => { const a = crypto.getRandomValues(new Uint8Array(20)); return [...a].map((x) => ALPH[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-'); };
const lireCode = (t) => { const c = String(t).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); return c.length === 20 && [...c].every((x) => ALPH.includes(x)) ? c.replace(/(.{4})(?=.)/g, '$1-') : null; };
async function cles(code) {
  const k = await crypto.subtle.importKey('raw', octets(code.replace(/-/g, '')), 'HKDF', false, ['deriveBits', 'deriveKey']), p = (i) => ({ name: 'HKDF', hash: 'SHA-256', salt: octets('riftdex-v1'), info: octets(i) });
  const hex = async (i) => [...new Uint8Array(await crypto.subtle.deriveBits(p(i), k, 256))].map((x) => x.toString(16).padStart(2, '0')).join('');
  return { id: await hex('id'), secret: await hex('secret'), aes: await crypto.subtle.deriveKey(p('aes'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
}
const flux = async (b, F) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(F)).arrayBuffer());
const b64 = (a) => { let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); };
async function chiffrer(o, aes) {
  let d = octets(JSON.stringify(o)), z = 0; if (window.CompressionStream) { d = await flux(d, new CompressionStream('gzip')); z = 1; }
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, d)), r = new Uint8Array(13 + c.length); r[0] = z; r.set(iv, 1); r.set(c, 13); return b64(r);
}
async function dechiffrer(t, aes) { const a = Uint8Array.from(atob(t), (x) => x.charCodeAt(0)); let d = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: a.subarray(1, 13) }, aes, a.subarray(13))); if (a[0]) d = await flux(d, new DecompressionStream('gzip')); return JSON.parse(new TextDecoder().decode(d)); }
async function appel(f, o) { const r = await fetch(`${SERVEUR.url}/rest/v1/rpc/reliure_${f}`, { method: 'POST', headers: { apikey: SERVEUR.cle, 'content-type': 'application/json' }, body: JSON.stringify(o), signal: AbortSignal.timeout?.(30000) }); if (!r.ok) { let m = ''; try { m = (await r.json()).message; } catch {} throw new Error(m || 'serveur ' + r.status); } return r.json(); }
/** Contenu de la copie ; les photos sont ajoutées tant qu'elles tiennent */
function contenu() { const ph = {}; let t = 0, ex = 0; for (const [k, v] of Object.entries(PH).reverse()) { if (t + v.length < 2e6) { ph[k] = v; t += v.length; } else ex++; } return { o: { app: 'riftdex', date: jour(), etat: S, photos: ph, exclues: ex, prix: Object.fromEntries(Object.entries(P).map(([k, v]) => [k, { h: v.h }]).filter(([, v]) => v.h?.length)) }, ex }; }
const nbc = (n) => `${n} carte${n > 1 ? 's' : ''}`;
const nb1 = (e) => (e?.lots || []).reduce((n, l) => n + l.q, 0);
/* empreinte courte du contenu, gardée d'une ouverture à l'autre : rien n'est renvoyé si rien n'a changé */
const empr = () => { const t = JSON.stringify([S, Object.keys(PH).length, Object.values(PH).reduce((n, v) => n + v.length, 0)]); let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return t.length + '.' + (a >>> 0) + '.' + (b >>> 0); };
const garderN = () => { if (NU) NU.e = nuDer; return ecrire('nuage', NU); };
const majVue = () => { if (route()[0] === 'sauvegarde' && !pileF) rendre(true); };
async function envoyer(force) {
  if (!nuageOk() || !NU || nuEnCours || (nuConf && !force)) return; const e = empr(); if (!force && e === nuDer) return;
  if (!navigator.onLine) { nuErr = 'Hors connexion, copie en attente'; majVue(); return; }
  /* une collection vide ne remplace jamais une copie remplie sans accord */
  if (!force && !nb1(S) && NU.n > 0) { nuErr = 'Collection vide sur ce téléphone : la copie en ligne est conservée'; majVue(); return; }
  nuEnCours = true; const moi = NU;
  try {
    const K = await cles(NU.code), { o, ex } = contenu(), d = await chiffrer(o, K.aes), r = await appel('sauver', { p_id: K.id, p_secret: K.secret, p_donnees: d, p_base: force === 'ecraser' ? nuConf.version : NU.version });
    if (NU !== moi) return;
    if (r.etat === 'ok') { NU.version = r.version; NU.date = Date.now(); NU.n = nb1(S); NU.ex = ex; nuDer = e; nuErr = ''; nuConf = null; await garderN(); }
    else if (r.etat === 'conflit') { nuConf = r; nuErr = 'Une copie plus récente vient d’un autre appareil'; }
    else { NU.version = 0; nuDer = ''; await garderN(); nuErr = 'Copie en ligne introuvable, nouvel envoi à la prochaine modification'; }
  } catch (x) { nuErr = /trop grosse/.test(x.message) ? 'Copie trop grosse pour l’envoi automatique' : /limite/.test(x.message) ? 'Serveur plein, réessaie plus tard' : 'Envoi impossible, nouvel essai automatique'; }
  finally { nuEnCours = false; majVue(); }
  if (nuConf && !occupe()) conflit();
}
const prevoir = (ms = 20000) => { if (!NU) return; clearTimeout(nuT); nuT = setTimeout(() => envoyer(), ms); };
{ const w = ecrire; ecrireSuivi = async (k, v) => { const r = await w(k, v); if (k === 'etat' || k === 'photos') prevoir(); return r; }; }
addEventListener('online', () => prevoir(2000));
document.addEventListener('visibilitychange', () => { if (document.hidden && NU) { clearTimeout(nuT); envoyer(); } else if (NU) prevoir(4000); });
setInterval(() => { if (NU && !document.hidden) envoyer(); }, 5 * 6e4);

/** Remplace le contenu du téléphone par une copie, après avoir gardé l'ancien contenu de côté */
async function appliquer(j) {
  if (j.app !== 'riftdex') throw new Error('autre appli');
  await ecrire('avant', { date: Date.now(), etat: S, photos: PH }); const n = NEUF(); S = { ...n, ...j.etat, reg: { ...n.reg, ...j.etat.reg } }; PH = j.photos || {}; for (const k in j.prix || {}) P[k] = { t: 0, cm: null, tp: null, v: {}, ...P[k], h: j.prix[k].h };
  await Promise.all([ecrire('etat', S), ecrire('prix', P), garderPH()]); calcul = null; theme(); nuDer = empr();
}
async function recuperer(code, jourA) {
  const K = await cles(code), r = await appel('lire', { p_id: K.id, p_secret: K.secret, p_jour: jourA || null }); if (r.etat !== 'ok') return null;
  return { ...r, j: await dechiffrer(r.donnees, K.aes) };
}
function conflit() {
  if (pileF || !nuConf) return; const d = new Date(nuConf.maj).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
  feuille(`<h2 style="margin-top:0">Deux versions de ta collection</h2><p>Une copie plus récente a été envoyée le ${d} depuis un autre appareil. Laquelle garder ?</p><button class="b p l" id="cr">Prendre la copie en ligne</button><button class="b l" id="cg" style="margin-top:8px">Garder celle de ce téléphone (${nbc(nb1(S))})</button><p class="doux">L’autre version sera remplacée.</p>`, (f) => {
    $('#cg', f).onclick = () => fermer(() => envoyer('ecraser')); $('#cr', f).onclick = async (e) => { e.currentTarget.disabled = true; try { const r = await recuperer(NU.code); if (!r) throw 0; await appliquer(r.j); Object.assign(NU, { version: r.version, date: Date.now(), n: nb1(S) }); nuConf = null; nuErr = ''; await garderN(); fermer(() => { rendre(true); toast('Collection récupérée'); }); } catch { toast('Récupération impossible, réessaie'); e.target.disabled = false; } }; });
}
const texteCode = () => `Mon code de récupération Riftdex : ${NU.code}\nÀ garder précieusement : il permet de retrouver ma collection sur un autre téléphone.\nhttps://myteammateforever.com/riftdex/`;
const montrerCode = () => feuille(`<h2 style="margin-top:0">Ton code de récupération</h2><p class="cdr" translate="no">${NU.code}</p><p>Garde-le ailleurs que sur ce téléphone. Sans lui, <b>personne ne peut retrouver ta collection</b>, moi compris. Ne le donne à personne : il permet aussi de la modifier.</p><button class="b p l" id="cp">Me l’envoyer</button><button class="b l" id="cc" style="margin-top:8px">Copier</button><button class="b l" id="ck" style="margin-top:8px">C’est noté</button>`, (f) => { $('#cp', f).onclick = () => partager('Code Riftdex', texteCode()); $('#cc', f).onclick = async () => { try { await navigator.clipboard.writeText(NU.code); toast('Code copié'); } catch { toast('Copie impossible, recopie-le à la main'); } }; $('#ck', f).onclick = () => { NU.note = true; garderN(); fermer(() => majVue()); }; });
ACT.nuCode = montrerCode;
ACT.nuOn = async (e) => { e.disabled = true; NU = { code: nouveauCode(), version: 0, date: 0, n: 0 }; nuDer = ''; await garderN(); await envoyer(true); if (NU.version) { rendre(true); montrerCode(); } else { const m = nuErr; NU = null; nuErr = ''; await ecrire('nuage', null); rendre(true); toast(m || 'Activation impossible, réessaie'); } };
ACT.nuNow = async (e) => { e.disabled = true; if (nuConf) { conflit(); return; } await envoyer(true); if (!nuConf) toast(nuErr || 'Copie envoyée'); };
ACT.nuOff = () => feuille(`<h2 style="margin-top:0">Arrêter la sauvegarde en ligne ?</h2><p>Ta collection reste sur ce téléphone. Tu peux aussi supprimer la copie en ligne.</p><button class="b l" id="n1">Arrêter et garder la copie</button><button class="b d l" id="n2" style="margin-top:8px">Arrêter et supprimer la copie</button><button class="b l" id="n3" style="margin-top:8px">Annuler</button>`, (f) => { const fin = async (sup) => { if (sup) { try { const K = await cles(NU.code); await appel('effacer', { p_id: K.id, p_secret: K.secret }); } catch { toast('Suppression impossible, réessaie'); return; } } NU = null; nuErr = ''; nuConf = null; await ecrire('nuage', null); fermer(() => rendre(true)); }; $('#n1', f).onclick = () => fin(false); $('#n2', f).onclick = () => fin(true); $('#n3', f).onclick = () => fermer(); });
ACT.nuRec = () => feuille(`<h2 style="margin-top:0">Retrouver ma collection</h2><p>Entre ton code de récupération.</p><form><input id="rc" style="width:100%" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" aria-label="Code de récupération"><button class="b p l" style="margin-top:10px">Chercher</button></form><p id="re" role="status" class="doux"></p>`, (f) => { $('form', f).onsubmit = async (ev) => {
  ev.preventDefault(); const c = lireCode($('#rc', f).value), m = $('#re', f), b = $('form button', f); if (!c) { m.textContent = 'Le code compte 20 lettres et chiffres.'; return; } m.textContent = 'Recherche…'; b.disabled = true; let r; try { r = await recuperer(c); } catch { m.textContent = 'Serveur injoignable, réessaie.'; b.disabled = false; return; } b.disabled = false; if (!r) { m.textContent = 'Aucune copie avec ce code. Vérifie-le.'; return; } proposer(c, r); }; });
function proposer(code, r) {
  const f = $('#feuille'), d = (x) => fdate(String(x).slice(0, 10)); f.innerHTML = `<h2 style="margin-top:0">Copie trouvée</h2><p><b>${nbc(nb1(r.j.etat))}</b>, copie du ${d(r.maj)}.${nb1(S) ? ` Elle remplacera la collection de ce téléphone (${nbc(nb1(S))}).` : ''}</p><button class="b p l" id="rk">Récupérer</button><button class="b l" id="rx" style="margin-top:8px">Annuler</button>${r.jours?.length ? `<p class="doux" style="margin-top:14px">Copies plus anciennes :</p><div class="rang">${r.jours.map((j) => `<button class="b" data-j="${j}">${d(j)}</button>`).join('')}</div>` : ''}`;
  $('#rx', f).onclick = () => fermer(); for (const b of $$('[data-j]', f)) b.onclick = async () => { b.disabled = true; try { const x = await recuperer(code, b.dataset.j); if (x) proposer(code, { ...x, jours: r.jours, vieille: true }); } catch { toast('Copie illisible, réessaie'); b.disabled = false; } };
  $('#rk', f).onclick = async (e) => { e.currentTarget.disabled = true; await appliquer(r.j); NU = { code, version: r.version, date: Date.now(), n: nb1(S), note: true, ex: r.j.exclues || 0 }; nuConf = null; nuErr = ''; if (r.vieille) nuDer = ''; await garderN(); if (r.vieille) prevoir(3000); fermer(() => { aller(''); rendre(); toast('Collection récupérée'); }); };
}
{ const av = VUES.sauvegarde; VUES.sauvegarde = () => {
  let h = av(); if (!nuageOk()) return h; const q = NU?.date ? new Date(NU.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const b = NU ? `<div class="bloc"><b>Sauvegarde en ligne active</b><p class="doux" style="margin:4px 0 12px">${nuErr ? esc(nuErr) : `Dernière copie : ${q}, ${nbc(NU.n)}.`}${NU.ex ? ` ${NU.ex} photos trop lourdes ne sont pas incluses.` : ''}</p><div style="display:grid;gap:8px"><button class="b p" data-a="${NU.note ? 'nuNow' : 'nuCode'}">${NU.note ? 'Sauvegarder maintenant' : 'Noter mon code de récupération'}</button>${NU.note ? '<button class="b" data-a="nuCode">Voir mon code de récupération</button>' : ''}<button class="b" data-a="nuOff">Arrêter</button></div></div>`
    : `<div class="bloc"><b>Sauvegarde automatique en ligne</b><p class="doux" style="margin:4px 0 12px">Ta collection est copiée toute seule après chaque changement. Elle est chiffrée sur ton téléphone : personne d’autre ne peut la lire. Aucun compte à créer.</p><div style="display:grid;gap:8px"><button class="b p" data-a="nuOn">Activer</button><button class="b" data-a="nuRec">J’ai déjà un code</button></div></div>`;
  return h.replace(/<p>Ta collection est enregistrée uniquement[\s\S]*?<\/p>/, `${b}<h2>Copie manuelle</h2><p>Un fichier que tu gardes où tu veux, avec toutes tes photos.</p>`); }; }
/* rappels à l'accueil : retrouver une collection, ou activer la sauvegarde */
{ const av = VUES['']; VUES[''] = () => { let h = av(); if (!nuageOk()) return h; const n = nb1(S); let b = '';
  if (!NU && n >= 5 && !S.reg.nuPlus) b = '<div class="inst" style="margin-top:14px"><span class="g"><b>Protège ta collection</b><small>Une copie automatique, si tu perds ton téléphone</small></span><a class="b p" href="#/sauvegarde">Activer</a><button class="ix" data-a="nuPlus" aria-label="Masquer">×</button></div>';
  else if (NU && !NU.note) b = '<div class="inst" style="margin-top:14px"><span class="g"><b>Note ton code de récupération</b><small>Sans lui, la copie ne sert à rien</small></span><button class="b p" data-a="nuCode">Voir</button></div>';
  return b ? h.replace('<section class="bd"', b + '<section class="bd"') : h; }; }
{ const av = VUES.plus; VUES.plus = () => { const h = av(); return nuageOk() ? h.replace('<a href="#/reglages">', `<button data-a="nuRec">${ic('loupe')}<span><b>Retrouver une collection</b><small>Avec ton code de récupération</small></span></button><a href="#/reglages">`) : h; }; }
ACT.nuPlus = () => { S.reg.nuPlus = true; garder(); rendre(true); };
{ const av = ACT.vider; ACT.vider = () => { av(); const o = $('#oui'); if (!o || !NU) return; $('#feuille p').insertAdjacentHTML('afterend', '<p>Ta sauvegarde en ligne sera conservée : note ton code avant d’effacer.</p>'); const f = o.onclick; o.onclick = () => { NU = null; nuErr = ''; nuConf = null; ecrire('nuage', null); f(); }; }; }
(async () => { try { NU = await lire('nuage') || null; } catch {} if (!NU) return; nuDer = NU.e || ''; for (let i = 0; i < 100 && !D; i++) await new Promise((r) => setTimeout(r, 200)); if (route()[0] === '' || route()[0] === 'sauvegarde') rendre(true); prevoir(5000); })();
