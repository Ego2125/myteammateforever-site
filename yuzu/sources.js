'use strict';
/* Fiche commune : { id, kind: serie|film|anime|animation, tv, t, ot, poster, back, annee, date, genres, resume, duree, fini, statut, langue, imdb, wd,
   eps: [{ s, e, t, d, r }], cast: [{ n, r, img, id }], equipe: [{ n, job, img, id }] }  — id : z169 (TVmaze), t1396 (série TMDB), f27205 (film TMDB) */
const Maze = (() => {
  const A = 'https://api.tvmaze.com';
  const G = { Drama: 'Drame', Comedy: 'Comédie', Crime: 'Policier', Adventure: 'Aventure', Horror: 'Horreur', Mystery: 'Mystère', Romance: 'Romance', 'Science-Fiction': 'Science-fiction', Fantasy: 'Fantastique', Supernatural: 'Surnaturel', Family: 'Famille', War: 'Guerre', History: 'Histoire', Music: 'Musique', Medical: 'Médical', Legal: 'Judiciaire', Children: 'Jeunesse', Espionage: 'Espionnage', Anime: 'Animé' };
  const im = (o, g) => o ? (g ? o.original : o.medium) : '';
  const kind = s => (s.genres || []).includes('Anime') || (s.type === 'Animation' && s.language === 'Japanese') ? 'anime' : s.type === 'Animation' ? 'animation' : 'serie';
  // Le catalogue marque certains titres « Adult » ; pour les animés, on regarde aussi le résumé
  const adulte = s => (s.genres || []).includes('Adult') || /animefesta|comicfesta|deregula\.com|cf-anime|af-original/i.test([(s.webChannel || {}).name, (s.network || {}).name, s.officialSite].join(' ')) || (s.type === 'Animation' && /hentai|ecchi|\blewd|pervert|erotic|libido|aphrodisiac|nympho/i.test(s.summary || ''));
  const court = s => ({ ...(adulte(s) ? { ad: true } : {}), id: 'z' + s.id, kind: kind(s), tv: true, t: s.name, poster: im(s.image), annee: (s.premiered || '').slice(0, 4), poids: s.weight || 0, gz: s.genres || [], mn: s.averageRuntime || s.runtime || 0, ch: (s.webChannel || s.network || {}).name || '', lg: ({ Japanese: 'jp', French: 'fr', Korean: 'kr', Spanish: 'es', Italian: 'it', German: 'de' })[s.language] || '' });
  const JOB = [[/^Creator$|^Developer$/, 'Création'], [/^Director$|Series Director|^Chief Director$/, 'Réalisation'], [/^Music$|Composer|^Original Music/, 'Musique']];
  async function fiche(id) {
    const s = await json(`${A}/shows/${id.slice(1)}?embed[]=episodes&embed[]=cast&embed[]=crew`), x = s._embedded || {}, vus = new Set(), eq = [];
    for (const c of x.crew || []) { const j = JOB.find(([r]) => r.test(c.type)); if (j && !vus.has(j[1] + c.person.id)) { vus.add(j[1] + c.person.id); eq.push({ n: c.person.name, job: j[1], img: im(c.person.image), id: 'z' + c.person.id }); } }
    return { ...court(s), ot: s.name, posterG: im(s.image, 1), back: '', date: s.premiered || '', genres: (s.genres || []).map(g => G[g] || g), resume: texte(s.summary), langueResume: 'en', duree: s.averageRuntime || s.runtime || 0,
      fini: s.status === 'Ended', statut: s.status === 'Ended' ? 'Terminée' : s.status === 'Running' ? 'En cours' : 'À venir', chaine: (s.webChannel || s.network || {}).name || '', langue: s.language || '', imdb: (s.externals || {}).imdb || '',
      eps: (x.episodes || []).filter(e => e.number).map(e => ({ s: e.season, e: e.number, t: e.name, d: e.airstamp ? jourDe(new Date(e.airstamp)) : e.airdate || '', r: e.runtime || 0 })),
      cast: (x.cast || []).map(c => ({ n: c.person.name, r: c.character.name, img: im(c.person.image) || im(c.character.image), id: 'z' + c.person.id })), equipe: eq };
  }
  const uniq = l => [...new Map(l.map(x => [x.id, x])).values()];
  return {
    fiche, court, genres: s => (s.genres || []).map(g => G[g] || g),
    cherche: async q => (await json(`${A}/search/shows?q=${encodeURIComponent(q)}`)).map(x => court(x.show)),
    // Nouveautés des 3 derniers jours : fictions et animés dans les langues courantes, les plus suivis d'abord
    async vitrine() {
      const LG = ['English', 'French', 'Japanese', 'Korean', 'Spanish', 'Italian', 'German'], j = [0, -1, -2].map(dansJours), q = u => json(A + u).catch(() => []);
      const [pop, ...r] = await Promise.all([q('/shows?page=0'), ...j.map(d => q('/schedule/web?date=' + d)), ...j.map(d => q('/schedule?country=US&date=' + d)), ...['FR', 'GB', 'JP'].map(c => q(`/schedule?country=${c}&date=${j[0]}`))]);
      if (!pop.length && !r.some(x => x.length)) throw Error('catalogue indisponible');
      const bon = s => s && s.image && ['Scripted', 'Animation'].includes(s.type) && LG.includes(s.language), tri = l => uniq(l.filter(bon).map(court)).sort((a, b) => b.poids - a.poids);
      const n = tri(r.flat().map(e => e.show || (e._embedded || {}).show)), p = tri(pop), k = (l, ...t) => l.filter(x => t.includes(x.kind)).slice(0, 20);
      return [['Nouveaux épisodes de séries', k(n, 'serie')], ['Nouveaux épisodes d’animés', k(n, 'anime')], ['Séries cultes', k(p, 'serie')], ['Dessins animés', k([...n, ...p], 'animation')]].filter(x => x[1].length);
    },
    // Catégories : l'index TVmaze (250 séries par page) est lu par paquets, puis gardé un mois
    async categorie(type, g, n, tri) {
      if (type === 'film') return { l: [], fin: true };
      const LG = ['English', 'French', 'Japanese', 'Korean', 'Spanish', 'Italian', 'German'], p1 = [0, 1, 2, 3, 6, 11, 61, 165, 174, 186];
      // Le plus grand numéro parmi les nouveautés du jour donne la fin du catalogue
      const vit = await garde('vitrine6:z' + auj(), 12, () => this.vitrine()).catch(() => []), fin = Math.max(300, ...vit.flatMap(x => x[1]).map(x => Math.floor(+x.id.slice(1) / 250)));
      const bas = [...Array(fin + 1).keys()].reverse(), r0 = bas.filter(i => !p1.includes(i)), mil = Math.ceil(r0.length / 2), mixte = r0.slice(0, mil).flatMap((x, i) => [x, r0[r0.length - 1 - i]]).filter((x, i, l) => l.indexOf(x) === i);
      const ordre = tri === 'recent' ? bas : [...p1, ...mixte], pages = ordre.slice(n * 8, n * 8 + 8);
      const lire1 = i => garde('index5:' + i, i > fin - 12 ? 48 : 24 * 30, () => json(`${A}/shows?page=${i}`).catch(e => { if (e.code === 404) return []; throw e; }).then(l => l.filter(s => s.image && s.weight >= 40 && ['Scripted', 'Animation'].includes(s.type) && LG.includes(s.language)).map(s => ({ ...court(s), g: s.genres || [] })))).catch(() => null);
      const r = await Promise.all(pages.map(lire1)); // TVmaze limite les demandes : on repasse une fois sur celles qui ont échoué
      if (r.some(x => !x)) { await new Promise(o => setTimeout(o, 4000)); for (let k = 0; k < r.length; k++) r[k] ||= await lire1(pages[k]); }
      if (pages.length && r.every(x => !x)) throw Error('catalogue indisponible');
      return { l: uniq(r.filter(Boolean).flat()).filter(x => x.kind === type && (!g || g.maze.some(k => x.g.includes(k)))).sort((a, b) => b.poids - a.poids), fin: (n + 1) * 8 >= ordre.length };
    },
    // Une page de l'index (250 séries), gardée un mois
    page: i => garde('index5:' + i, 24 * 30, () => json(`${A}/shows?page=${i}`).then(l => l.filter(s => s.image && s.weight >= 40 && ['Scripted', 'Animation'].includes(s.type) && ['English', 'French', 'Japanese', 'Korean', 'Spanish', 'Italian', 'German'].includes(s.language)).map(s => ({ ...court(s), g: s.genres || [] })))),
    async personne(id) {
      const p = await json(`${A}/people/${id.slice(1)}?embed[]=castcredits&embed[]=crewcredits&embed[]=guestcastcredits`), x = p._embedded || {}, m = new Map();
      const J = [[/Music|Composer|Theme/, 'musique'], [/Director$/, 'real'], [/Creator|Developer/, 'creation'], [/Writer|Story|Script|Screenplay/, 'scen'], [/Producer|Showrunner/, 'prod']];
      const pose = (h, t, c) => { const k = 'z' + h.split('/').pop(), y = m.get(k) || { id: k, t, tv: true, kind: 'serie', annee: '', poster: '', poids: 0, c: [] }; if (c && !y.c.some(z => z.c === c)) y.c.push({ c, r: '' }); m.set(k, y); };
      (x.castcredits || []).forEach(c => pose(c._links.show.href, c._links.show.name || '', c.voice ? 'voix' : 'acteur'));
      (x.crewcredits || []).forEach(c => { const j = J.find(([r]) => r.test(c.type)); if (j) pose(c._links.show.href, c._links.show.name || '', j[1]); });
      const l = [...m.values()];
      await Promise.all(l.slice(0, 16).map(y => json(`${A}/shows/${y.id.slice(1)}`).then(s => Object.assign(y, court(s), { c: y.c })).catch(() => {})));
      const w = await Wiki.personne(p.name, p.birthday || '').catch(() => null);
      return { n: p.name, img: im(p.image, 1) || (w && w.img) || '', ne: p.birthday || '', mort: p.deathday || '', lieu: '', bio: w ? w.bio : '', credits: Wiki.fusion(l.filter(y => y.t), w ? w.credits : []) };
    }
  };
})();

