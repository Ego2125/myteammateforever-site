'use strict';
// Sauvegarde en ligne : la liste est chiffrée sur le téléphone avec un code que seul l'utilisateur connaît. Le serveur ne reçoit que du chiffré.
const ALPHA = '23456789ABCDEFGHJKMNPQRSTVWXYZ', hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const nouveauCode = () => { let c = ''; while (c.length < 16) for (const x of crypto.getRandomValues(new Uint8Array(32))) if (x < 240 && c.length < 16) c += ALPHA[x % 30]; return c; };
const lisible = c => c.replace(/(.{4})(?=.)/g, '$1-');
let cleMem = null;
async function clesDe(code) { // le code donne l'adresse de la copie et, séparément, la clé de chiffrement
  if (cleMem && cleMem.code === code) return cleMem;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']), b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('yuzu-copie-1'), iterations: 150000 }, k, 512);
  return cleMem = { code, adr: hex(b.slice(0, 32)), k: await crypto.subtle.importKey('raw', b.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
const flux = async (b, F) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(F)).arrayBuffer());
async function chiffrer(t, k) {
  let b = new TextEncoder().encode(t), z = 0; if (window.CompressionStream) { b = await flux(b, new CompressionStream('gzip')); z = 1; }
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, b)), r = new Uint8Array(13 + c.length); r[0] = z; r.set(iv, 1); r.set(c, 13);
  let s = ''; for (let i = 0; i < r.length; i += 8192) s += String.fromCharCode(...r.subarray(i, i + 8192)); return btoa(s);
}
async function dechiffrer(s, k) {
  const r = Uint8Array.from(atob(s), c => c.charCodeAt(0)); let b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(1, 13) }, k, r.slice(13)));
  if (r[0]) b = await flux(b, new DecompressionStream('gzip')); return JSON.parse(new TextDecoder().decode(b));
}

let tCopie, enCours = false, reprise = false;
function prevoirCopie() { const c = regl.copie; if (!c || reprise) return; c.sale = Date.now(); regler('copie', c); clearTimeout(tCopie); tCopie = setTimeout(envoyerCopie, 45000); }
async function envoyerCopie(force) {
  const c = regl.copie; if (!c || enCours || (!c.sale && !force)) return; enCours = true; clearTimeout(tCopie);
  try {
    const k = await clesDe(c.code);
    for (let i = 0; i < 3; i++) {
      const vu = c.sale;
      try { const r = await rpc('sauver', { p_cle: k.adr, p_contenu: await chiffrer(contenuCopie(), k.k), p_version: c.version }, true); if (regl.copie !== c) return; Object.assign(c, { version: r.version, date: Date.now(), ko: '' }); if (c.sale === vu) c.sale = 0; await regler('copie', c); break; }
      catch (e) { // un autre téléphone a sauvegardé entre-temps : on réunit les deux listes puis on renvoie
        if (!/conflit/.test(e.message) || i > 1) throw e;
        const d = await rpc('reprendre', { p_cle: k.adr }, true); if (!d) throw e; reprise = true; try { await reprendreCopie(await dechiffrer(d.contenu, k.k), true); } finally { reprise = false; } c.version = d.version; if (['accueil', 'liste', 'agenda'].includes(route()[0])) rendre(true);
      }
    }
  } catch (e) { if (regl.copie === c) { c.ko = /taille/.test(e.message) ? 'taille' : /plein|limite/.test(e.message) ? 'plein' : 'reseau'; await regler('copie', c); } if (force) throw e; }
  finally { enCours = false; if (route()[0] === 'reglages' && $('#etatcopie')) $('#etatcopie').textContent = etatCopie(); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) envoyerCopie(); });
