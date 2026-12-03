// [category, font, color, filter, overlay, caps, size, weight]
const CATS = [
  ['Aesthetic','Cormorant Garamond','#ffffff','warm','grad',0,60,500],
  ['Romantic','Dancing Script','#ffd9e0','warm','grad',0,88,600],
  ['Love','Playfair Display','#fff0f3','warm','dark',0,58,500],
  ['Funny','Caveat','#ffffff','none','none',0,84,600],
  ['Sad & Emotional','Cormorant Garamond','#dfe6ee','moody','dark',0,60,500],
  ['Attitude','Bebas Neue','#ffffff','moody','dark',1,110,400],
  ['Cinematic','Oswald','#f5f1e6','cinematic','grad',1,46,500],
  ['Editorial','Playfair Display','#ffffff','none','grad',0,68,700],
  ['Minimalist','Inter','#ffffff','none','none',0,34,400],
  ['Luxury','Cormorant Garamond','#e8c27a','moody','dark',1,56,700],
  ['Vintage','Special Elite','#f3e3b3','vintage','none',0,40,400],
  ['Retro','Bebas Neue','#ffb86b','vintage','dark',1,100,400],
  ['Street Photography','Oswald','#ffffff','bw','dark',1,60,500],
  ['Travel','Oswald','#ffffff','warm','dark',1,64,500],
  ['Lifestyle','Inter','#ffffff','warm','grad',0,44,500],
  ['Dark & Moody','Oswald','#ffffff','moody','dark',1,56,500],
  ['Magazine Style','Bebas Neue','#ffffff','none','grad',1,130,400],
  ['Film Photography','Special Elite','#fff7e0','vintage','none',0,38,400],
  ['Creative Typography','Dancing Script','#ffffff','none','dark',0,104,600],
  ['Minimal Quote Designs','Cormorant Garamond','#ffffff','none','none',0,52,500],
];
// [name, x, y, align, text side]
const VAR = [['Classic',.5,.85,'center','b'],['Float',.5,.15,'center','t'],['Center',.5,.5,'center','c'],['Left',.08,.5,'left','l'],['Right',.92,.5,'right','r']];
export const CATEGORIES = CATS.map(c => c[0]);
export const TEMPLATES = CATS.flatMap(([category,font,color,fx,ov,caps,size,weight], ci) =>
  VAR.map(([n,x,y,align,side], vi) => ({
    id: `${ci}-${vi}`, name: `${category} · ${n}`, category, font, color, fx, ov, caps,
    size: size + (vi === 2 ? 8 : 0), weight, x, y, align, side,
    ratios: ['9:16','4:5','1:1','16:9'],
  })));
