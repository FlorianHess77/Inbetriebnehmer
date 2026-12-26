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
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
