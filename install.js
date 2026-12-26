// Installation als App (Android/Chrome über beforeinstallprompt, iPhone per Anleitung) und Offline-Betrieb
{
  const b = document.getElementById('inst'), msg = document.getElementById('msg');
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let ask = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; });
  addEventListener('appinstalled', () => { ask = null; b.hidden = true; });
  if (ios && !app) b.hidden = false;
  b.onclick = async () => {
    if (!ask) { msg.textContent = 'In Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen.'; return; }
    const a = ask; ask = null; b.hidden = true;
    try { await a.prompt(); await a.userChoice; } catch {}
  };
  // Neue Version nur beim Start übernehmen, nicht mitten im Auftrag
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const sw = navigator.serviceWorker, had = !!sw.controller; let busy = false, again = false;
    addEventListener('pointerdown', () => { busy = true; }, { once: true, capture: true });
    addEventListener('keydown', () => { busy = true; }, { once: true, capture: true });
    sw.addEventListener('controllerchange', () => { if (had && !again) { again = true; location.reload(); } });
    const take = w => { if (w && had && !busy) w.postMessage('jetzt'); };
    sw.register('sw.js', { updateViaCache: 'none' }).then(r => {
      take(r.waiting);
      r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') take(w); }); });
    }).catch(() => {});
  }
}
