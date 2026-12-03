const open = () => new Promise((res, rej) => { const r = indexedDB.open('snapstyle', 1); r.onupgradeneeded = () => r.result.createObjectStore('designs', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction('designs', mode), q = fn(t.objectStore('designs')); t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error); }); };
export const putDesign = d => tx('readwrite', s => s.put(d));
export const allDesigns = () => tx('readonly', s => s.getAll());
export const delDesign = id => tx('readwrite', s => s.delete(id));
export const clearDesigns = () => tx('readwrite', s => s.clear());
