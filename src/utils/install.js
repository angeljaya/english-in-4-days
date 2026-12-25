// Instalación como app y conservación de datos
let deferred = null;
const subs = new Set();
const notify = () => subs.forEach((f) => f());

export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const canPrompt = () => !!deferred;
export const onInstallChange = (f) => { subs.add(f); return () => subs.delete(f); };

export async function promptInstall() {
  if (!deferred) return;
  const event = deferred;
  deferred = null;
  await event.prompt();
  notify();
}

export function setupInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
  // Pide al celular que no borre el progreso cuando le falte espacio
  navigator.storage?.persist?.().catch(() => {});
}
