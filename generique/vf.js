'use strict';
// Voix françaises : lues dans la section « Distribution » de Wikipédia FR (et AniList pour les animés)
const VF = (() => {
  const W = 'https://fr.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&';
  const WD = 'https://www.wikidata.org/w/api.php?format=json&origin=*&';

  const nettoie = t => t.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '')
    .replace(/'{2,}/g, '').replace(/&nbsp;|{{nbsp}}/gi, ' ').replace(/{{(Jr|Sr)\.?}}/gi, '$1.').replace(/{{V([FQO])}}/gi, 'V$1').replace(/{{Dr\|([^{}|]*)}}/gi, 'Dr $1').replace(/{{Langue\|[^{}|]*\|([^{}]*)}}/gi, '$1');
  // {{Lien|fr=Nom|…}} et [[Page|Nom]] → texte affiché
  const nu = t => t.replace(/{{Lien\s*\|([^{}]*)}}/gi, (_, p) => (p.match(/texte\s*=\s*([^|]+)/i) || p.match(/fr\s*=\s*([^|]+)/i) || [, p.split('|').find(y => !y.includes('=')) || (p.match(/trad\s*=\s*([^|]+)/i) || [, ''])[1]])[1].trim())
    .replace(/{{[^{}]*}}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const lien = t => { const m = t.match(/\[\[([^\]|#]+)/); return m ? m[1].trim() : ''; };
  // coupe au premier « : » qui n'est ni dans un lien, ni dans un modèle, ni entre parenthèses
  function coupe(l) {
    let p = 0;
    for (let i = 0; i < l.length; i++) {
      const c = l[i];
      if ('[{('.includes(c)) p++; else if (']})'.includes(c)) p = Math.max(0, p - 1);
      else if (c === ':' && !p && /\s/.test(l[i - 1] || ' ')) return [l.slice(0, i), l.slice(i + 1)];
    }
    return null;
  }
  function doublage(avant) {
    const m = avant.match(/{{Doublage\s*\|([^{}]*)}}/i);
    if (m) {
      const p = {}; m[1].replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').split('|').forEach(x => { const i = x.indexOf('='); if (i > 0) p[x.slice(0, i).trim().toUpperCase()] = x.slice(i + 1).trim(); });
      if (!p.VF) return null;
      const seul = !/ puis | et |\/|,|\(/.test(p.VF);
      return { vf: p.VF, lien: p.VF_LIEN ? (/^non$/i.test(p.VF_LIEN) ? '' : p.VF_LIEN) : seul ? p.VF : '' };
    }
    const q = avant.replace(/<\/?small>/gi, '').match(/\(\s*(?:voix\s*:\s*)?VF(?:\s*(?:et|\/|&)\s*VQ)?\s*:\s*([\s\S]*)\)\s*$/i);
    if (!q) return null;
    const v = q[1].split(/\s*[;,–-]?\s*VQ\s*:/)[0];
    const n = nu(v); return { vf: n, lien: / puis | et |\/|,|\(/.test(n) ? '' : lien(v) }; // plusieurs voix : pas de photo, pour ne pas en montrer une au hasard
  }
  const morceaux = r => norm(r.replace(/\((voice|voix)\)/gi, '').replace(/[()/,;]| et | dit | alias /gi, '§').replace(/§/g, ' zzz '))
    .split('zzz').map(x => x.trim().replace(/^(le|la|les|l|un|une|the) /, '')).filter(x => x.length > 1);

  function analyse(wiki) {
    const directs = [], vo = [], vf = []; let mode = 'direct';
    for (const brut of nettoie(wiki).split('\n')) {
      const h = brut.match(/^=+\s*(.*?)\s*=+\s*$/);
      if (h) {
        const t = norm(h[1]);
        mode = /quebec|canad/.test(t) ? 'non' : /(voix|version|doublage|distribution) (francais|fran)/.test(t) ? 'vf'
          : /(voix|version|distribution) (original|anglais|american|japon|vo)/.test(t) ? 'vo' : 'direct';
        continue;
      }
      if (!/^\*/.test(brut) || mode === 'non') continue;
      const l = brut.replace(/^\*+\s*/, ''), c = coupe(l); if (!c) continue;
      const nom = nu(c[0].replace(/<small>[\s\S]*?<\/small>/gi, '')).replace(/\s*\((VF|VO)[\s\S]*$/, '').trim(), role = nu(c[1]).replace(/\s*\((saisons?|invité|récurrent|principal)[^)]*\)/gi, '').trim();
      if (!nom || nom.length > 60 || !role) continue;
      if (mode === 'vf') { if (!/additionnel|supplementaire/.test(norm(role))) vf.push({ vf: nom, lien: / et |,|\//.test(nom) ? '' : lien(c[0]), role }); }
      else if (mode === 'vo') vo.push({ nom, role });
      else { const d = doublage(c[0]); if (d) directs.push({ nom, role, lvo: lien(c[0].split(/{{Doublage|<small>/i)[0]), ...d }); }
    }
    return { directs, vo, vf };
  }

  // Associe chaque acteur VO de l'API à sa voix française
  function assemble(cast, a) {
    const parNom = new Map(a.directs.map(x => [norm(x.nom), x])), voNom = new Map(a.vo.map(x => [norm(x.nom), x])), pris = new Set();
    const parRole = m => a.vf.find(x => morceaux(x.role).some(p => m.includes(p)))
      || a.vf.find(x => !pris.has(x) && morceaux(x.role).some(p => p.length > 3 && m.some(q => q.length > 3 && (` ${p} `.includes(` ${q} `) || ` ${q} `.includes(` ${p} `)))));
    const lignes = cast.map(c => {
      const d = parNom.get(norm(c.n)); let v = d;
      if (!v && a.vf.length) v = parRole([...morceaux(c.r || ''), ...morceaux((voNom.get(norm(c.n)) || { role: '' }).role)]);
      if (v) pris.add(v);
      return { ...c, vf: v ? v.vf : '', lien: v ? v.lien : '' };
    });
    // Doublés sur Wikipédia mais absents de l'API
    a.directs.filter(x => !pris.has(x)).slice(0, 25).forEach(x => lignes.push({ n: x.nom, r: x.role, img: '', lvo: x.lvo, vf: x.vf, lien: x.lien }));
    return lignes;
  }

  // Fiches de personnages d'animés : {{doublage japonais|VO|VF}}, ou « voix japonaise : X, voix française : Y »
  function ferme2(t, i) { let p = 0; for (let j = i; j < t.length - 1; j++) { const d = t.substr(j, 2); if (d === '{{') { p++; j++; } else if (d === '}}') { p--; j++; if (!p) return j + 1; } } return -1; }
  function parties(t) { const r = ['']; let p = 0; for (let i = 0; i < t.length; i++) { const d = t.substr(i, 2); if (d === '{{' || d === '[[') { p++; r[r.length - 1] += d; i++; } else if (d === '}}' || d === ']]') { p--; r[r.length - 1] += d; i++; } else if (t[i] === '|' && !p) r.push(''); else r[r.length - 1] += t[i]; } return r; }
  const perso = t => {
    let x = t.replace(/^[;:*=\s]+|[=\s]+$/g, '').replace(/{{(?:Ancre|petit)\|[^{}]*}}/gi, ''); const i = x.search(/{{(japonais|nihongo|langue)/i);
    if (i >= 0 && i < 4) { const f = ferme2(x, i); if (f > 0) { const q = parties(x.slice(i + 2, f - 2)); x = /langue/i.test(q[0]) ? q[2] || '' : q[1] || ''; } }
    return nu(x.replace(/<small>[\s\S]*?<\/small>/gi, '')).split(/ \/ | alias |\(/)[0].replace(/[«»:]/g, '').trim();
  };
  function animes(wiki) {
    const r = []; let nom = '';
    const propre = y => nu(y.replace(/<small>[\s\S]*?<\/small>/gi, '').replace(/{{petit\|[^{}]*}}/gi, '')).replace(/\s*\([^)]*\)/g, '').replace(/\s+,/g, ',').replace(/^[\s:,;–-]+|[\s:,;.–-]+$/g, '');
    for (const l of nettoie(wiki).replace(/{{Abrd\|(V[OF])\|[^{}]*}}/gi, '$1').replace(/\[\[Doublage\|([^\]]*)\]\]/gi, '$1').split('\n')) {
      const i = l.search(/{{doublage japonais/i); let vo = '', vf = '';
      if (i >= 0) {
        const f = ferme2(l, i); if (f < 0) continue;
        const q = parties(l.slice(i + 2, f - 2)).slice(1).filter(x => !/^\s*\w+\s*=/.test(x)); vo = q[0] || ''; vf = q[1] || '';
        const s = l.slice(f).match(/(?:VF|voix fran[çc]aises?)[^:]{0,14}:\s*(.+?)(?:\)?\s*$|\.\s|;)/i); if (!vf.trim() && s) vf = s[1];
        if (i > 3 && /^[;*=:]/.test(l)) nom = perso(l.slice(0, i)) || nom;
      } else {
        const m = l.match(/(?:\bVO|voix (?:originale|japonaise)s?|seiy[uū])[^:]{0,14}:\s*(.+?)[\s,;.(]*(?:\bVF|voix fran[çc]aises?)[^:]{0,14}:\s*(.+?)(?:\)?\s*$|\.\s|;|}})/i);
        if (m) { vo = m[1]; vf = m[2]; } else { if (/^(;|=+[^=])/.test(l)) nom = perso(l) || nom; continue; }
      }
      const f = propre(vf); if (!f || f.length > 90) continue;
      r.push({ nom: propre(vo).split(/, | puis | et |\s*;\s*/)[0], tous: propre(vo).split(/, | puis | et |\s*;\s*/), lvo: lien(vo), role: nom, vf: f, lien: / puis | et |,|\//.test(f) ? '' : lien(vf) });
    }
    return r;
  }
  function fusion(lignes, a) {
    const vo = new Map(), pr = new Map(), pris = new Set(); a.forEach(x => { x.tous.forEach(n => n && !vo.has(cle(n)) && vo.set(cle(n), x)); if (x.role && !pr.has(cle(x.role))) pr.set(cle(x.role), x); });
    const plus = [];
    lignes.forEach(l => { const x = pr.get(cle(l.r || '')) || vo.get(cle(l.n)); if (x) { pris.add(x); if (!l.vf) { l.vf = x.vf; l.lien = x.lien; } l.lvo ||= x.lvo; } });
    const roles = new Set(lignes.map(l => cle(l.r || '')));
    a.forEach(x => { if (!pris.has(x) && x.nom && x.role && !roles.has(cle(x.role)) && plus.length < 30) { roles.add(cle(x.role)); plus.push({ n: x.nom, r: x.role, img: '', lvo: x.lvo, vf: x.vf, lien: x.lien }); } });
    return [...lignes, ...plus];
  }
  const texteDe = async t => { const p = (await json(W + 'action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&titles=' + encodeURIComponent(t))).query.pages[0]; return p.revisions ? p.revisions[0].slots.main.content : ''; };
  async function listePersos(wiki, f) {
    const m = wiki.match(/((?:Liste des p|P)ersonnages d(?:e |u |es |')[^|\]}{#\n]{2,80})/); if (m) { const t = await texteDe(m[1].trim()); if (t) return t; }
    for (const n of new Set([f.t, f.ot].map(x => String(x || '').split(':')[0].trim()).filter(x => norm(x).length > 2))) {
      const l = (await json(W + 'action=query&list=search&srlimit=3&srprop=&srsearch=' + encodeURIComponent(`intitle:"${n.replace(/"/g, '')}" intitle:personnages`))).query.search[0]; if (l) return texteDe(l.title);
    }
    return '';
  }

  async function page(f) {
    let q = f.wd;
    if (!q && f.imdb) q = ((await json(WD + 'action=query&list=search&srsearch=' + encodeURIComponent('haswbstatement:P345=' + f.imdb))).query.search[0] || {}).title;
    if (!q) return '';
    const e = (await json(WD + 'action=wbgetentities&props=sitelinks&sitefilter=frwiki&ids=' + encodeURIComponent(q))).entities[q];
    return e && e.sitelinks && e.sitelinks.frwiki ? e.sitelinks.frwiki.title : '';
  }
  async function photos(titres) {
    const r = {}; titres = [...new Set(titres.filter(Boolean))]; if (!titres.length) return r;
    if (titres.length > 50) return Object.assign(await photos(titres.slice(0, 50)), await photos(titres.slice(50)));
    const q = (await json(W + 'action=query&prop=pageimages&piprop=thumbnail&pithumbsize=250&pilimit=50&redirects=1&titles=' + encodeURIComponent(titres.join('|')))).query;
    const img = {}; (q.pages || []).forEach(p => { if (p.thumbnail) img[p.title] = p.thumbnail.source; });
    const vers = {}; [...(q.normalized || []), ...(q.redirects || [])].forEach(x => vers[x.from] = x.to);
    titres.forEach(t => { let x = t, n = 0; while (vers[x] && n++ < 4) x = vers[x]; if (img[x]) r[t] = img[x]; });
    return r;
  }
  async function anilist(titre, annee) {
    const query = 'query($q:String){Page(perPage:6){media(search:$q,type:ANIME){seasonYear title{romaji english native} characters(sort:[ROLE,RELEVANCE],perPage:25){edges{node{name{full}} jp:voiceActors(language:JAPANESE){name{full} image{large}} fr:voiceActors(language:FRENCH){name{full} image{large} siteUrl}}}}}}';
    const d = await json('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables: { q: titre } }) });
    const nt = norm(titre), nomme = m => [m.title.romaji, m.title.english, m.title.native].some(x => x && (x === titre || (nt && norm(x) === nt)));
    const l = d.data.Page.media.filter(m => nomme(m) || (annee && m.seasonYear && Math.abs(m.seasonYear - annee) < 2)), m = l.find(nomme) || l[0];
    if (!m) return [];
    return m.characters.edges.map(e => ({ r: e.node.name.full, jp: e.jp[0], fr: e.fr[0] }));
  }
  const cle = n => norm(n).split(' ').sort().join(' ');

  // Rend { lignes, resume, page }
  async function pour(f) {
    let lignes = f.cast.map(c => ({ ...c, vf: '', lien: '' })), resume = '', titre = '', rate = false, wiki = '';
    try {
      titre = await page(f);
      if (titre) {
        const p = (await json(W + 'action=query&prop=revisions|extracts&rvprop=content&rvslots=main&exintro=1&explaintext=1&redirects=1&titles=' + encodeURIComponent(titre))).query.pages[0];
        resume = (p.extract || '').trim();
        wiki = p.revisions[0].slots.main.content; lignes = assemble(f.cast, analyse(wiki));
      }
    } catch { rate = true; }
    if (f.kind === 'anime' && lignes.filter(x => x.vf).length < 4) try {
      lignes = fusion(lignes, animes(wiki));
      if (lignes.filter(x => x.vf).length < 4) lignes = fusion(lignes, animes(await listePersos(wiki, f)));
    } catch { rate = true; }
    if (f.kind === 'anime' && !lignes.some(x => x.vf)) try {
      const a = await anilist(f.ot || f.t, +f.annee);
      const parJp = new Map(a.filter(x => x.jp).map(x => [cle(x.jp.name.full), x])), parR = new Map(a.map(x => [cle(x.r), x]));
      let n = 0;
      lignes.forEach(l => { const x = parR.get(cle(l.r || '')) || parJp.get(cle(l.n)); if (x && x.fr && !l.vf) { l.vf = x.fr.name.full; l.vimg = x.fr.image.large; l.url = x.fr.siteUrl; n++; } });
      if (!n && a.some(x => x.fr)) lignes = a.filter(x => x.jp).map(x => ({ n: x.jp.name.full, img: x.jp.image.large, r: x.r, vf: x.fr ? x.fr.name.full : '', vimg: x.fr ? x.fr.image.large : '', url: x.fr ? x.fr.siteUrl : '' }));
    } catch { rate = true; }
    lignes = lignes.slice(0, 60);
    try { const ph = await photos([...lignes.filter(l => !l.vimg).map(l => l.lien), ...lignes.filter(l => !l.img).map(l => l.lvo)]); lignes.forEach(l => { if (!l.vimg && ph[l.lien]) l.vimg = ph[l.lien]; if (!l.img && ph[l.lvo]) l.img = ph[l.lvo]; }); } catch {}
    lignes.forEach(l => { if (/^(elle|lui)[ -]m[eê]me$/i.test(l.vf)) { l.vf = l.n; l.vimg = l.img; } });
    if (regl.cle) await Promise.all(lignes.filter(l => l.vf && !l.vimg && !/ puis | et |\/|\(/.test(l.vf)).slice(0, 20).map(async l => { l.vimg = await Tmdb.photo(l.vf).catch(() => ''); }));
    if (rate && !titre && !lignes.some(l => l.vf)) throw Error('voix indisponibles');
    return { lignes, resume, page: titre };
  }
  // Tous les rôles d'un comédien, lus dans la section « Doublage » de sa page
  function roles(wiki) {
    const r = []; let niv = 0, cat = 'film', acteur = '', lienA = '';
    const w = wiki.replace(/'''/g, '').replace(/''(\d{4}(?:-\d{4})?|\[\[[^\]]*\|\d{4}\]\])''/g, '$1').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '');
    for (const l of w.split('\n')) {
      const h = l.match(/^(=+)\s*(.*?)\s*=+\s*$/);
      if (h) {
        const t = norm(nu(h[2])), n = h[1].length; acteur = '';
        if (!niv) { if (/doublage|voxographie/.test(t)) niv = n; else continue; } else if (n <= niv && !/doublage|voxographie/.test(t)) { niv = 0; continue; }
        if (/jeu/.test(t)) cat = 'jeu'; else if (/anim|oav|manga/.test(t)) cat = 'anim'; else if (/serie|emission|feuilleton/.test(t)) cat = 'serie'; else if (/film|cinema/.test(t)) cat = 'film'; else if (/livre|audio|radio|publicit|documentaire|parc|web/.test(t)) cat = 'autre';
        continue;
      }
      const m = l.match(/^(\*+)\s*(.*)$/); if (!niv || !m) continue;
      const x = m[2], t = x.match(/''([\s\S]+?)''/);
      if (!t) { if (/dans\s*:?\s*$/.test(x)) { acteur = nu(nettoie(x)).replace(/\s*dans\s*:?\s*$/, ''); lienA = lien(x); } continue; }
      if (m[1].length === 1) acteur = lienA = '';
      const av = nu(nettoie(x.slice(0, t.index))), ap = nettoie(x.slice(t.index + t[0].length)), an = (av + ' ' + nu(ap.split(' : ')[0])).match(/\b(19|20)\d\d(?:\s*[-–]\s*(19|20)\d\d)?/), c = coupe(ap);
      let role = c ? c[1].replace(/<small>[\s\S]*?<\/small>/gi, '').trim() : '', vo = acteur, lv = lienA;
      if (!acteur) { const q = role.match(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/); if (q) { vo = nu(q[1]).replace(/\s*\([^)]*\)$/, ''); lv = lien(q[1]); role = role.slice(0, q.index); } }
      const titre = nu(nettoie(t[1])); if (!titre) continue;
      const net = y => y.replace(/^[\s?]+$|^voix$/i, '').replace(/^[\s/]+/, '').trim();
      r.push({ t: titre, an: an ? an[0].replace(/\s*[-–]\s*/, '-') : '', cat, r: net(nu(role)), vo: net(vo), lvo: lv });
    }
    return r;
  }
  // Fiche d'un comédien : { n, img, intro, page, roles, habituels }
  async function comedien(titre) {
    const p = (await json(W + 'action=query&prop=revisions|extracts|pageimages&piprop=thumbnail&pithumbsize=500&rvprop=content&rvslots=main&exintro=1&explaintext=1&redirects=1&titles=' + encodeURIComponent(titre))).query.pages[0];
    if (!p || !p.revisions) throw Error('page absente');
    const rs = roles(p.revisions[0].slots.main.content), par = new Map();
    rs.forEach(x => { if (x.vo && x.cat !== 'anim' && x.cat !== 'jeu') { const k = norm(x.vo), y = par.get(k) || { n: x.vo, lien: x.lvo, titres: new Set() }; y.titres.add(x.t); y.lien ||= x.lvo; par.set(k, y); } });
    const hab = [...par.values()].filter(x => x.titres.size > 1).sort((a, b) => b.titres.size - a.titres.size).slice(0, 15).map(x => ({ n: x.n, lien: x.lien, nb: x.titres.size }));
    const ph = await photos(hab.map(x => x.lien)).catch(() => ({})); hab.forEach(x => x.img = ph[x.lien] || '');
    return { n: p.title.replace(/\s*\([^)]*\)$/, ''), img: p.thumbnail ? p.thumbnail.source : '', intro: (p.extract || '').trim(), url: 'https://fr.wikipedia.org/wiki/' + encodeURIComponent(p.title), roles: rs, hab };
  }
  async function comedienAni(id) {
    const query = 'query($id:Int){Staff(id:$id){name{full} image{large} siteUrl characterMedia(perPage:50,sort:POPULARITY_DESC){edges{characters{name{full}} node{type title{romaji english} startDate{year}}}}}}';
    const s = (await json('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables: { id: +id } }) })).data.Staff;
    return { n: s.name.full, img: s.image.large, intro: '', url: s.siteUrl, hab: [], roles: s.characterMedia.edges.map(e => ({ t: e.node.title.romaji, t2: e.node.title.english || '', an: String(e.node.startDate.year || ''), cat: 'anim', r: e.characters.filter(Boolean).map(c => c.name.full).join(' / '), vo: '', lvo: '' })) };
  }
  // Recherche de comédiens de doublage par nom
  async function cherche(q) {
    const m = norm(q); if (m.length < 3) return [];
    const l = (await json(W + 'action=query&list=search&srlimit=8&srprop=&srsearch=' + encodeURIComponent(m.split(' ').map(x => 'intitle:' + x + '*').join(' ') + ' incategory:"Acteur français de doublage|Actrice française de doublage"'))).query.search.map(x => x.title), ph = await photos(l);
    return l.map(t => ({ t, n: t.replace(/\s*\([^)]*\)$/, ''), img: ph[t] || '' }));
  }
  return { analyse, assemble, animes, fusion, pour, roles, comedien, comedienAni, cherche };
})();
