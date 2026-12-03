import { useEffect, useState } from 'react';
import { TEMPLATES, CATEGORIES } from '../data/templates.js';
import { QUOTES } from '../data/quotes.js';
import { FONTS, patchLayer, newLayer, applyTemplate } from '../editor/state.js';
import { recommend } from '../ai/analyze.js';
import { FX, SIZES, CAN_FILTER } from '../editor/render.js';

const R = ({ l, v, min, max, on, step = 1 }) => (<><label>{l}</label><input type="range" min={min} max={max} step={step} value={v} onChange={e => on(+e.target.value)} /></>);
const clamp = v => Math.min(4000, Math.max(200, +v || 200));

export function Design({ s, set, A, seed, more, favT, toggleFav, hasImg, pick }) {
  const [cat, setCat] = useState('All');
  const list = TEMPLATES.filter(t => cat === 'All' || (cat === '★ Favorites' ? favT.includes(t.id) : t.category === cat));
  const card = t => (
    <button key={t.id} className={'tc' + (s.tpl === t.id ? ' on' : '')} title={t.name} style={{ fontFamily: `'${t.font}'`, color: t.color }} onClick={() => set(p => applyTemplate(p, t))}>
      Aa<small>{t.name}</small>
      <span className="star" role="button" aria-label="Favorite" onClick={e => { e.stopPropagation(); toggleFav(t.id); }}>{favT.includes(t.id) ? '★' : '☆'}</span>
    </button>);
  return (<>
    <button className="p wide" onClick={pick}>{hasImg ? 'Replace photo' : 'Upload photo'}</button>
    <label>Canvas size</label>
    <select value={s.preset} onChange={e => { const p = e.target.value; set(p === 'custom' ? { preset: p } : { preset: p, W: SIZES[p][0], H: SIZES[p][1] }); }}>
      <option value="story">Story 9:16 · 1080×1920</option><option value="portrait">Portrait 4:5 · 1080×1350</option>
      <option value="square">Square 1:1 · 1080×1080</option><option value="land">Landscape 16:9 · 1920×1080</option><option value="custom">Custom</option>
    </select>
    {s.preset === 'custom' && <div className="row"><input type="number" value={s.W} onChange={e => set({ W: clamp(e.target.value) })} />×<input type="number" value={s.H} onChange={e => set({ H: clamp(e.target.value) })} /></div>}
    <label>Photo fit</label>
    <select value={s.mode} onChange={e => set({ mode: e.target.value })}><option value="fill">Fill (crop to canvas)</option><option value="fit">Fit (blurred background extension)</option></select>
    <R l="Zoom" v={Math.round(s.zoom * 100)} min={100} max={300} on={v => set({ zoom: v / 100 })} />
    <R l="Rotate photo" v={s.rot} min={-180} max={180} on={v => set({ rot: v })} />
    {A && <>
      <h3>Recommended designs for your photo</h3>
      <div className="grid">{recommend(A, seed).map(card)}</div>
      <p className="note">Measured in your browser: brightness {A.lum | 0}/255, contrast {A.sd | 0}, subject ≈ {{ l: 'left', r: 'right', c: 'centre' }[A.subj]}, dominant colour <b style={{ color: A.color }}>■</b>. Simple pixel analysis, not a neural network.</p>
      <button onClick={more}>Generate more suggestions</button>
    </>}
    <h3>Templates ({TEMPLATES.length})</h3>
    <select value={cat} onChange={e => setCat(e.target.value)}>{['All', '★ Favorites', ...CATEGORIES].map(c => <option key={c}>{c}</option>)}</select>
    <div className="grid" style={{ marginTop: 8 }}>{list.length ? list.map(card) : <p className="note">No favorites yet.</p>}</div>
  </>);
}

