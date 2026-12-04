export const SIZES = { story: [1080, 1920], post: [1080, 1350], square: [1080, 1080] };
export const FX = { Original: '', Warm: 'sepia(.3) saturate(1.2)', Cool: 'hue-rotate(12deg) saturate(.9)', 'Black & white': 'grayscale(1) contrast(1.1)', Vintage: 'sepia(.5) contrast(.92) brightness(1.05)', Moody: 'brightness(.82) contrast(1.25) saturate(.8)', Cinematic: 'contrast(1.15) saturate(1.1) hue-rotate(-8deg)' };
const CAN_FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
const PH = [['#f6c1a0', '#7a5c8f'], ['#a0c4d8', '#3d5a80'], ['#d9c3a0', '#6b4f3a'], ['#b7d7b0', '#35604a']];
const rng = seed => { let s = seed >>> 0; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
let noise;
function grain() {
  if (noise) return noise;
  const n = document.createElement('canvas'); n.width = n.height = 128;
  const c = n.getContext('2d'), d = c.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
  c.putImageData(d, 0, 0); return (noise = n);
}
function path(c, x, y, w, h, sh) {
  c.beginPath();
  if (sh === 'round' && c.roundRect) c.roundRect(x, y, w, h, Math.min(w, h) * .06);
  else if (sh === 'arch') { const r = w / 2; c.moveTo(x, y + h); c.lineTo(x, y + r); c.arc(x + r, y + r, r, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
  else if (sh === 'circle') c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7);
  else c.rect(x, y, w, h);
}
function photo(c, img, x, y, w, h, ad, fx, i, plus) {
  c.save(); c.clip();
  if (img) {
    const s = Math.max(w / img.width, h / img.height) * (ad.z || 1), iw = img.width * s, ih = img.height * s;
    if (CAN_FILTER) c.filter = fx;
    c.drawImage(img, x + (w - iw) / 2 + (ad.ox || 0) * (iw - w) / 2, y + (h - ih) / 2 + (ad.oy || 0) * (ih - h) / 2, iw, ih);
  } else {
    const [a, b] = PH[i % 4], g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x + w * .68, y + h * .3, w * .12, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + w * .3, y + h * 1.02, w * .7, h * .28, 0, 0, 7); c.fill();
    if (plus) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(3, w * .02); const s = Math.min(w, h) * .12, cx = x + w / 2, cy = y + h / 2; c.beginPath(); c.moveTo(cx - s, cy); c.lineTo(cx + s, cy); c.moveTo(cx, cy - s); c.lineTo(cx, cy + s); c.stroke(); }
  }
  c.restore();
}
function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = i % 2 ? r * .25 : r; c.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); } c.closePath(); c.fill(); }
function wrap(c, t, w) {
  const out = [];
  t.split('\n').forEach(p => { let l = ''; p.split(' ').forEach(wd => { const x = l ? l + ' ' + wd : wd; if (c.measureText(x).width > w && l) { out.push(l); l = wd; } else l = x; }); out.push(l); });
  return out;
}
// m: { W, H, t (template), pool (images), assign, adj, text, font, color, size, tx, ty, fx, sel }
// Draws in logical W x H space, scaled by k. ui=true adds the selection outline and "+" hints.
export function render(cv, m, k, ui = false) {
  const { W, H, t } = m, st = t.style, c = cv.getContext('2d');
  cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(cv.width / W, cv.height / H);
  if (st.c2) { const g = c.createLinearGradient(0, 0, W * .3, H); g.addColorStop(0, st.c1); g.addColorStop(1, st.c2); c.fillStyle = g; } else c.fillStyle = st.c1;
  c.fillRect(0, 0, W, H);
  if (st.noise) { c.save(); c.globalAlpha = st.noise * .5; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, W, H); c.restore(); }
  const slots = t.layout.slots(W, H), fx = FX[m.fx] || '';
  if (t.layout.deco) {
    const top = Math.min(...slots.map(s => s.cy - s.h / 2)) - H * .02, bot = Math.max(...slots.map(s => s.cy + s.h / 2)) + H * .02, sw = slots[0].w * (t.layout.deco === 'film' ? 1.3 : 1.14), x = slots[0].cx - sw / 2;
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 30; c.fillStyle = t.layout.deco === 'film' ? '#0a0a0a' : '#f4f1ea'; c.fillRect(x, top, sw, bot - top); c.restore();
    if (t.layout.deco === 'film') { c.fillStyle = st.c1; const hs = sw * .05; for (let y = top + hs; y < bot - hs; y += hs * 2.2) { c.fillRect(x + sw * .03, y, hs, hs * 1.3); c.fillRect(x + sw - sw * .03 - hs, y, hs, hs * 1.3); } }
  }
  slots.forEach((sl, i) => {
    const { w, h, shape: sh } = sl, n = m.pool.length, img = n ? m.pool[(m.assign?.[i] ?? i) % n] : null, ad = m.adj?.[i] || {};
    c.save(); c.translate(sl.cx, sl.cy); c.rotate(sl.rot * Math.PI / 180);
    let rx = -w / 2, ry = -h / 2, rw = w, rh = h;
    if (sh === 'polaroid') { const p = w * .06; rx += p; ry += p; rw -= 2 * p; rh = h - p - w * .2; }
    if (sh === 'taped') { const p = w * .035; rx += p; ry += p; rw -= 2 * p; rh -= 2 * p; }
    if (st.backing && ['rect', 'round', 'rectline'].includes(sh)) {
      const r = rng(i * 97 + 13), j = w * .03; c.fillStyle = st.backing; c.beginPath();
      [[-w / 2, -h / 2], [0, -h / 2], [w / 2, -h / 2], [w / 2, 0], [w / 2, h / 2], [0, h / 2], [-w / 2, h / 2], [-w / 2, 0]].forEach(([x, y]) => c.lineTo(x + (r() - .5) * 2 * j + Math.sign(x) * j, y + (r() - .5) * 2 * j + Math.sign(y) * j)); c.closePath(); c.fill();
    }
    if (sh === 'rectline') { c.strokeStyle = st.line; c.lineWidth = Math.max(3, w * .006); c.strokeRect(-w / 2 + w * .05, -h / 2 + h * .08, w, h); }
    if (sh !== 'bleed') { c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = w * .05; c.shadowOffsetY = w * .02; }
    if (sh === 'polaroid' || sh === 'taped') { c.fillStyle = st.card; c.fillRect(-w / 2, -h / 2, w, h); } else { path(c, rx, ry, rw, rh, sh); c.fillStyle = '#000'; c.fill(); }
    c.shadowColor = 'transparent'; path(c, rx, ry, rw, rh, sh); photo(c, img, rx, ry, rw, rh, ad, fx, i, ui && !n);
    if (sh === 'bleed') { const g = c.createLinearGradient(0, H * .5, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.restore(); c.save(); c.fillStyle = g; c.fillRect(0, 0, W, H); c.translate(sl.cx, sl.cy); }
    if (st.tape && ['polaroid', 'taped', 'rect', 'round', 'rectline'].includes(sh)) {
      c.fillStyle = st.tape; const tw = w * .26, th = w * .07;
      c.save(); c.translate(-w * .36, -h / 2 + th * .3); c.rotate(-.5); c.fillRect(-tw / 2, -th / 2, tw, th); c.restore();
      c.save(); c.translate(w * .36, -h / 2 + th * .3); c.rotate(.5); c.fillRect(-tw / 2, -th / 2, tw, th); c.restore();
    }
    if (ui && i === m.sel) { c.setLineDash([16, 10]); c.strokeStyle = '#e8c27a'; c.lineWidth = 6; c.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16); }
    c.restore();
  });
  if (st.sparkle) { c.fillStyle = st.accent; star(c, W * .12, H * .06, 26); star(c, W * .9, H * .15, 18); star(c, W * .86, H * .955, 24); star(c, W * .1, H * .9, 14); }
  if (m.text) {
    c.font = `500 ${m.size}px "${m.font}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = m.color;
    if (t.layout.light || st.c1 === '#0c0c0c' || st.shadow) { c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = m.size * .2; }
    const lines = wrap(c, st.caps ? m.text.toUpperCase() : m.text, Math.min(W * .84, 2 * Math.min(m.tx, 1 - m.tx) * W)), lh = m.size * 1.25;
    lines.forEach((l, n) => c.fillText(l, m.tx * W, m.ty * H + (n - (lines.length - 1) / 2) * lh));
  }
}
// Finds what is under a point (canvas logical px): the caption or a photo slot.
export function hitTest(m, x, y) {
  if (m.text && Math.abs(x - m.tx * m.W) < m.W * .4 && Math.abs(y - m.ty * m.H) < m.size * 1.1) return { type: 'text' };
  const sl = m.t.layout.slots(m.W, m.H);
  for (let i = sl.length - 1; i >= 0; i--) {
    const s = sl[i], a = -s.rot * Math.PI / 180, dx = x - s.cx, dy = y - s.cy;
    if (Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= s.w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= s.h / 2) return { type: 'slot', i, w: s.w };
  }
  return null;
}
