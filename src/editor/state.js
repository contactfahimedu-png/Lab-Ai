export const FONTS = ['Playfair Display','Cormorant Garamond','Inter','Oswald','Bebas Neue','Dancing Script','Caveat','Special Elite'];
export const newLayer = (o = {}) => ({ id: Math.random().toString(36).slice(2), text: 'Your story starts here.', font: 'Playfair Display', color: '#ffffff', x: .5, y: .8, align: 'center', size: 64, weight: 500, caps: 0, op: 100, ls: 0, sh: 1, rot: 0, ol: 0, ...o });
export const DEFAULT = { W: 1080, H: 1920, preset: 'story', zoom: 1, rot: 0, mode: 'fill', fx: 'none', ov: 'none',
  adj: { br: 100, co: 100, sa: 100, wm: 0, fa: 0, vg: 0, gr: 0 }, frame: { w: 0, c: '#ffffff' }, layers: [newLayer()], sel: 0, tpl: null };
export const patchLayer = (s, p) => ({ ...s, layers: s.layers.map((L, i) => i === s.sel ? { ...L, ...p } : L) });
export function applyTemplate(s, t) {
  const L = s.layers[0] || newLayer();
  return { ...s, tpl: t.id, fx: t.fx, ov: t.ov, sel: 0,
    layers: [{ ...L, font: t.font, color: t.color, x: t.x, y: t.y, align: t.align, size: t.size, weight: t.weight, caps: t.caps }] };
}
