import { useEffect, useRef, useState } from 'react';
import { TEMPLATES, CHIPS } from '../data/templates.js';
import { render } from '../editor/render.js';

export const modelOf = (t, pool, o = {}) => ({ W: 1080, H: 1920, t, pool, assign: null, adj: [], text: t.text, font: t.font, color: t.color, size: t.size, tx: t.tx, ty: t.ty, fx: t.fx, sel: -1, ...o });

function Thumb({ t, pool, fav, onFav, onOpen }) {
  const ref = useRef(), [vis, setVis] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!vis) return; let ok = true; document.fonts.load(`500 40px "${t.font}"`).catch(() => {}).then(() => ok && render(ref.current, modelOf(t, pool), 1 / 4.5)); return () => { ok = false; }; }, [vis, pool, t]);
  return (
    <div className="th">
      <canvas ref={ref} width={240} height={427} onClick={() => onOpen(t)} aria-label={t.name} />
      <button className="fv" aria-label="Save template" onClick={() => onFav(t.id)}>{fav ? '★' : '☆'}</button>
      <small>{t.name}</small>
    </div>);
}

export default function Gallery({ pool, onAdd, onOpen, favs, toggleFav, inst, onShowHint }) {
  const [chip, setChip] = useState('All'), file = useRef();
  const list = TEMPLATES.filter(t => chip === 'All' || (chip === '★ Saved' ? favs.includes(t.id) : t.tags.includes(chip)));
  return (
    <div className="gal">
      <header>
        <h1>SnapStyle Studio<small>Your Photo. Your Style. Your Story.</small></h1>
        {inst.canInstall && <button onClick={inst.install}>Install app</button>}
        {inst.showIosHint && <button onClick={onShowHint}>Install app</button>}
      </header>
      <section className="top">
        <div><b>{pool.length ? `${pool.length} photo${pool.length > 1 ? 's' : ''} added` : '1. Add your photos'}</b><p>{pool.length ? 'Every template below now shows your photos. Tap one to edit.' : 'Templates will preview with your own photos. Pick several for collages.'}</p></div>
        <button className="p" onClick={() => file.current.click()}>{pool.length ? 'Add more' : 'Add photos'}</button>
        <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={e => { onAdd([...e.target.files]); e.target.value = ''; }} />
      </section>
      <div className="chips">{CHIPS.map(c => <button key={c} className={c === chip ? 'on' : ''} onClick={() => setChip(c)}>{c}</button>)}</div>
      <p className="note">{pool.length ? '2. ' : ''}Pick a template · {list.length} designs</p>
      <div className="grid">{list.map(t => <Thumb key={t.id} t={t} pool={pool} fav={favs.includes(t.id)} onFav={toggleFav} onOpen={onOpen} />)}</div>
      {!list.length && <p className="note">Nothing saved yet. Tap ☆ on a template.</p>}
    </div>);
}
