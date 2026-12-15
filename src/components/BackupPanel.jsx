import React, { useState, useRef } from 'react';
import { localDateKey } from '../utils/analytics';

const isOurs = (k) => /^(e4d|english-4d)/.test(k || '');
const box = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };

export default function BackupPanel() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);

  const exportData = () => {
    try {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (isOurs(k)) data[k] = localStorage.getItem(k);
      }
      const body = JSON.stringify({ app: 'english-in-4-days', version: 1, date: new Date().toISOString(), data });
      const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo-english4days-${localDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      setMsg(`Listo: respaldo guardado (${Object.keys(data).length} datos). B\u00fascalo en Descargas.`);
    } catch {
      setMsg('No se pudo crear el respaldo.');
    }
  };

  const importData = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      const entries = Object.entries(obj.data || {}).filter(([k, v]) => isOurs(k) && typeof v === 'string');
      if (obj.app !== 'english-in-4-days' || !entries.length) { setMsg('Ese archivo no es un respaldo v\u00e1lido.'); return; }
      if (!window.confirm(`Se reemplazar\u00e1 tu progreso actual por el del respaldo (${entries.length} datos). \u00bfContinuar?`)) return;
      entries.forEach(([k, v]) => localStorage.setItem(k, v));
      window.location.reload();
    } catch {
      setMsg('No se pudo leer el archivo.');
    }
  };

  return (
    <>
      <button type="button" onClick={() => { setMsg(''); setOpen(true); }} aria-label="Respaldar progreso" style={box} className="fixed bottom-6 left-4 z-40 rounded-full border px-3 py-3 text-base shadow-lg">{'\uD83D\uDCBE'}</button>
      {open && (
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div onClick={(e) => e.stopPropagation()} style={box} className="w-full max-w-sm space-y-3 rounded-2xl border p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Respaldar mi progreso</h2>
              <button type="button" onClick={() => setOpen(false)} style={{ color: 'var(--text-muted)' }} className="px-2 py-1">&times;</button>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs">Guarda en un archivo tus frases d&eacute;biles, repasos, racha y palabras de clase. Sirve para pasarlos a otro aparato o recuperarlos.</p>
            <button type="button" onClick={exportData} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="w-full rounded-xl py-2.5 text-sm font-semibold">Guardar respaldo</button>
            <button type="button" onClick={() => fileRef.current && fileRef.current.click()} style={soft} className="w-full rounded-xl border py-2.5 text-sm font-semibold">Restaurar desde un archivo</button>
            <input ref={fileRef} type="file" accept=".json,application/json" onChange={importData} className="hidden" />
            {msg && <p style={{ color: 'var(--text-muted)' }} className="text-xs">{msg}</p>}
          </div>
        </div>
      )}
    </>
  );
}
