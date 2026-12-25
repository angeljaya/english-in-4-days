import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { isStandalone, isIOS, canPrompt, promptInstall, onInstallChange } from '../utils/install';
import { readJSON, writeJSON } from '../utils/storage';

const HIDE_DAYS = 14;

export default function InstallCard({ openBackup }) {
  const [, refresh] = useState(0);
  const [hidden, setHidden] = useState(() => Date.now() - readJSON('e4d_install_hidden_v1', 0) < HIDE_DAYS * 86400000);
  useEffect(() => onInstallChange(() => refresh((n) => n + 1)), []);
  const ios = isIOS();
  if (hidden || isStandalone() || (!ios && !canPrompt())) return null;
  return (
    <section aria-label="Instalar la app" className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-bold text-slate-100">📲 Instala SEVENGLISH en tu celular</p>
        <button type="button" aria-label="Ocultar aviso de instalación" onClick={() => { writeJSON('e4d_install_hidden_v1', Date.now()); setHidden(true); }} className="p-1"><X className="h-4 w-4" /></button>
      </div>
      {ios ? (
        <>
          <p className="mt-1 text-xs text-slate-300">1. Si ya estudiaste aquí, guarda primero un respaldo: la app instalada empieza vacía.</p>
          <p className="mt-1 text-xs text-slate-300">2. En Safari toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.</p>
          <p className="mt-1 text-xs text-slate-300">3. Abre la app desde su icono y restaura el respaldo.</p>
          <button type="button" onClick={openBackup} className="btn-ghost mt-2 w-full text-xs">Guardar respaldo</button>
        </>
      ) : (
        <>
          <p className="mt-1 text-xs text-slate-300">Se abre como una app y tus datos quedan mejor protegidos.</p>
          <button type="button" onClick={promptInstall} className="btn-primary mt-2 w-full text-sm">Instalar</button>
        </>
      )}
    </section>
  );
}
