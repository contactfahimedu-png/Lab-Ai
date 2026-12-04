import { useEffect, useRef, useState } from 'react';
import { render, hitTest, SIZES, FX } from '../editor/render.js';
import { FONTS } from '../data/templates.js';
import { QUOTES } from '../data/quotes.js';

const COLORS = ['#ffffff', '#111111', '#f6efe3', '#e8c27a', '#ffb3c1', '#9ad1ff', '#b7e4a7', '#ff7a59'];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const loadFont = f => document.fonts.load(`500 40px "${f}"`).catch(() => {});

export default function Editor({ m, setM, pool, addPhotos, replacePhoto, back }) {
  const [tab, setTab] = useState('photos'), [q, setQ] = useState(Object.keys(QUOTES)[0]), [fmt, setFmt] = useState('png'), [wd, setWd] = useState(1080), [msg, setMsg] = useState('');
  const cv = useRef(), drag = useRef(null), many = useRef(), one = useRef();
  const [W, H] = SIZES[m.ratio], model = { ...m, W, H, pool }, n = m.t.layout.slots(W, H).length;
  useEffect(() => { let ok = true; loadFont(m.font).then(() => ok && cv.current && render(cv.current, model, Math.min(1, 1000 / Math.max(W, H)), true)); return () => { ok = false; }; }, [m, pool]);

  const pt = e => { const r = cv.current.getBoundingClientRect(), s = Math.min(r.width / W, r.height / H); return [(e.clientX - r.left - (r.width - W * s) / 2) / s, (e.clientY - r.top - (r.height - H * s) / 2) / s]; };
  const down = e => { const [x, y] = pt(e), h = hitTest(model, x, y); if (!h) return; drag.current = { ...h, x, y, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); if (h.type === 'slot') setM(p => ({ ...p, sel: h.i })); };
  const move = e => {
    const d = drag.current; if (!d) return; const [x, y] = pt(e), dx = x - d.x, dy = y - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return; d.moved = true; d.x = x; d.y = y;
    if (d.type === 'text') setM(p => ({ ...p, tx: clamp(p.tx + dx / W), ty: clamp(p.ty + dy / H) }));
    else setM(p => { const adj = [...(p.adj || [])], a = adj[d.i] || {}; adj[d.i] = { ...a, ox: clamp((a.ox || 0) + dx / (d.w / 2), -1, 1), oy: clamp((a.oy || 0) + dy / (d.w / 2), -1, 1) }; return { ...p, adj }; });
  };
  const up = () => { const d = drag.current; if (d && d.type === 'slot' && !d.moved) setTab('photos'); drag.current = null; };

  const assignTo = idx => setM(p => { const a = Array.from({ length: n }, (_, i) => p.assign?.[i] ?? i % Math.max(1, pool.length)); a[p.sel] = idx; return { ...p, assign: a }; });
  const set = o => setM(p => ({ ...p, ...o }));
  const zoom = m.adj?.[m.sel]?.z || 1;
  const setZoom = z => setM(p => { const adj = [...(p.adj || [])]; adj[p.sel] = { ...(adj[p.sel] || {}), z }; return { ...p, adj }; });

  const make = async () => { await loadFont(m.font); const o = document.createElement('canvas'); render(o, model, wd / W, false); return new Promise(r => o.toBlob(r, fmt === 'jpg' ? 'image/jpeg' : 'image/png', .95)); };
  const name = `snapstyle-${m.t.id}.${fmt}`;
  const download = async () => { const b = await make(); if (!b) { setMsg('Could not create the image. Try Standard quality.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setMsg('Downloaded ✓'); };
  const share = async () => { const b = await make(), f = new File([b], name, { type: b.type }); try { await navigator.share({ files: [f] }); } catch { /* cancelled */ } };
  const canShare = !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  const quotes = QUOTES[q];

  return (
    <div className="ed">
      <div className="bar"><button onClick={back}>← Templates</button><b>{m.t.name}</b></div>
      <div className="cw"><canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} /></div>
      <div className="panel">
        <div className="sheet">
          {tab === 'photos' && <>
            <div className="row"><button className="p" onClick={() => many.current.click()}>Add photos</button>{pool.length > 0 && <button onClick={() => one.current.click()}>Replace frame {m.sel + 1}</button>}</div>
            {pool.length > 0 && <div className="strip">{pool.map((im, i) => <img key={i} src={im.src} alt="" onClick={() => assignTo(i)} />)}</div>}
            <p className="note">Tap a frame on the design, then tap a photo above to use it. Drag a frame to move the photo inside.</p>
            {pool.length > 0 && <><label>Zoom frame {m.sel + 1}</label><input type="range" min="1" max="3" step=".05" value={zoom} onChange={e => setZoom(+e.target.value)} /></>}
            <input ref={many} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={e => { addPhotos([...e.target.files]); e.target.value = ''; }} />
            <input ref={one} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => { replacePhoto(e.target.files[0]); e.target.value = ''; }} />
          </>}
          {tab === 'text' && <>
            <textarea rows={2} value={m.text} placeholder="Write something…" onChange={e => set({ text: e.target.value })} />
            <div className="chips">{FONTS.map(f => <button key={f} className={f === m.font ? 'on' : ''} style={{ fontFamily: `'${f}'` }} onClick={() => set({ font: f })}>Aa</button>)}</div>
            <div className="row">{COLORS.map(c => <button key={c} className="dot" aria-label={c} style={{ background: c, outline: c === m.color ? '2px solid #e8c27a' : 'none' }} onClick={() => set({ color: c })} />)}</div>
            <label>Size</label><input type="range" min="30" max="150" value={m.size} onChange={e => set({ size: +e.target.value })} />
            <label>Quotes</label>
            <select value={q} onChange={e => setQ(e.target.value)}>{Object.keys(QUOTES).map(k => <option key={k}>{k}</option>)}</select>
            <div className="row" style={{ margin: '6px 0' }}><button onClick={() => set({ text: quotes[Math.random() * quotes.length | 0] })}>🎲 Random</button></div>
            {quotes.map(t => <div className="qq" key={t} onClick={() => set({ text: t })}>{t}</div>)}
            <p className="note">Drag the text on the design to move it.</p>
          </>}
          {tab === 'look' && <>
            <label>Photo filter</label>
            <div className="chips">{Object.keys(FX).map(f => <button key={f} className={f === m.fx ? 'on' : ''} onClick={() => set({ fx: f })}>{f}</button>)}</div>
            <label>Size</label>
            <div className="chips">{[['story', 'Story 9:16'], ['post', 'Post 4:5'], ['square', 'Square']].map(([k, l]) => <button key={k} className={k === m.ratio ? 'on' : ''} onClick={() => set({ ratio: k, adj: [] })}>{l}</button>)}</div>
            <p className="note">Filters apply to the whole photo. Faces are never reshaped or retouched.</p>
          </>}
          {tab === 'save' && <>
            <label>Quality</label>
            <div className="chips">{[[1080, 'Standard'], [1440, 'HD'], [2160, 'Ultra 4K']].map(([w, l]) => <button key={w} className={w === wd ? 'on' : ''} onClick={() => setWd(w)}>{l}</button>)}</div>
            <label>Format</label>
            <div className="chips">{['png', 'jpg'].map(f => <button key={f} className={f === fmt ? 'on' : ''} onClick={() => setFmt(f)}>{f.toUpperCase()}</button>)}</div>
            <p className="note">Output {wd} × {Math.round(wd * H / W)} px, no watermark.</p>
            <div className="row"><button className="p" onClick={download}>Download</button>{canShare && <button onClick={share}>Share</button>}</div>
            {msg && <p className="note">{msg}</p>}
          </>}
        </div>
        <nav>{[['photos', '🖼 Photos'], ['text', '✍️ Text'], ['look', '🎨 Look'], ['save', '⬇ Save']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg(''); }}>{l}</button>)}</nav>
      </div>
    </div>);
}
