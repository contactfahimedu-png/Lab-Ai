import { useState } from 'react';
import Gallery from './components/Gallery.jsx';
import Editor from './components/Editor.jsx';
import { SIZES } from './editor/render.js';
import { useInstall } from './hooks/useInstall.js';
import { useLocal } from './hooks/useLocal.js';

const OK = /^image\/(jpeg|png|webp)$/;
const loadImg = f => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = URL.createObjectURL(f); });

export default function App() {
  const [pool, setPool] = useState([]), [m, setM] = useState(null), [note, setNote] = useState(''), [hint, setHint] = useState(false);
  const [favs, setFavs] = useLocal('ss-fav', []), inst = useInstall();
  const slots = p => p.t.layout.slots(...SIZES[p.ratio]).length;

  const addPhotos = async files => {
    const good = files.filter(f => OK.test(f.type));
    setNote(good.length < files.length ? 'Only JPG, PNG and WEBP photos are supported.' : '');
    const imgs = (await Promise.all(good.map(loadImg))).filter(Boolean); if (!imgs.length) return;
    const old = pool.length; setPool([...pool, ...imgs]);
    setM(p => p && { ...p, assign: Array.from({ length: slots(p) }, (_, i) => old + i % imgs.length), adj: [] });
  };
  const replacePhoto = async f => {
    if (!f || !OK.test(f.type)) { setNote('Please choose a JPG, PNG or WEBP photo.'); return; }
    const im = await loadImg(f); if (!im) return; const old = pool.length; setPool([...pool, im]);
    setM(p => { const a = Array.from({ length: slots(p) }, (_, i) => p.assign?.[i] ?? (old ? i % old : old)); a[p.sel] = old; return { ...p, assign: a }; });
  };
  const open = t => setM({ t, ratio: 'story', assign: null, adj: [], text: t.text, font: t.font, color: t.color, size: t.size, tx: t.tx, ty: t.ty, fx: t.fx, sel: 0 });
  const toggleFav = id => setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);

  return (<>
    {hint && <div className="hint">On iPhone: tap Share, then “Add to Home Screen”. <button onClick={() => setHint(false)}>OK</button></div>}
    {note && <div className="hint" onClick={() => setNote('')}>{note}</div>}
    {m ? <Editor m={m} setM={setM} pool={pool} addPhotos={addPhotos} replacePhoto={replacePhoto} back={() => setM(null)} />
      : <Gallery pool={pool} onAdd={addPhotos} onOpen={open} favs={favs} toggleFav={toggleFav} inst={inst} onShowHint={() => setHint(true)} />}
  </>);
}
