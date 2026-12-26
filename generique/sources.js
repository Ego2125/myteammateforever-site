'use strict';
/* Fiche commune : { id, kind: serie|film|anime|animation, tv, t, ot, poster, back, annee, date, genres, resume, duree, fini, statut, langue, imdb, wd,
   eps: [{ s, e, t, d, r }], cast: [{ n, r, img, id }], equipe: [{ n, job, img, id }] }  — id : z169 (TVmaze), t1396 (série TMDB), f27205 (film TMDB) */
const Maze = (() => {
  const A = 'https://api.tvmaze.com';
  const G = { Drama: 'Drame', Comedy: 'Comédie', Crime: 'Policier', Adventure: 'Aventure', Horror: 'Horreur', Mystery: 'Mystère', Romance: 'Romance', 'Science-Fiction': 'Science-fiction', Fantasy: 'Fantastique', Supernatural: 'Surnaturel', Family: 'Famille', War: 'Guerre', History: 'Histoire', Music: 'Musique', Medical: 'Médical', Legal: 'Judiciaire', Children: 'Jeunesse', Espionage: 'Espionnage', Anime: 'Animé' };
  const im = (o, g) => o ? (g ? o.original : o.medium) : '';
  const kind = s => (s.genres || []).includes('Anime') || (s.type === 'Animation' && s.language === 'Japanese') ? 'anime' : s.type === 'Animation' ? 'animation' : 'serie';
  const court = s => ({ id: 'z' + s.id, kind: kind(s), tv: true, t: s.name, poster: im(s.image), annee: (s.premiered || '').slice(0, 4), poids: s.weight || 0 });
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
    async personne(id) {
      const p = await json(`${A}/people/${id.slice(1)}?embed=castcredits`), l = (p._embedded.castcredits || []).slice(0, 24);
      const s = await Promise.all(l.map(c => json(c._links.show.href).then(court).catch(() => null)));
      return { n: p.name, img: im(p.image, 1), ne: p.birthday || '', mort: p.deathday || '', titres: uniq(s.filter(Boolean)).sort((a, b) => b.poids - a.poids) };
    }
  };
})();

