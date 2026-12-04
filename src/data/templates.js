import { STYLES } from './styles.js';
import { LAYOUTS } from './layouts.js';
// Layout-major order so neighbours in the gallery look different.
export const TEMPLATES = LAYOUTS.flatMap(l => STYLES.map(st => ({
  id: `${st.id}-${l.id}`, name: `${st.name} ${l.name}`, style: st, layout: l,
  tags: [...new Set([...st.tags, ...l.tags])], text: st.caption, font: st.font,
  color: l.light ? '#ffffff' : st.text, size: l.light ? 84 : st.size, tx: l.tp[0], ty: l.tp[1], fx: st.fx,
})));
export const CHIPS = ['All', '★ Saved', 'Aesthetic', 'Dark', 'Polaroid', 'Film', 'Collage', 'Scrapbook', 'Pastel', 'Vintage', 'Romantic', 'Minimal'];
export const FONTS = ['Caveat', 'Dancing Script', 'Cormorant Garamond', 'Playfair Display', 'Inter', 'Oswald', 'Bebas Neue', 'Special Elite'];