export function Quotes({ set, favQ, toggleQ }) {
  const [c, setC] = useState('All'), [q, setQ] = useState(''), [fv, setFv] = useState(false);
  const all = Object.entries(QUOTES).flatMap(([k, v]) => v.map(t => ({ k, t })));
  const list = all.filter(x => (c === 'All' || x.k === c) && x.t.toLowerCase().includes(q.toLowerCase()) && (!fv || favQ.includes(x.t)));
  const apply = t => set(p => patchLayer(p, { text: t }));
  return (<>
    <select value={c} onChange={e => setC(e.target.value)}>{['All', ...Object.keys(QUOTES)].map(x => <option key={x}>{x}</option>)}</select>
    <input type="text" placeholder="Search quotes" value={q} onChange={e => setQ(e.target.value)} style={{ width: '100%', margin: '8px 0' }} />
    <div className="row"><button onClick={() => apply(all[Math.random() * all.length | 0].t)}>Random</button><button className={fv ? 'on' : ''} onClick={() => setFv(!fv)}>★ Favorites</button></div>
    <p className="note">{all.length} starter quotes. Tap one to put it on the selected text layer.</p>
    {list.slice(0, 80).map(x => (<div className="q" key={x.t}><span onClick={() => apply(x.t)}>{x.t}</span>
      <button aria-label="Favorite" onClick={() => toggleQ(x.t)}>{favQ.includes(x.t) ? '★' : '☆'}</button>
      <button aria-label="Copy" onClick={() => navigator.clipboard?.writeText(x.t)}>⧉</button></div>))}
    {!list.length && <p className="note">Nothing found.</p>}
  </>);
}

export function TextPanel({ s, set }) {
  const L = s.layers[s.sel] || s.layers[0], up = p => set(x => patchLayer(x, p));
  const add = o => set(x => ({ ...x, layers: [...x.layers, newLayer(o)], sel: x.layers.length }));
  return (<>
    <div className="row">
      {s.layers.map((l, i) => <button key={l.id} className={i === s.sel ? 'on' : ''} onClick={() => set({ sel: i })}>Text {i + 1}</button>)}
      <button onClick={() => add({ text: 'New text', y: .4 })}>＋ Add</button>
      <button onClick={() => set(x => x.layers.length < 2 ? x : { ...x, layers: x.layers.filter((_, i) => i !== x.sel), sel: 0 })}>Delete</button>
    </div>
    <div className="row" style={{ marginTop: 6 }}>
      <button onClick={() => add({ text: new Date().toLocaleDateString(), font: 'Special Elite', size: 32, y: .06 })}>＋ Date stamp</button>
      <button onClick={() => add({ text: 'Your location', font: 'Oswald', size: 30, caps: 1, y: .94 })}>＋ Location</button>
    </div>
    <label>Text</label><textarea rows={3} value={L.text} onChange={e => up({ text: e.target.value })} />
    <label>Font</label><select value={L.font} onChange={e => up({ font: e.target.value })}>{FONTS.map(f => <option key={f}>{f}</option>)}</select>
    <label>Weight</label><select value={L.weight} onChange={e => up({ weight: +e.target.value })}><option value="400">Regular</option><option value="500">Medium</option><option value="700">Bold</option></select>
    <R l="Size" v={L.size} min={20} max={200} on={v => up({ size: v })} />
    <R l="Opacity" v={L.op} min={10} max={100} on={v => up({ op: v })} />
    <R l="Letter spacing" v={L.ls} min={0} max={30} on={v => up({ ls: v })} />
    <R l="Rotation" v={L.rot} min={-45} max={45} on={v => up({ rot: v })} />
    <R l="Outline" v={L.ol} min={0} max={12} on={v => up({ ol: v })} />
    <div className="row" style={{ marginTop: 8 }}>
      <input type="color" value={L.color} onChange={e => up({ color: e.target.value })} aria-label="Colour" />
      <select value={L.align} onChange={e => up({ align: e.target.value })}><option>left</option><option>center</option><option>right</option></select>
      <label className="chk"><input type="checkbox" checked={!!L.caps} onChange={e => up({ caps: +e.target.checked })} />CAPS</label>
      <label className="chk"><input type="checkbox" checked={!!L.sh} onChange={e => up({ sh: +e.target.checked })} />Shadow</label>
    </div>
    <p className="note">Drag text directly on the photo to move it. Tap near a text to select it.</p>
  </>);
}

