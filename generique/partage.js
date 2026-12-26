'use strict';
// Image du bilan à partager (1080 × 1350)
const chargeImg = u => new Promise(ok => { if (!u) return ok(null); const i = new Image(), t = setTimeout(() => ok(null), 5000); i.crossOrigin = 'anonymous'; i.onload = () => { clearTimeout(t); ok(i); }; i.onerror = () => { clearTimeout(t); ok(null); }; i.src = u + (u.includes('?') ? '&' : '?') + 'p=1'; });
async function imageBilan(an, b) {
  await Promise.all(['700 90px Affiche', '600 40px Affiche', '400 34px Barlow', '600 34px Barlow'].map(f => document.fonts.load(f)));
  const c = document.createElement('canvas'), L = 1080, H = 1350, g = c.getContext('2d'); c.width = L; c.height = H;
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim(), T = (t, x, y, f, col = '#fff', al = 'left', mx) => { g.font = f; g.fillStyle = col; g.textAlign = al; let s = String(t); if (mx) while (g.measureText(s).width > mx && s.length > 2) s = s.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; g.fillText(s, x, y); return g.measureText(s).width; };
  const boite = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  g.fillStyle = '#0b3b47'; g.fillRect(0, 0, L, H); g.fillStyle = '#072d37'; g.fillRect(0, H - 110, L, 110);
  const nom = regl.compte ? regl.compte.pseudo : '';
  T(nom ? `L’année ${an} de ${nom}` : `Mon année ${an}`, 70, 130, '700 68px Affiche', '#fff', 'left', L - 140);
  const hh = Math.round(b.mn / 60), w = T(hh || b.mn, 66, 345, '700 230px Affiche', acc); T(hh ? 'heures' : 'minutes', 66 + w + 24, 345, '700 80px Affiche'); T(`${pl(b.ep, 'épisode')} et ${pl(b.films, 'film')}`, 70, 410, '400 38px Barlow', '#b3cdd3');
  // Affiches des 3 titres principaux
  const top = b.titres.slice(0, 3), im = await Promise.all(top.map(x => chargeImg(x.m.poster))), pw = 292, ph = 438, y0 = 470;
  top.forEach((x, i) => {
    const X = 70 + i * (pw + 32); g.save(); boite(X, y0, pw, ph, 18); g.clip(); g.fillStyle = '#1a6071'; g.fillRect(X, y0, pw, ph);
    if (im[i]) { const r = Math.max(pw / im[i].width, ph / im[i].height); g.drawImage(im[i], X + (pw - im[i].width * r) / 2, y0 + (ph - im[i].height * r) / 2, im[i].width * r, im[i].height * r); }
    else { const m = x.m.t.split(' '); let l = '', y = y0 + 70; g.font = '700 46px Affiche'; for (const k of m) { if (l && g.measureText(l + ' ' + k).width > pw - 50) { T(l, X + 25, y, '700 46px Affiche', '#fff', 'left', pw - 50); l = k; y += 52; } else l = l ? l + ' ' + k : k; } T(l, X + 25, y, '700 46px Affiche', '#fff', 'left', pw - 50); }
    g.restore(); T(x.m.t, X, y0 + ph + 48, '600 38px Affiche', '#fff', 'left', pw); T(x.mn < 60 ? x.mn + ' min' : pl(Math.round(x.mn / 60), 'heure'), X, y0 + ph + 88, '400 30px Barlow', '#b3cdd3');
  });
  // La voix de l'année, face au genre préféré
  let y = 1080; const v = b.voix[0], ge = b.genres[0];
  if (v) { const vi = await chargeImg(v.img); g.save(); g.beginPath(); g.arc(135, y + 62, 65, 0, 7); g.clip(); g.fillStyle = '#1a6071'; g.fillRect(70, y - 3, 130, 130); if (vi) { const r = Math.max(130 / vi.width, 130 / vi.height); g.drawImage(vi, 135 - vi.width * r / 2, y - 3, vi.width * r, vi.height * r); } else T(initiales(v.n), 135, y + 80, '700 52px Affiche', '#fff', 'center'); g.restore(); T('La voix de mon année', 226, y + 45, '400 32px Barlow', '#b3cdd3'); T(v.n, 226, y + 92, '700 50px Affiche', '#fff', 'left', 400); }
  if (ge) { const X = v ? 680 : 70; T('Mon genre', X, y + 45, '400 32px Barlow', '#b3cdd3'); T(ge[0], X, y + 92, '700 50px Affiche', '#fff', 'left', 330); }
  g.strokeStyle = acc; g.lineWidth = 8; g.beginPath(); g.moveTo(95, H - 55); g.lineTo(140, H - 55); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(90, H - 55, 20, 0, 7); g.fill(); g.fillStyle = acc; g.beginPath(); g.arc(140, H - 55, 20, 0, 7); g.fill();
  T('Générique', 180, H - 40, '700 44px Affiche'); T('myteammateforever.com', L - 70, H - 42, '400 28px Barlow', '#b3cdd3', 'right');
  return c;
}
A.partagebilan = async d => {
  toast('Création de l’image'); const b = await bilan(+d.v, regl.bloc), c = await imageBilan(+d.v, b), n = `mon-annee-${d.v}.png`;
  if (Natif && Natif.partager) { $('#toast').hidden = true; return Natif.partager(n, c.toDataURL('image/png').split(',')[1]); }
  const f = new File([await new Promise(o => c.toBlob(o, 'image/png'))], n, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { $('#toast').hidden = true; return navigator.share({ files: [f] }).catch(() => {}); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = n; a.click(); toast('Image enregistrée');
};
