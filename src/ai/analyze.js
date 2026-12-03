import { TEMPLATES } from '../data/templates.js';
// Real pixel analysis on a 64x64 downscale. These are simple heuristics, NOT a neural network.
export function analyze(img) {
  const s = 64, t = document.createElement('canvas'); t.width = t.height = s;
  const c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(img, 0, 0, s, s);
  const d = c.getImageData(0, 0, s, s).data, L = [], bk = {}, e = [0, 0, 0];
  for (let i = 0; i < s * s; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; L.push(.3 * r + .59 * g + .11 * b);
    const k = (r >> 6) + ',' + (g >> 6) + ',' + (b >> 6); bk[k] = (bk[k] || 0) + 1;
  }
  const m = L.reduce((a, b) => a + b) / L.length, sd = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length);
  for (let y = 0; y < s - 1; y++) for (let x = 0; x < s - 1; x++) { const i = y * s + x; e[Math.min(2, x * 3 / s | 0)] += Math.abs(L[i] - L[i + 1]) + Math.abs(L[i] - L[i + s]); }
  const subj = e[0] > e[2] * 1.25 ? 'l' : e[2] > e[0] * 1.25 ? 'r' : 'c';
  const top = Object.entries(bk).sort((a, b) => b[1] - a[1])[0][0].split(',').map(v => v * 64 + 32);
  return { lum: m, sd, subj, color: `rgb(${top})`, landscape: img.width > img.height };
}
export function recommend(A, seed = 0, n = 6) {
  const want = A.subj === 'l' ? 'r' : A.subj === 'r' ? 'l' : 'b';
  return TEMPLATES.map(t => {
    let s = Math.random() * (1 + seed * 2);
    if (t.side === want) s += 3;
    if (A.subj === 'c' && (t.side === 't' || t.side === 'b')) s += 1.5;
    if (A.lum < 90 && t.color === '#ffffff') s += 1;
    if (A.lum > 170 && !t.caps) s += .5;
    if (A.sd < 35 && t.category.startsWith('Minimal')) s += 2;
    return [s, t];
  }).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
