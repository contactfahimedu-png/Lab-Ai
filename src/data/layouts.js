// Slot shapes: polaroid | taped | rect | rectline | round | arch | circle | bleed
const U = (W, H) => Math.min(W, H * .75);
const R = (W, H, cx, cy, wf, hf, rot = 0, shape = 'rect') => ({ cx: cx * W, cy: cy * H, w: wf * W, h: hf * H, rot, shape });
const P = (W, H, cx, cy, wu, ar, rot = 0, shape = 'polaroid') => { const w = wu * U(W, H); return { cx: cx * W, cy: cy * H, w, h: w / ar, rot, shape }; };
// tp = default caption position (fractions). deco: film | booth
export const LAYOUTS = [
  { id: 'pol1', name: 'Polaroid', tags: ['Polaroid'], tp: [.5, .9], slots: (W, H) => [P(W, H, .5, .46, .84, .82, -3)] },
  { id: 'pol2', name: 'Polaroid Duo', tags: ['Polaroid'], tp: [.5, .965], slots: (W, H) => [P(W, H, .42, .27, .68, .84, -6), P(W, H, .58, .7, .68, .84, 5)] },
  { id: 'pol3', name: 'Polaroid Trio', tags: ['Polaroid', 'Scrapbook'], tp: [.5, .972], slots: (W, H) => [P(W, H, .36, .2, .46, .84, -7), P(W, H, .64, .5, .46, .84, 6), P(W, H, .38, .8, .46, .84, -4)] },
  { id: 'film', name: 'Film Strip', tags: ['Film'], deco: 'film', tp: [.5, .95], slots: (W, H) => [R(W, H, .5, .17, .5, .26), R(W, H, .5, .46, .5, .26), R(W, H, .5, .75, .5, .26)] },
  { id: 'booth', name: 'Photo Booth', tags: ['Film', 'Polaroid'], deco: 'booth', tp: [.5, .94], slots: (W, H) => [.13, .34, .55, .76].map(y => R(W, H, .5, y, .4, .19)) },
  { id: 'col2', name: 'Duo Collage', tags: ['Collage'], tp: [.5, .94], slots: (W, H) => [R(W, H, .5, .25, .9, .4, 0, 'round'), R(W, H, .5, .67, .9, .4, 0, 'round')] },
  { id: 'col3', name: 'Trio Collage', tags: ['Collage'], tp: [.5, .94], slots: (W, H) => [R(W, H, .5, .28, .9, .44, 0, 'round'), R(W, H, .27, .7, .43, .3, 0, 'round'), R(W, H, .73, .7, .43, .3, 0, 'round')] },
  { id: 'col4', name: 'Grid 4', tags: ['Collage'], tp: [.5, .91], slots: (W, H) => [[.27, .25], [.73, .25], [.27, .64], [.73, .64]].map(([x, y]) => R(W, H, x, y, .43, .36)) },
  { id: 'col6', name: 'Grid 6', tags: ['Collage'], tp: [.5, .91], slots: (W, H) => [.16, .42, .68].flatMap(y => [R(W, H, .27, y, .43, .24), R(W, H, .73, y, .43, .24)]) },
  { id: 'over', name: 'Offset Frames', tags: ['Minimal'], tp: [.5, .92], slots: (W, H) => [R(W, H, .4, .27, .64, .36, 0, 'rectline'), R(W, H, .6, .66, .64, .36, 0, 'rectline')] },
  { id: 'bigpol', name: 'Photo + Polaroid', tags: ['Polaroid'], tp: [.24, .8], slots: (W, H) => [R(W, H, .5, .33, .9, .56), P(W, H, .66, .74, .5, .85, 5)] },
  { id: 'tape2', name: 'Taped Duo', tags: ['Scrapbook'], tp: [.5, .965], slots: (W, H) => [P(W, H, .42, .27, .7, .9, -4, 'taped'), P(W, H, .58, .7, .7, .9, 4, 'taped')] },
  { id: 'arch', name: 'Arch', tags: ['Aesthetic', 'Minimal'], tp: [.5, .88], slots: (W, H) => [R(W, H, .5, .45, .78, .64, 0, 'arch')] },
  { id: 'circle', name: 'Circle', tags: ['Minimal'], tp: [.5, .78], slots: (W, H) => [P(W, H, .5, .4, .8, 1, 0, 'circle')] },
  { id: 'tri', name: 'Triptych', tags: ['Minimal', 'Collage'], tp: [.5, .88], slots: (W, H) => [.2, .5, .8].map(x => R(W, H, x, .45, .29, .62)) },
  { id: 'bleed', name: 'Full Photo', tags: ['Minimal'], light: 1, tp: [.5, .88], slots: (W, H) => [R(W, H, .5, .5, 1, 1, 0, 'bleed')] },
  { id: 'card', name: 'Rounded Card', tags: ['Minimal'], tp: [.5, .9], slots: (W, H) => [R(W, H, .5, .45, .88, .7, 0, 'round')] },
];
