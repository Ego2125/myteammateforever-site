/* Emblèmes des badges : dessins originaux de Reliure, un par badge */
'use strict';
const DESSINS = (() => {
  const W = '#fff6e6', K = '#1d2025', c = (x, y, r = 0, f = W, w = 13, h = 18) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="${f}" stroke="${K}" stroke-width="1.3" transform="rotate(${r} ${x} ${y})"/>`;
  const et = (x, y, r, f = '#f2c14e') => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; p += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; } return `<path d="${p}z" fill="${f}" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`; };
  const P = (d, f = W, s = 1.3) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round"/>`, T = (d, s = W, w = 2.4) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, R = (x, y, r, f = W, s = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${s}"/>`, B = (x, y, w, h, f = W, r = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="1.3"/>`;
  const X = (t, y, s) => `<text x="24" y="${y}" text-anchor="middle" font-family="Bricolage,Fig,sans-serif" font-weight="800" font-size="${s}" fill="${W}" stroke="${K}" stroke-width="2.6" paint-order="stroke">${t}</text>`;
  const coq = (x, y, k = 1, f = '#cfe3f2') => `<g transform="translate(${x} ${y}) scale(${k})">${B(-9, -13, 18, 26, f, 2.5)}${B(-6.5, -10.5, 13, 5, '#c8374d', 1)}${B(-6, -3, 12, 13.500, W, 1)}</g>`;
  /* [couleur claire, couleur foncée, forme, dessin] ; formes : r rond, h hexagone, e écu, o octogone, l losange */
  const L = {
    n1: ['#6fb7d8', '#255e80', 'r', c(24, 25, 0, W, 16, 22) + et(24, 25, 5.5)],
    n10: ['#6fb7d8', '#255e80', 'r', c(19, 25, -12, '#cfe3f2', 14, 20) + c(28, 25, 10, W, 14, 20) + R(28, 25, 3.2, '#f2c14e')],
    n100: ['#5fa6d6', '#1f4f7d', 'r', c(16.500, 26, -22, '#a9cbe3') + c(31.500, 26, 22, '#a9cbe3') + c(24, 23.500, 0, W, 14, 20) + et(24, 23.500, 4.5)],
    n500: ['#4f8fd0', '#1c3f73', 'r', c(19, 19, -5) + c(24, 17.500, 0, '#cfe3f2') + c(29, 19, 5) + P('M12 24h24l-2 12H14z', '#c98b4a') + B(20, 28, 8, 3.5, '#f2c14e')],
    n1000: ['#4a7ad0', '#1b2f6e', 'r', P('M24 10 38 18H10z', '#f2c14e') + [14, 21.500, 29].map((x) => B(x, 20, 5, 12)).join('') + B(11, 33, 26, 4, '#cfe3f2')],
    m50: ['#7cc490', '#2a6b47', 'h', R(24, 24, 11.500, '#1e4a33') + P('M24 12.500a11.500 11.500 0 0 1 0 23z', '#f2c14e') + T('M24 9v30', W, 1.8)],
    s1: ['#5fb87c', '#215c3c', 'h', B(13, 12, 22, 24, '#c8374d', 3) + B(13, 12, 5, 24, '#8b1c2b', 2) + T('m22 24 3.500 4 6-8.500', W, 3)],
    s5: ['#46a878', '#174d3a', 'h', ['#c8374d', '#e39a3b', '#f2dc6b', '#4f8fd0', '#8d5fb8'].map((f, i) => B(11.500 + i * 5.100, 13 + (i % 2) * 2, 4.700, 22 - (i % 2) * 2, f, 1)).join('') + T('M10 36.500h28', W, 2)],
    k151: ['#e2705b', '#8a2330', 'e', X('151', 29.500, 15) + T('M15 35h18', '#f2c14e', 2.4) + et(24, 11.500, 4)],
    j100: ['#e0a63f', '#8c4e16', 'e', P('M24 9l7 6H17z', '#c8374d') + P('M24 14l9 7H15z', '#c8374d') + P('M24 20l11 8H13z', '#c8374d') + B(18, 28, 12, 8) + B(22, 30.500, 4, 5.500, '#5b2b12', .5)],
    d300: ['#d8655f', '#6f1d3c', 'e', P('M24 17c-4-3-8-3-12-2v17c4-1 8-1 12 2 4-3 8-3 12-2V15c-4-1-8-1-12 2z') + T('M24 17v17', K, 1.300) + T('M15.500 20h5M15.500 24h5M27.500 20h5M27.500 24h5', '#c8374d', 1.700)],
    v10: ['#d9b36a', '#75501d', 'l', P('M16 11h16M16 37h16', W, 3.4) + P('M17.500 12.500h13c0 6-5 8-5 11.500s5 5.500 5 11.500h-13c0-6 5-8 5-11.500s-5-5.500-5-11.500z', '#e8f1f6') + P('M19.500 35c0-3.500 3-5 4.500-6.500 1.500 1.500 4.500 3 4.500 6.500z', '#f2c14e', .8) + P('M21 18h6l-3 4z', '#f2c14e', .8)],
    jp10: ['#e8e2d6', '#a9a08f', 'l', P('M12 19l12-6 12 6v13l-12 6-12-6z', '#c98b4a') + P('M12 19l12 6 12-6M24 25v13', 'none') + R(18, 28.500, 3.600, '#c8374d', 1)],
    g1: ['#9aa7b5', '#434e5c', 'o', coq(24, 24, .95) + R(24, 27.500, 2.6, '#f2c14e', 1)],
    p1: ['#8fd0d6', '#245f6e', 'o', P('M17 14h14l6 7-13 15L11 21z', '#d8f4f7') + T('M11 21h26M17 14l3.500 7L24 36l3.500-15L31 14M24 14l-3.500 7M24 14l3.500 7', '#2f7f8d', 1.200)],
    p10: ['#54b3c4', '#173f5b', 'o', T('M14 13c-5 7-4 17 5 23M34 13c5 7 4 17-5 23', '#f2c14e', 3) + P('M19 17h10l4 5-9 10-9-10z', '#d8f4f7') + T('M15 22h18M19 17l5 15 5-15', '#2f7f8d', 1.200)],
    r5: ['#a883d6', '#46266f', 'r', T('M29 29l8 8', '#c98b4a', 5) + R(21.500, 21.500, 10, '#e9defa', 2.4) + et(21.500, 21.500, 6)],
    t11: ['#59606b', '#23272e', 'r', ['#e8604c', '#4f8fd0', '#5fb87c', '#f2dc6b', '#a883d6', '#c98b4a', '#3b4048', '#b9c2cc', '#ee9ac0', '#e0a63f', '#f4efe4'].map((f, i) => { const a = i / 11 * 2 * Math.PI - Math.PI / 2; return R((24 + 11 * Math.cos(a)).toFixed(1), (24 + 11 * Math.sin(a)).toFixed(1), 2.900, f, 1); }).join('') + et(24, 24, 5)],
    jb: ['#ea9a5c', '#8e3f1c', 'r', c(26.500, 23.500, 0, W, 18, 26) + B(20.500, 13.500, 12, 9, '#6fb7d8', 1) + c(14.500, 31.500, 0, '#f2c14e', 7, 10) + T('M21 27h11M21 31h7', '#b9a98f', 1.600)],
    to: ['#f0c95a', '#94600f', 'e', B(19.500, 18, 9, 16, '#c8374d', 1) + B(11.500, 23, 8, 11, '#cfe3f2', 1) + B(28.500, 26, 8, 8, '#c98b4a', 1) + et(24, 12, 4.500, W)],
    pg: ['#8b93a0', '#363c46', 'h', [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => B(13.500 + x * 7.300, 11 + y * 9, 6.300, 8, ['#c8374d', '#f2c14e', '#6fb7d8', '#5fb87c', W, '#a883d6', '#e39a3b', '#4f8fd0', '#ee9ac0'][y * 3 + x], 1))).join('')],
    e1: ['#58b8a6', '#1c5a55', 'r', c(17, 21, -8) + c(31, 27, 8, '#f2c14e') + T('M24 12c6-1 10 1 12 6m0 0 1-5m-1 5-4.500-2M24 36c-6 1-10-1-12-6m0 0-1 5m1-5 4.500 2', W, 2.300)],
    e100: ['#e6b84c', '#83520f', 'l', R(24, 24, 11.500, '#f8d978', 1.600) + R(24, 24, 8.500, '#eebc42', 1) + T('M28 19.500a5.500 5.500 0 1 0 0 9M17.500 22.600h7.500M17.500 25.600h6.500', '#6b430c', 2)],
    e1k: ['#e0a93a', '#74430c', 'l', [36, 31.500, 27, 22.500, 18].map((y, i) => `<ellipse cx="${24 + (i % 2 ? 1.300 : -1)}" cy="${y}" rx="10" ry="4" fill="${i % 2 ? '#f8d978' : '#eebc42'}" stroke="${K}" stroke-width="1.300"/>`).join('') + et(23, 17.800, 3, W)],
    e10k: ['#c9a34a', '#4d3411', 'o', B(11, 11, 26, 26, '#59606b', 4) + R(24, 24, 9, '#b9c2cc', 1.600) + T('M24 24V17.500M24 24l5.600 3.300M24 24l-5.600 3.300', K, 2.200) + R(24, 24, 2.400, '#f2c14e', 1) + B(34, 15, 4, 4, '#f2c14e', 1) + B(34, 29, 4, 4, '#f2c14e', 1)],
  };
  const F = { r: '<circle cx="24" cy="24" r="22"', h: '<path d="M24 1.500 43.500 12.700v22.600L24 46.500 4.500 35.300V12.700z"', e: '<path d="M5 5c7 1 13-1 19-3.500C30 4 36 6 43 5c1 18-3 33-19 41.500C8 38 4 23 5 5z"', o: '<path d="M15 2h18l13 13v18L33 46H15L2 33V15z"', l: '<path d="M24 .8 47.200 24 24 47.200.8 24z"' };
  return Object.fromEntries(Object.entries(L).map(([k, [a, b, f, d]]) => [k, (t) => `<svg class="emb" viewBox="-1 -1 50 50" width="${t}" height="${t}" aria-hidden="true"><defs><linearGradient id="e-${k}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${F[f]} fill="url(#e-${k})" stroke="#f0d9a6" stroke-width="1.800" stroke-linejoin="round"/><g${f === 'l' ? ' transform="translate(4.800 4.800) scale(.8)"' : f === 'r' ? '' : ' transform="translate(1.900 1.900) scale(.92)"'}>${d}</g></svg>`]));
})();
{ const av = VUES.badges; VUES.badges = () => { let i = 0; return av().replace(/<span class="md"([^>]*)><i>[\s\S]*?<\/i><\/span>/g, (_, s) => { const b = BADGES[i++]; s = s.replace(/--r:([\d.]+)deg/, (m, n) => `--p:${(n / 3.6).toFixed(1)}%`); return `<span class="md2 ${S.badges[b[0]] ? '' : 'non'}"${s}>${DESSINS[b[0]](78)}${S.badges[b[0]] ? '' : '<span class="jb0"></span>'}</span>`; }); }; }
/* à la célébration : l'emblème gagné */
{ const av = fete; fete = (t, s, h) => { if (!h && /^(Badge débloqué|\d+ badges débloqués)$/.test(t)) { const j = jour(), N = BADGES.filter(([i, n]) => t === 'Badge débloqué' ? String(s).split(' et ').includes(n) : S.badges[i] === j).slice(-3); if (N.length) h = `<span class="trio">${N.map(([i]) => DESSINS[i](78)).join('')}</span>`; } av(t, s, h); }; }
/* les derniers badges sur le profil de dresseur */
{ const av = VUES.dresseur; VUES.dresseur = () => { const L = BADGES.filter(([i]) => S.badges[i]).sort((a, b) => (S.badges[a[0]] < S.badges[b[0]] ? 1 : -1)); return L.length ? av().replace(/<a class="b l" href="#\/badges"[\s\S]*?<\/a>/, (m) => `<a class="ebs" href="#/badges" aria-label="Voir mes badges">${L.slice(0, 5).map(([i]) => DESSINS[i](48)).join('')}</a>${m}`) : av(); }; }
