import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdateBanner() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      const check = () => { if (navigator.onLine && !document.hidden) reg.update().catch(() => {}); };
      document.addEventListener('visibilitychange', check);
      setInterval(check, 30 * 60 * 1000);
    },
  });
  if (!needRefresh) return null;
  return (
    <div role="alert" className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border p-3 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent-color)' }}>
      <span className="text-sm font-semibold">Hay una versión nueva.</span>
      <button type="button" onClick={() => updateServiceWorker(true)} className="btn-primary text-sm">Actualizar</button>
    </div>
  );
}