const AD = { br: ['Brightness', 50, 150], co: ['Contrast', 50, 150], sa: ['Saturation', 0, 200], wm: ['Warmth', -50, 50], fa: ['Fade', 0, 60], vg: ['Vignette', 0, 80], gr: ['Grain', 0, 40] };
export function Adjust({ s, set, setOrig }) {
  return (<>
    {!CAN_FILTER && <p className="note warn">This browser has no canvas filters, so brightness, contrast, saturation and presets are unavailable. Use Chrome, Edge or Firefox.</p>}
    <label>Filter preset</label><select value={s.fx} onChange={e => set({ fx: e.target.value })}>{Object.keys(FX).map(f => <option key={f}>{f}</option>)}</select>
    {Object.entries(AD).map(([k, [n, a, b]]) => <R key={k} l={n} v={s.adj[k]} min={a} max={b} on={v => set(x => ({ ...x, adj: { ...x.adj, [k]: v } }))} />)}
    <R l="Border" v={s.frame.w} min={0} max={60} on={v => set(x => ({ ...x, frame: { ...x.frame, w: v } }))} />
    <div className="row" style={{ marginTop: 8 }}>
      <input type="color" value={s.frame.c} onChange={e => set(x => ({ ...x, frame: { ...x.frame, c: e.target.value } }))} aria-label="Border colour" />
      <button onPointerDown={() => setOrig(true)} onPointerUp={() => setOrig(false)} onPointerLeave={() => setOrig(false)} onPointerCancel={() => setOrig(false)}>Hold: before / after</button>
    </div>
    <p className="note">Filters apply to the whole image. Faces are never reshaped or retouched.</p>
  </>);
}

export function Export({ s, onExport, msg }) {
  const [res, setRes] = useState('1'), [fmt, setFmt] = useState('png'), [q, setQ] = useState(92), [cw, setCw] = useState(1080);
  const k = res === 'custom' ? cw / s.W : +res, w = Math.round(s.W * k), h = Math.round(s.H * k), big = w * h > 16e6;
  return (<>
    <label>Resolution</label>
    <select value={res} onChange={e => setRes(e.target.value)}><option value="0.6667">HD (×0.67)</option><option value="1">Full HD (×1)</option><option value="1.3333">2K (×1.33)</option><option value="2">4K (×2)</option><option value="custom">Custom width</option></select>
    {res === 'custom' && <input type="number" value={cw} min={200} max={4320} onChange={e => setCw(clamp(e.target.value))} />}
    <label>Format</label><select value={fmt} onChange={e => setFmt(e.target.value)}><option value="png">PNG</option><option value="jpeg">JPG</option><option value="webp">WEBP</option></select>
    {fmt !== 'png' && <R l={`Quality ${q}%`} v={q} min={50} max={100} on={setQ} />}
    <p className="note">Output: <b>{w} × {h}</b> px, rendered fresh at this size (no watermark).{big && <span className="warn"> Very large — some phones may fail; try 2K.</span>}</p>
    <button className="p wide" onClick={() => onExport({ k, fmt, q: q / 100 })}>Download</button>
    {msg && <p className="note">{msg}</p>}
  </>);
}

export function Saved({ saved, onSave, onOpen, onDelete, onClear }) {
  return (<>
    <button className="p wide" onClick={onSave}>Save current design</button>
    <p className="note">Saved designs live only in this browser (IndexedDB) and do not sync between devices.</p>
    <div className="grid">{saved.map(d => (<div key={d.id} className="sv"><img src={d.thumb} alt="Saved design" onClick={() => onOpen(d)} /><button onClick={() => onDelete(d.id)}>Delete</button></div>))}</div>
    {!saved.length && <p className="note">No saved designs yet.</p>}
    <button className="wide" style={{ marginTop: 12 }} onClick={onClear}>Remove all saved data</button>
  </>);
}

export function About() {
  return (<>
    <h3>SnapStyle Studio</h3><p className="note">Your Photo. Your Style. Your Story.</p>
    <p>Free photo and story designer. No account, no watermark, no paid services.</p>
    <p className="note">Privacy: photos are processed on your device and never uploaded. Favorites and saved designs stay in your browser.</p>
    <p className="note">Photo analysis uses simple pixel heuristics (brightness, contrast, edge energy, colour counts), not a machine-learning model.</p>
    <p className="note">Install: on Android/Chrome use the Install app button; on iPhone use Share → Add to Home Screen.</p>
  </>);
}
