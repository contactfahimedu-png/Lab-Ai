import { useCallback, useEffect, useRef, useState } from 'react';
import { render } from './editor/render.js';
import { DEFAULT, patchLayer } from './editor/state.js';
import { analyze } from './ai/analyze.js';
import { useInstall } from './hooks/useInstall.js';
import { useLocal } from './hooks/useLocal.js';
import { putDesign, allDesigns, delDesign, clearDesigns } from './utils/idb.js';
import { Design, Quotes, TextPanel, Adjust, Export, Saved, About } from './components/Panels.jsx';

const TABS = ['Design', 'Quotes', 'Text', 'Adjust', 'Export', 'Saved', 'About'];
const fontsReady = s => Promise.all(s.layers.map(L => document.fonts.load(`${L.weight} 40px "${L.font}"`))).catch(() => {});

export default function App() {
  const [s, setS] = useState(DEFAULT), sRef = useRef(s), hist = useRef({ p: [], f: [], t: 0 });
  const [img, setImg] = useState(null), [blob, setBlob] = useState(null), [A, setA] = useState(null), [seed, setSeed] = useState(0);
  const [tab, setTab] = useState(0), [open, setOpen] = useState(true), [orig, setOrig] = useState(false), [msg, setMsg] = useState(''), [hint, setHint] = useState(false);
  const [favT, setFavT] = useLocal('ss-favT', []), [favQ, setFavQ] = useLocal('ss-favQ', []), [saved, setSaved] = useState([]);
  const cv = useRef(null), file = useRef(null), drag = useRef(false), inst = useInstall();

  const set = useCallback(u => {
    const prev = sRef.current, n = typeof u === 'function' ? u(prev) : { ...prev, ...u }, h = hist.current, t = Date.now();
    if (n === prev) return;
    if (t - h.t > 700) { h.p.push(prev); h.p = h.p.slice(-50); }
    h.t = t; h.f = []; sRef.current = n; setS(n);
  }, []);
  const undo = () => { const h = hist.current; if (!h.p.length) return; h.f.push(sRef.current); sRef.current = h.p.pop(); setS(sRef.current); };
  const redo = () => { const h = hist.current; if (!h.f.length) return; h.p.push(sRef.current); sRef.current = h.f.pop(); setS(sRef.current); };
  const reset = () => { hist.current.p.push(sRef.current); sRef.current = { ...DEFAULT, layers: DEFAULT.layers.map(l => ({ ...l })) }; setS(sRef.current); };

  const loadBlob = useCallback(b => new Promise(res => {
    const im = new Image(), url = URL.createObjectURL(b);
    im.onload = () => { setImg(im); setBlob(b); setA(analyze(im)); setSeed(0); setMsg(''); res(true); };
    im.onerror = () => { setMsg('Could not read that image.'); res(false); }; im.src = url;
  }), []);
  const pickFile = f => { if (!f) return; if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setMsg('Please choose a JPG, PNG or WEBP image.'); return; } loadBlob(f); };

  useEffect(() => { allDesigns().then(setSaved).catch(() => {}); }, []);
  useEffect(() => {
    const over = e => e.preventDefault(), drop = e => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); };
    window.addEventListener('dragover', over); window.addEventListener('drop', drop);
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('drop', drop); };
  }, []);
  const pk = Math.min(1, 720 / Math.max(s.W, s.H));
  useEffect(() => {
    let ok = true;
    fontsReady(s).then(() => { if (ok && cv.current) render(cv.current, img, s, pk, orig); });
    return () => { ok = false; };
  }, [s, img, orig, pk]);

  const pos = e => { const r = cv.current.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  const down = e => {
    const [x, y] = pos(e); let b = 0, bd = 9;
    sRef.current.layers.forEach((L, i) => { const d = Math.hypot(L.x - x, L.y - y); if (d < bd) { bd = d; b = i; } });
    drag.current = true; e.currentTarget.setPointerCapture(e.pointerId);
    set(p => ({ ...p, sel: b, layers: p.layers.map((L, i) => i === b ? { ...L, x, y } : L) }));
  };
  const move = e => { if (!drag.current) return; const [x, y] = pos(e); set(p => patchLayer(p, { x, y })); };

  const exportImg = async ({ k, fmt, q }) => {
    if (!img) { setMsg('Upload a photo first.'); return; }
    await fontsReady(sRef.current);
    const o = document.createElement('canvas'); render(o, img, sRef.current, k, false);
    o.toBlob(b => {
      if (!b) { setMsg('Export failed. Try a lower resolution.'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b);
      a.download = `snapstyle-${o.width}x${o.height}.${fmt === 'jpeg' ? 'jpg' : fmt}`; a.click(); setMsg(`Saved ${o.width}×${o.height} ${fmt.toUpperCase()}.`);
    }, 'image/' + fmt, q);
  };
  const save = async () => {
    if (!img || !blob) { setMsg('Upload a photo first.'); return; }
    const d = { id: Date.now(), blob, state: sRef.current, thumb: cv.current.toDataURL('image/jpeg', .5) };
    try { await putDesign(d); setSaved(await allDesigns()); setMsg('Design saved in this browser.'); } catch { setMsg('Saving is not available in this browser.'); }
  };
  const openSaved = async d => { await loadBlob(d.blob); hist.current = { p: [], f: [], t: 0 }; sRef.current = d.state; setS(d.state); };
  const clearAll = async () => { try { await clearDesigns(); } catch {} setSaved([]); setFavT([]); setFavQ([]); setMsg('Saved data removed.'); };
  const toggle = (arr, setArr) => v => setArr(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v]);

  return (
    <div className="app">
      <header>
        <h1>SnapStyle Studio<small>Your Photo. Your Style. Your Story.</small></h1>
        <button onClick={undo} aria-label="Undo">↶</button><button onClick={redo} aria-label="Redo">↷</button><button onClick={reset}>Reset</button>
        {inst.canInstall && <button className="p" onClick={inst.install}>Install app</button>}
        {inst.showIosHint && <button className="p" onClick={() => setHint(true)}>Install app</button>}
      </header>
      {hint && <div className="hint">On iPhone: tap the Share button, then “Add to Home Screen”. <button onClick={() => setHint(false)}>OK</button></div>}
      <main>
        <section className="stage">
          {img ? <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = false; }} onPointerCancel={() => { drag.current = false; }} />
            : <div className="hero"><h2>Turn any photo into a story</h2><p>Upload a photo, pick a template, add a quote, download in high quality. Free, private, no account.</p>
              <div className="row c"><button className="p" onClick={() => file.current.click()}>Upload Photo</button><button onClick={() => { setTab(0); setOpen(true); }}>Explore Templates</button></div>
              <ol><li>Upload your photo</li><li>Pick a recommended design</li><li>Edit text and effects</li><li>Download, no watermark</li></ol></div>}
          {msg && <div className="note">{msg}</div>}
        </section>
        <aside className={open ? '' : 'shut'}>
          <nav>{TABS.map((t, i) => <button key={t} className={i === tab ? 'on' : ''} onClick={() => { setTab(i); setOpen(true); }}>{t}</button>)}<button className="tog" onClick={() => setOpen(!open)} aria-label="Toggle panel">{open ? '▾' : '▴'}</button></nav>
          {open && <div className="body">
            {tab === 0 && <Design s={s} set={set} A={A} seed={seed} more={() => setSeed(x => x + 1)} favT={favT} toggleFav={toggle(favT, setFavT)} hasImg={!!img} pick={() => file.current.click()} />}
            {tab === 1 && <Quotes set={set} favQ={favQ} toggleQ={toggle(favQ, setFavQ)} />}
            {tab === 2 && <TextPanel s={s} set={set} />}
            {tab === 3 && <Adjust s={s} set={set} setOrig={setOrig} />}
            {tab === 4 && <Export s={s} onExport={exportImg} msg={msg} />}
            {tab === 5 && <Saved saved={saved} onSave={save} onOpen={openSaved} onDelete={async id => { await delDesign(id); setSaved(await allDesigns()); }} onClear={clearAll} />}
            {tab === 6 && <About />}
          </div>}
        </aside>
      </main>
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => { pickFile(e.target.files[0]); e.target.value = ''; }} />
    </div>
  );
}
