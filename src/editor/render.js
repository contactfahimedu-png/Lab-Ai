export const SIZES = { story: [1080, 1920], portrait: [1080, 1350], square: [1080, 1080], land: [1920, 1080] };
export const FX = { none: '', bw: 'grayscale(1) contrast(1.1)', warm: 'sepia(.35) saturate(1.2)', cool: 'hue-rotate(10deg) saturate(.9)', moody: 'brightness(.8) contrast(1.25) saturate(.8)', vintage: 'sepia(.5) contrast(.9) brightness(1.05)', cinematic: 'contrast(1.15) saturate(1.1) hue-rotate(-8deg)' };
export const CAN_FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
let noise;
function grain() {
  if (noise) return noise;
  const n = document.createElement('canvas'); n.width = n.height = 128;
  const c = n.getContext('2d'), d = c.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
  c.putImageData(d, 0, 0); return (noise = n);
}
function wrap(c, t, w) {
  const out = [];
  t.split('\n').forEach(p => { let l = ''; p.split(' ').forEach(wd => { const x = l ? l + ' ' + wd : wd; if (c.measureText(x).width > w && l) { out.push(l); l = wd; } else l = x; }); out.push(l); });
  return out;
}
// Renders the design at scale k (k=1 means s.W x s.H). Used for both preview and real-resolution export.
export function render(cv, img, s, k = 1, orig = false) {
  const W = Math.round(s.W * k), H = Math.round(s.H * k), c = cv.getContext('2d'), a = s.adj;
  cv.width = W; cv.height = H; c.fillStyle = '#111'; c.fillRect(0, 0, W, H);
  if (!img) return;
  const fit = s.mode === 'fit', cover = Math.max(W / img.width, H / img.height);
  const r = (fit ? Math.min(W / img.width, H / img.height) : cover) * s.zoom, w = img.width * r, h = img.height * r;
  if (fit && CAN_FILTER) { c.filter = `blur(${30 * k}px) brightness(.6)`; c.drawImage(img, (W - img.width * cover) / 2, (H - img.height * cover) / 2, img.width * cover, img.height * cover); }
  c.filter = orig || !CAN_FILTER ? 'none' : `brightness(${a.br}%) contrast(${a.co}%) saturate(${a.sa}%) ${FX[s.fx]}`;
  c.save(); c.translate(W / 2, H / 2); c.rotate(s.rot * Math.PI / 180); c.drawImage(img, -w / 2, -h / 2, w, h); c.restore(); c.filter = 'none';
  if (orig) return;
  if (s.ov === 'dark') { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, H); }
  if (s.ov === 'grad') { const g = c.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.65)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (a.wm) { c.fillStyle = a.wm > 0 ? `rgba(255,150,40,${a.wm / 250})` : `rgba(40,120,255,${-a.wm / 250})`; c.fillRect(0, 0, W, H); }
  if (a.fa) { c.fillStyle = `rgba(255,255,255,${a.fa / 200})`; c.fillRect(0, 0, W, H); }
  if (a.vg) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a.vg / 100})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (a.gr) { c.globalAlpha = a.gr / 200; c.fillStyle = c.createPattern(grain(), 'repeat'); c.globalCompositeOperation = 'overlay'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
  if (s.frame.w) { c.strokeStyle = s.frame.c; c.lineWidth = s.frame.w * 2 * W / 1080; c.strokeRect(0, 0, W, H); }
  s.layers.forEach(L => {
    const sz = L.size * W / 1080;
    c.save(); c.font = `${L.weight} ${sz}px "${L.font}"`; c.letterSpacing = (L.ls * W / 1080) + 'px';
    c.textAlign = L.align; c.textBaseline = 'middle'; c.globalAlpha = L.op / 100; c.fillStyle = L.color;
    const lines = wrap(c, L.caps ? L.text.toUpperCase() : L.text, W * (L.align === 'center' ? .84 : .6)), lh = sz * 1.25;
    c.translate(L.x * W, L.y * H); c.rotate(L.rot * Math.PI / 180);
    if (L.sh) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = sz * .25; c.shadowOffsetY = sz * .05; }
    lines.forEach((l, n) => {
      const y = (n - (lines.length - 1) / 2) * lh;
      if (L.ol) { c.lineWidth = L.ol * W / 1080; c.strokeStyle = '#000'; c.strokeText(l, 0, y); }
      c.fillText(l, 0, y);
    });
    c.restore();
  });
}