const etatCopie = () => { const c = regl.copie; return (c.date ? `Dernière sauvegarde ${ilya(c.date)}.` : 'Pas encore de sauvegarde.') + (c.ko === 'taille' ? ' Ta liste est devenue trop grande pour la sauvegarde en ligne, utilise la copie dans un fichier.' : c.ko === 'plein' ? ' Le serveur est plein pour le moment, l’appli réessaiera.' : c.ko ? ' La dernière tentative a échoué, l’appli réessaiera.' : ''); };
const blocCopie = () => regl.copie ? `<p id="etatcopie">${etatCopie()}</p><div class="duobtn"><button class="btn" data-a="voircode">Voir mon code</button><button class="btn" data-a="copiemaintenant">Sauvegarder maintenant</button></div><button class="btn large" style="margin-top:10px" data-a="arretcopie">Arrêter la sauvegarde en ligne</button>`
  : `<p>Ta liste se sauvegarde toute seule. Si tu changes de téléphone, un code te rend tout. Elle est chiffrée : personne d’autre ne peut la lire.</p><div class="duobtn"><button class="btn plein" data-a="activecopie">Activer</button><button class="btn" data-a="jaicode">J’ai déjà un code</button></div>`;
const feuilleCode = neuf => feuille(`<h2>${neuf ? 'Sauvegarde activée' : 'Ton code'}</h2><p class="doux">Garde ce code ailleurs que sur ce téléphone. Sans lui, la liste ne peut pas être récupérée, même par nous. Ne le donne à personne.</p><p class="codec">${lisible(regl.copie.code)}</p><button class="btn plein" data-a="envoicode">${ic('envoi')}Me l’envoyer</button><button class="btn" data-a="fermer">C’est noté</button>`);
Object.assign(A, {
  activecopie: async () => { toast('Première sauvegarde'); regl.copie = { code: nouveauCode(), version: 0, date: 0, sale: 1, ko: '' }; try { await envoyerCopie(true); } catch (e) { await regler('copie', null); throw e; } rendre(true); feuilleCode(true); },
  voircode: () => feuilleCode(),
  envoicode: () => envoyerTexte(`Mon code de sauvegarde Yuzu : ${lisible(regl.copie.code)}`),
  copiemaintenant: async () => { toast('Sauvegarde en cours'); await envoyerCopie(true); rendre(true); toast('Liste sauvegardée'); },
  jaicode: () => { feuille(`<h2>Récupérer ma liste</h2><p class="doux" style="margin-bottom:14px">Entre le code de 16 caractères donné par ton ancien téléphone. Ce qui est déjà sur celui-ci est gardé.</p><input class="champ" id="codec" maxlength="24" placeholder="XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code de sauvegarde"><button class="btn plein" data-a="recupere">Récupérer</button>`); $('#codec').focus(); },
  recupere: async () => {
    const code = $('#codec').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (code.length !== 16) return toast('Le code a 16 caractères');
    toast('Recherche de ta liste'); const k = await clesDe(code), d = await rpc('reprendre', { p_cle: k.adr }, true); if (!d) return toast('Aucune sauvegarde avec ce code. Vérifie-le.');
    const n = await reprendreCopie(await dechiffrer(d.contenu, k.k), true); await regler('copie', { code, version: d.version, date: +new Date(d.maj), sale: Date.now(), ko: '' }); ferme(); rendre(true); toast(pl(n, 'titre récupéré', 'titres récupérés')); envoyerCopie();
  },
  arretcopie: () => feuille('<h2>Arrêter la sauvegarde ?</h2><p class="doux">La copie en ligne est effacée et ton code ne marchera plus. Ta liste reste sur ce téléphone.</p><button class="btn plein" data-a="arretcopie2">Arrêter et effacer</button><button class="btn" data-a="fermer">Garder la sauvegarde</button>'),
  arretcopie2: async () => { const k = await clesDe(regl.copie.code); await rpc('oublier', { p_cle: k.adr }, true); clearTimeout(tCopie); await regler('copie', null); ferme(); rendre(true); toast('La copie en ligne est effacée'); }
});