const Tmdb = (() => {
  const A = 'https://api.themoviedb.org/3', I = 'https://image.tmdb.org/t/p/';
  const im = (p, t) => p ? I + t + p : '';
  // Noms écrits en japonais, coréen… : on prend leur version en lettres latines
  const LAT = /^[\p{Script=Latin}\p{M}\s.'’\-]+$/u, enLat = p => /[a-zà-ÿ]/i.test(p.name) ? p.name : (p.also_known_as || []).find(x => LAT.test(x) && /^\S{2,} \S{2,}( \S+)?$/.test(x.trim())) || p.name;
  const latins = l => Promise.all(l.filter(x => x.id && !/[a-zà-ÿ]/i.test(x.n)).slice(0, 24).map(x => garde('lat2:' + x.id, 24 * 60, () => get('/person/' + x.id.slice(1)).then(enLat)).then(n => { x.n = n; }).catch(() => {})));
  const soiFr = (r, g) => r.replace(/\b(self|himself|herself)\b/gi, g === 1 ? 'Elle-même' : 'Lui-même').replace(/\(archive footage\)/gi, '(images d’archives)').replace(/\bnarrator\b/gi, 'narration').replace(/^\(images d’archives\)$/, 'Images d’archives');
  function get(ch, p = {}, cle = regl.cle) {
    // Sans clé personnelle, on passe par le relais du serveur, qui garde la clé commune
    const u = new URL(cle ? A + ch : SERVEUR.url + '/functions/v1/generique-tmdb' + ch), o = {}; u.searchParams.set('language', 'fr-FR');
    for (const k in p) u.searchParams.set(k, p[k]);
    if (cle.length > 60) o.headers = { Authorization: 'Bearer ' + cle }; else if (cle) u.searchParams.set('api_key', cle);
    return json(u, o);
  }
  const kind = (x, tv) => { const g = x.genre_ids || (x.genres || []).map(y => y.id); return g.includes(16) ? (x.original_language === 'ja' ? 'anime' : 'animation') : tv ? 'serie' : 'film'; };
  const adulte = x => x.adult === true || ((x.genre_ids || (x.genres || []).map(y => y.id)).includes(16) && /hentai|ecchi|érotique|erotic|pervers|\blewd|lubrique|libido/i.test(x.overview || ''));
  const court = (x, tv) => ({ ...(adulte(x) ? { ad: true } : {}), id: (tv ? 't' : 'f') + x.id, kind: kind(x, tv), tv, t: tv ? x.name : x.title, poster: im(x.poster_path, 'w342'), annee: ((tv ? x.first_air_date : x.release_date) || '').slice(0, 4), poids: x.popularity || 0, gz: x.genre_ids || (x.genres || []).map(g => g.id), o: (tv ? x.original_name : x.original_title) || '', lg: ({ ja: 'jp', ko: 'kr', fr: 'fr', es: 'es', it: 'it', de: 'de' })[x.original_language] || '' });
  function equipe(crew, crea) {
    const J = { Director: 'Réalisation', 'Series Director': 'Réalisation', 'Original Music Composer': 'Musique', Music: 'Musique', Screenplay: 'Scénario', Writer: 'Scénario' }, r = (crea || []).map(p => ({ n: p.name, job: 'Création', img: im(p.profile_path, 'w185'), id: 't' + p.id })), n = {};
    for (const p of crew || []) for (const j of new Set((p.jobs ? p.jobs.map(y => y.job) : [p.job]).map(y => J[y]).filter(Boolean))) {
      n[j] = (n[j] || 0) + 1; if (n[j] > (j === 'Scénario' ? 3 : 4) || r.some(q => q.id === 't' + p.id && q.job === j)) continue;
      r.push({ n: p.name, job: j, img: im(p.profile_path, 'w185'), id: 't' + p.id });
    }
    const o = ['Réalisation', 'Création', 'Musique', 'Scénario']; return r.sort((a, b) => o.indexOf(a.job) - o.indexOf(b.job));
  }
  // Plateformes en France : { abo, louer, acheter } (données JustWatch)
  function ou(p) {
    if (!p) return { abo: [], louer: [], acheter: [] };
    const f = (...l) => { const r = new Map(); l.flat().filter(Boolean).sort((a, b) => a.display_priority - b.display_priority).forEach(x => { const n = x.provider_name.replace(/\s+(standard |basic )?with ads$/i, ''), k = norm(n); if (!r.has(k)) r.set(k, { id: x.provider_id, n, img: im(x.logo_path, 'w92') }); }); return [...r.values()]; };
    return { abo: f(p.flatrate, p.free, p.ads), louer: f(p.rent), acheter: f(p.buy) };
  }
  // Bande-annonce : la VF d'abord, puis la VO
  function bande(l) {
    const y = l.filter(v => v.site === 'YouTube' && /^[\w-]+$/.test(v.key) && ['Trailer', 'Teaser'].includes(v.type)), n = v => (v.iso_639_1 === 'fr' ? 4 : 0) + (v.type === 'Trailer' ? 2 : 0) + (v.official ? 1 : 0);
    const b = y.sort((a, c) => n(c) - n(a))[0]; return b ? { k: b.key, fr: b.iso_639_1 === 'fr' } : null;
  }
  async function fiche(id) {
    const tv = id[0] === 't', n = id.slice(1);
    const x = await get(`/${tv ? 'tv' : 'movie'}/${n}`, { include_video_language: 'fr,en', append_to_response: (tv ? 'external_ids,aggregate_credits' : 'external_ids,credits') + ',watch/providers,videos,recommendations' });
    let eps = [];
    if (tv) {
      const s = (x.seasons || []).map(y => y.season_number).filter(y => y > 0);
      for (let i = 0; i < s.length; i += 15) {
        const lot = s.slice(i, i + 15), r = await get(`/tv/${n}`, { append_to_response: lot.map(y => 'season/' + y).join(',') });
        lot.forEach(y => ((r['season/' + y] || {}).episodes || []).forEach(e => eps.push({ s: y, e: e.episode_number, t: e.name, d: e.air_date || '', r: e.runtime || 0 })));
      }
    }
    const cr = tv ? x.aggregate_credits : x.credits, S = { Ended: 'Terminée', Canceled: 'Annulée', 'Returning Series': 'En cours', 'In Production': 'En production', Planned: 'Prévue' };
    const dist = (cr.cast || []).slice(0, 40).map(c => ({ n: c.name, r: (c.roles ? [...new Set(c.roles.map(r => (r.character || '').replace(/\s*\((voice|voix)\)/gi, '').trim()).filter(Boolean))].slice(0, 2).join(' / ') : c.character || '').replace(/\s*\((voice|voix)\)/gi, ''), img: im(c.profile_path, 'w185'), id: 't' + c.id })), eqp = equipe(cr.crew, x.created_by);
    await latins([...dist, ...eqp]);
    return { ...court(x, tv), ot: tv ? x.original_name : x.original_title, posterG: im(x.poster_path, 'w780'), back: im(x.backdrop_path, 'w1280'), date: (tv ? x.first_air_date : x.release_date) || '', genres: genresFr((x.genres || []).map(g => g.name)), resume: x.overview || '',
      duree: tv ? (x.episode_run_time || [])[0] || 0 : x.runtime || 0, fini: tv ? ['Ended', 'Canceled'].includes(x.status) : true, statut: tv ? S[x.status] || '' : '', chaine: tv ? (x.networks || []).map(y => y.name).join(', ') : '', langue: x.original_language, imdb: x.external_ids.imdb_id || '', wd: x.external_ids.wikidata_id || '', eps,
      cast: dist, equipe: eqp,
      ou: ou((((x['watch/providers'] || {}).results || {}).FR) || null), bande: bande((x.videos || {}).results || []), similaires: ((x.recommendations || {}).results || []).filter(y => y.poster_path && y.media_type !== 'person').slice(0, 18).map(y => court(y, y.media_type ? y.media_type === 'tv' : tv)) };
  }
  const liste = (r, tv) => r.results.map(x => court(x, tv)).filter(x => x.poster && /[a-zà-ÿ0-9]/i.test(x.t)); // les titres jamais traduits, en japonais ou en coréen, ne sont pas mis en avant
  return {
    fiche,
    cherche: async q => (await get('/search/multi', { query: q })).results.filter(x => x.media_type !== 'person').map(x => court(x, x.media_type === 'tv')),
    async vitrine() {
      const FR = { region: 'FR' }, q = (...a) => get(...a).catch(() => ({ results: [] }));
      const [s, f, a, b, d] = await Promise.all([get('/trending/tv/week'), q('/movie/now_playing', FR), q('/discover/tv', { with_genres: 16, with_original_language: 'ja', sort_by: 'popularity.desc', 'air_date.gte': dansJours(-60) }), q('/movie/upcoming', FR), q('/discover/movie', { with_genres: 16, sort_by: 'popularity.desc' })]);
      const prevu = b.results.filter(x => x.release_date > auj()).sort((x, y) => x.release_date < y.release_date ? -1 : 1);
      return [['Séries du moment', liste(s, true).filter(x => x.kind === 'serie')], ['Au cinéma', liste(f, false)], ['Animés du moment', liste(a, true)], ['Bientôt au cinéma', liste({ results: prevu }, false)], ['Films d’animation', liste(d, false)]].filter(x => x[1].length);
    },
    async categorie(type, g, n) {
      const dessin = type === 'anime' || type === 'animation', q = async (tv, gg) => (await get(tv ? '/discover/tv' : '/discover/movie', { sort_by: 'popularity.desc', page: n + 1, ...([dessin && 16, gg].filter(Boolean).length ? { with_genres: [dessin && 16, gg].filter(Boolean).join(',') } : {}), ...(type === 'anime' ? { with_original_language: 'ja' } : {}) })).results.filter(x => !(x.genre_ids || []).some(i => [10763, 10764, 10766, 10767].includes(i))).map(x => ({ ...court(x, tv), p: x.popularity || 0, d: (tv ? x.first_air_date : x.release_date) || '' })).filter(x => /[a-zà-ÿ0-9]/i.test(x.t));
      const r = await Promise.all([type !== 'film' && (!g || g.tv) ? q(true, g && g.tv) : [], type !== 'serie' && (!g || g.film) ? q(false, g && g.film) : []]);
      return { l: r.flat().filter(x => x.kind === type && x.poster).sort((a, b) => b.p - a.p), fin: !r.flat().length || n > 30 };
    },
    // Titres bien notés dans ces genres, d'une durée maximale donnée
    async decouvre(tv, g, T, abos = '') {
      const N = tv ? { ac: 10759, av: 10759, co: 35, dr: 18, po: 80, sf: 10765, fa: 10765, my: 9648, fm: 10751, hi: 10768, we: 37 } : { ac: 28, av: 12, co: 35, dr: 18, po: 80, sf: 878, fa: 14, ho: 27, th: 53, my: 9648, ro: 10749, fm: 10751, hi: 36, mu: 10402, we: 37 }, ids = [...new Set(g.map(x => N[x]).filter(Boolean))];
      const r = await Promise.all([1, 2].map(page => get(tv ? '/discover/tv' : '/discover/movie', { page, sort_by: 'popularity.desc', 'vote_average.gte': 6.8, 'vote_count.gte': tv ? 200 : 600, 'with_runtime.lte': T + 5, 'with_runtime.gte': tv ? 5 : Math.round(Math.min(T, 150) * .55), ...(ids.length ? { with_genres: ids.join('|') } : {}), ...(abos ? { with_watch_providers: abos, watch_region: 'FR', with_watch_monetization_types: 'flatrate|free|ads' } : {}) })));
      return liste({ results: r.flatMap(x => x.results).filter(x => !(x.genre_ids || []).some(i => [10763, 10764, 10766, 10767].includes(i))) }, tv).map(x => ({ ...x, mn: 0, max: T }));
    },
    async personne(id) {
      const p = await get('/person/' + id.slice(1), { append_to_response: 'combined_credits,external_ids' }), c = p.combined_credits || {}, v = new Map();
      const J = { Directing: x => /^(Director|Series Director|Co-Director)$/.test(x.job) ? 'real' : '', Sound: x => /Composer|^Music$|Theme|Songs|Score/.test(x.job) ? 'musique' : '', Writing: () => 'scen', Creator: () => 'creation', Production: x => /Producer|Showrunner/.test(x.job) ? 'prod' : '' };
      const pose = (x, r, t) => { if (!r) return; const y0 = court(x, x.media_type === 'tv'); if (!y0.t) return; const y = v.get(y0.id) || { ...y0, date: x.release_date || x.first_air_date || '', poids: (x.vote_count || 0), c: [] }, z = y.c.find(q => q.c === r); if (!z) y.c.push({ c: r, r: t || '' }); else if (t && !z.r) z.r = t; v.set(y.id, y); };
      (c.cast || []).forEach(x => { const r = (x.character || '').replace(/\s*\((voice|voix|uncredited|non crédité)\)/gi, ''), soi = /\b(self|himself|herself|lui-m[êe]me|elle-m[êe]me)\b|archive footage/i.test(r) || (x.genre_ids || []).some(g => [10763, 10767, 10764].includes(g)); pose(x, soi ? 'appar' : /\((voice|voix)\)/i.test(x.character || '') || (x.genre_ids || []).includes(16) ? 'voix' : 'acteur', r); });
      (c.crew || []).forEach(x => pose(x, x.job === 'Creator' ? 'creation' : x.department === 'Directing' ? J.Directing(x) : x.department === 'Sound' ? J.Sound(x) : x.department === 'Writing' ? 'scen' : x.department === 'Production' ? J.Production(x) : '', ''));
      let bio = p.biography || ''; if (!bio && p.external_ids && p.external_ids.wikidata_id) bio = await Wiki.bio(p.external_ids.wikidata_id).then(b => b.bio).catch(() => '');
      return { n: enLat(p), img: im(p.profile_path, 'h632'), ne: p.birthday || '', mort: p.deathday || '', lieu: p.place_of_birth || '', sexe: p.gender || 0, metier: ({ Acting: 'acteur', Directing: 'real', Sound: 'musique', Writing: 'scen', Production: 'prod', Creator: 'creation' })[p.known_for_department] || '', bio, credits: [...v.values()].map(y => ({ ...y, c: y.c.map(q => ({ ...q, r: soiFr(q.r, p.gender) })) })) };
    },
    // Retrouve sur TMDB une personne venue de TVmaze : même nom, la plus connue
    async parNom(nom) { const l = (await get('/search/person', { query: nom })).results.filter(p => norm(p.name) === norm(nom)).sort((a, b) => b.popularity - a.popularity); return l[0] ? 't' + l[0].id : ''; },
    async photo(nom, t = 'w185') { const l = (await get('/search/person', { query: nom })).results.filter(p => norm(p.name) === norm(nom)); return l.length === 1 ? im(l[0].profile_path, t) : ''; },
    essai: cle => get('/configuration', {}, cle),
    async depuisImdb(imdb) { const r = (await get('/find/' + encodeURIComponent(imdb), { external_source: 'imdb_id' })).tv_results[0]; return r ? 't' + r.id : ''; }
  };
})();

// Wikidata et Wikipédia : œuvres d'une personne (films compris), sans clé
const Wiki = (() => {
  const W = 'https://www.wikidata.org/w/api.php?format=json&origin=*&', F = 'https://fr.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&';
  const P = [['P86', 'musique'], ['P57', 'real'], ['P161', 'acteur'], ['P725', 'voix'], ['P170', 'creation'], ['P58', 'scen'], ['P162', 'prod']];
  const cherche = (p, q, n) => json(W + `action=query&list=search&srprop=&srsort=incoming_links_desc&srlimit=${n}&srsearch=` + encodeURIComponent(`haswbstatement:${p}=${q} haswbstatement:P345`)).then(r => r.query);
  async function bio(q) {
    const e = (await json(W + 'action=wbgetentities&props=sitelinks&sitefilter=frwiki&ids=' + q)).entities[q], t = e.sitelinks && e.sitelinks.frwiki && e.sitelinks.frwiki.title; if (!t) return { bio: '', img: '' };
    const p = (await json(F + 'action=query&prop=extracts|pageimages&piprop=thumbnail&pithumbsize=500&exintro=1&explaintext=1&redirects=1&titles=' + encodeURIComponent(t))).query.pages[0];
    return { bio: (p.extract || '').trim(), img: p.thumbnail ? p.thumbnail.source : '' };
  }
  // Homonymes : date de naissance si on l'a, sinon celui qui a le plus d'œuvres
  async function qui(nom, ne) {
    const l = (await json(W + 'action=wbsearchentities&language=fr&uselang=fr&type=item&limit=7&search=' + encodeURIComponent(nom))).search.filter(x => norm(x.label) === norm(nom) || (x.aliases || []).some(a => norm(a) === norm(nom))).slice(0, 4);
    let b = null;
    for (const x of l) {
      if (ne) { const c = ((await json(W + `action=wbgetclaims&property=P569&entity=${x.id}`)).claims.P569 || [])[0], d = c && c.mainsnak.datavalue ? c.mainsnak.datavalue.value.time.slice(1, 11) : ''; if (d && d.slice(0, 4) !== ne.slice(0, 4)) continue; if (d === ne) return x.id; }
      const n = (await Promise.all(['P86', 'P57', 'P161', 'P725', 'P58'].map(p => cherche(p, x.id, 1).then(r => r.searchinfo.totalhits)))).reduce((a, c) => a + c, 0);
      if (n && (!b || n > b.n)) b = { id: x.id, n };
    }
    return b && b.id;
  }
  async function personne(nom, ne) {
    const q = await qui(nom, ne); if (!q) return null;
    const m = new Map(), r = await Promise.all(P.map(([p, c]) => cherche(p, q, c === 'prod' ? 100 : 250).then(x => [c, x.search]).catch(() => [c, []])));
    r.forEach(([c, l]) => l.forEach((x, i) => { const y = m.get(x.title) || { q: x.title, c: [], poids: 0 }; y.c.push({ c, r: '' }); y.poids = Math.max(y.poids, 1000 - i); m.set(x.title, y); }));
    const ids = [...m.keys()].slice(0, 500), lots = []; for (let i = 0; i < ids.length; i += 50) lots.push(ids.slice(i, i + 50));
    for (const lot of lots) {
      const e = (await json(W + 'action=wbgetentities&props=labels|descriptions&languages=fr|en&languagefallback=1&ids=' + lot.join('|'))).entities;
      lot.forEach(k => {
        const x = e[k] || {}, L = x.labels || {}, D = x.descriptions || {}, y = m.get(k), d = ((D.fr || {}).value || '') + ' ' + ((D.en || {}).value || '');
        y.t = (L.fr || L.en || {}).value || ''; y.t2 = (L.en || {}).value || ''; y.annee = (d.match(/\b(19|20)\d\d\b/) || [''])[0];
        y.tv = /s[ée]rie|series|t[ée]l[ée]vis|television|anime\b|feuilleton/i.test(d) && !/t[ée]l[ée]film|television film|film s[ée]rie|film series/i.test(d); y.kind = /anim/i.test(d) ? 'animation' : y.tv ? 'serie' : 'film'; y.poster = '';
        y.non = !y.t || /jeu vid[ée]o|video game|[ée]pisode|saison|season|album|chanson|song|soundtrack|bande originale/i.test(d);
      });
    }
    const b = await bio(q).catch(() => ({ bio: '', img: '' }));
    return { ...b, credits: ids.map(k => m.get(k)).filter(y => !y.non) };
  }
  function fusion(a, b) {
    const k = new Map(); a.forEach(x => k.set(norm(x.t) + x.tv, x)); const r = [...a];
    b.forEach(x => { const y = k.get(norm(x.t) + x.tv) || k.get(norm(x.t2) + x.tv); if (y) { x.c.forEach(c => { if (!y.c.some(z => z.c === c.c)) y.c.push(c); }); y.poids = Math.max(y.poids, x.poids); y.annee ||= x.annee; } else r.push(x); });
    return r;
  }
  // Films sans clé TMDB : numéro, puis fiche simple, tirés de Wikidata et Wikipédia
  const val = (e, p) => ((e.claims || {})[p] || []).map(c => c.mainsnak.datavalue && c.mainsnak.datavalue.value).filter(Boolean), an = e => val(e, 'P577').map(v => +v.time.slice(1, 5)), nomDe = e => { const L = e.labels || {}; return (L.fr || L.en || L.mul || {}).value || ''; };
  const entites = (ids, props) => json(W + `action=wbgetentities&props=${props}&languages=fr|en|mul&languagefallback=1&sitefilter=frwiki&ids=` + ids.join('|')).then(r => r.entities);
  async function idFilm(x) {
    const l = (await json(W + 'action=query&list=search&srprop=&srlimit=6&srsearch=' + encodeURIComponent(`${x.o || x.t} haswbstatement:P4947`))).query.search.map(y => y.title); if (!l.length) return '';
    const e = await entites(l, 'claims|labels'), ok = l.map(q => e[q]).filter(y => y && an(y).some(a => Math.abs(a - x.an) < 2)), nm = [norm(x.t), norm(x.o)], b = ok.find(y => Object.values(y.labels || {}).some(z => nm.includes(norm(z.value)))) || (ok.length === 1 ? ok[0] : null), n = b && val(b, 'P4947')[0]; return /^\d+$/.test(n || '') ? 'f' + n : '';
  }
  async function film(id) {
    const s = (await json(W + 'action=query&list=search&srprop=&srlimit=1&srsearch=' + encodeURIComponent('haswbstatement:P4947=' + id.slice(1)))).query.search[0]; if (!s) throw Error('film absent');
    const e = (await entites([s.title], 'claims|labels|sitelinks'))[s.title], dates = val(e, 'P577').map(v => v.time.slice(1, 11)).filter(d => !/-00/.test(d)).sort(), mn = val(e, 'P2047')[0], eq = [['P57', 'Réalisation'], ['P86', 'Musique'], ['P58', 'Scénario']].flatMap(([p, job]) => val(e, p).slice(0, 3).map(v => ({ q: v.id, job })));
    const nm = eq.length ? await entites([...new Set(eq.map(x => x.q))], 'labels') : {}, vo = await chargerV().then(() => VIV.id.get(id) || connu({ t: nomDe(e), o: '', an: Math.min(...an(e)), k: 'film', tv: false })).catch(() => null), lg = (val(e, 'P364')[0] || {}).id;
    return { id, kind: vo ? vo.k : 'film', tv: false, t: vo ? vo.t : nomDe(e), ot: '', poster: '', posterG: '', back: '', annee: String(Math.min(...an(e)) || (vo && vo.an) || '').replace('Infinity', ''), date: dates[0] || '', genres: vo ? vo.g.map(g => NG[g]) : [], resume: '', duree: vo ? vo.mn : mn ? Math.round(+mn.amount) || 0 : 0, fini: true, statut: '', chaine: '', langue: lg === 'Q150' ? 'fr' : lg === 'Q5287' ? 'ja' : '', imdb: val(e, 'P345')[0] || '', wd: s.title, eps: [], cast: [], equipe: eq.map(x => ({ n: nomDe(nm[x.q] || {}), job: x.job, img: '', id: '' })).filter(x => x.n), libre: true };
  }
  return { personne, bio, fusion, idFilm, film };
})();

const Libre = { fiche: id => Wiki.film(id) };
const src = id => id[0] === 'z' ? Maze : id[0] === 'f' && !tmdbOk() ? Libre : Tmdb;
const propre = l => regl.adultes ? l : l.filter(x => !x.ad);
const catalogue = () => tmdbOk() ? Tmdb : Maze;
const ficheDe = (id, h = 12) => garde('fiche4:' + id + (id[0] === 'f' && !tmdbOk() ? 'M' : ''), h, () => src(id).fiche(id));
const voixDe = f => garde('voix7:' + f.id + (tmdbOk() ? 'k' : ''), 24 * 14, () => VF.pour(f));
