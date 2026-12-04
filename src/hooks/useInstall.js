import { useEffect, useState } from 'react';
export function useInstall() {
  const [ev, setEv] = useState(null), [done, setDone] = useState(false);
  useEffect(() => {
    const a = e => { e.preventDefault(); setEv(e); }, b = () => setDone(true);
    window.addEventListener('beforeinstallprompt', a); window.addEventListener('appinstalled', b);
    return () => { window.removeEventListener('beforeinstallprompt', a); window.removeEventListener('appinstalled', b); };
  }, []);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return { canInstall: !!ev && !done && !standalone, showIosHint: ios && !standalone && !ev,
    install: async () => { if (!ev) return; ev.prompt(); await ev.userChoice; setEv(null); } };
}