const Tmdb = (() => {
  const A = 'https://api.themoviedb.org/3', I = 'https://image.tmdb.org/t/p/';
  const im = (p, t) => p ? I + t + p : '';
  function get(ch, p = {}, cle = regl.cle) {
    const u = new URL(A + ch), o = {}; u.searchParams.set('language', 'fr-FR');
    for (const k in p) u.searchParams.set(k, p[k]);
    if (cle.length > 60) o.headers = { Authorization: 'Bearer ' + cle }; else u.searchParams.set('api_key', cle);
    return json(u, o);
  }
  const kind = (x, tv) => { const g = x.genre_ids || (x.genres || []).map(y => y.id); return g.includes(16) ? (x.original_language === 'ja' ? 'anime' : 'animation') : tv ? 'serie' : 'film'; };
  const court = (x, tv) => ({ id: (tv ? 't' : 'f') + x.id, kind: kind(x, tv), tv, t: tv ? x.name : x.title, poster: im(x.poster_path, 'w342'), annee: ((tv ? x.first_air_date : x.release_date) || '').slice(0, 4), poids: x.popularity || 0 });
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
    const f = (...l) => [...new Map(l.flat().filter(Boolean).sort((a, b) => a.display_priority - b.display_priority).map(x => [x.provider_id, { id: x.provider_id, n: x.provider_name, img: im(x.logo_path, 'w92') }])).values()];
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
    return { ...court(x, tv), ot: tv ? x.original_name : x.original_title, posterG: im(x.poster_path, 'w780'), back: im(x.backdrop_path, 'w1280'), date: (tv ? x.first_air_date : x.release_date) || '', genres: (x.genres || []).map(g => g.name), resume: x.overview || '',
      duree: tv ? (x.episode_run_time || [])[0] || 0 : x.runtime || 0, fini: tv ? ['Ended', 'Canceled'].includes(x.status) : true, statut: tv ? S[x.status] || '' : '', chaine: tv ? (x.networks || []).map(y => y.name).join(', ') : '', langue: x.original_language, imdb: x.external_ids.imdb_id || '', wd: x.external_ids.wikidata_id || '', eps,
      cast: (cr.cast || []).slice(0, 40).map(c => ({ n: c.name, r: (c.roles ? c.roles.map(r => r.character).filter(Boolean).slice(0, 2).join(' / ') : c.character || '').replace(/\s*\((voice|voix)\)/gi, ''), img: im(c.profile_path, 'w185'), id: 't' + c.id })), equipe: equipe(cr.crew, x.created_by),
      ou: ou((((x['watch/providers'] || {}).results || {}).FR) || null), bande: bande((x.videos || {}).results || []), similaires: ((x.recommendations || {}).results || []).filter(y => y.poster_path && y.media_type !== 'person').slice(0, 18).map(y => court(y, y.media_type ? y.media_type === 'tv' : tv)) };
  }
  const liste = (r, tv) => r.results.map(x => court(x, tv)).filter(x => x.poster);
  return {
    fiche,
    cherche: async q => (await get('/search/multi', { query: q })).results.filter(x => x.media_type !== 'person').map(x => court(x, x.media_type === 'tv')),
    async vitrine() {
      const FR = { region: 'FR' }, q = (...a) => get(...a).catch(() => ({ results: [] }));
      const [s, f, a, b, d] = await Promise.all([get('/trending/tv/week'), q('/movie/now_playing', FR), q('/discover/tv', { with_genres: 16, with_original_language: 'ja', sort_by: 'popularity.desc', 'air_date.gte': dansJours(-60) }), q('/movie/upcoming', FR), q('/discover/movie', { with_genres: 16, sort_by: 'popularity.desc' })]);
      const prevu = b.results.filter(x => x.release_date > auj()).sort((x, y) => x.release_date < y.release_date ? -1 : 1);
      return [['Séries du moment', liste(s, true).filter(x => x.kind === 'serie')], ['Au cinéma', liste(f, false)], ['Animés du moment', liste(a, true)], ['Bientôt au cinéma', liste({ results: prevu }, false)], ['Films d’animation', liste(d, false)]].filter(x => x[1].length);
    },
    async personne(id) {
      const p = await get('/person/' + id.slice(1), { append_to_response: 'combined_credits' }), c = p.combined_credits, v = new Map();
      [...c.cast, ...c.crew.filter(x => /Director|Composer|Creator|Music/.test(x.job))].filter(x => x.poster_path).sort((a, b) => b.vote_count - a.vote_count).forEach(x => { const y = court(x, x.media_type === 'tv'); if (!v.has(y.id)) v.set(y.id, y); });
      return { n: p.name, img: im(p.profile_path, 'h632'), ne: p.birthday || '', mort: p.deathday || '', titres: [...v.values()].slice(0, 60) };
    },
    async photo(nom) { const l = (await get('/search/person', { query: nom })).results.filter(p => norm(p.name) === norm(nom)); return l.length === 1 ? im(l[0].profile_path, 'w185') : ''; },
    essai: cle => get('/configuration', {}, cle),
    async depuisImdb(imdb) { const r = (await get('/find/' + encodeURIComponent(imdb), { external_source: 'imdb_id' })).tv_results[0]; return r ? 't' + r.id : ''; }
  };
})();

const src = id => id[0] === 'z' ? Maze : Tmdb;
const catalogue = () => regl.cle ? Tmdb : Maze;
const ficheDe = (id, h = 12) => garde('fiche2:' + id, h, () => src(id).fiche(id));
const voixDe = f => garde('voix4:' + f.id + (regl.cle ? 'k' : ''), 24 * 14, () => VF.pour(f));
