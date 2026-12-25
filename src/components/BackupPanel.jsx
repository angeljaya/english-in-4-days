import React, { useState, useRef } from 'react';
import { localDateKey } from '../utils/analytics';
import { isOurs, isValid, markBackup, backupDue, startNewWeek, readJSON } from '../utils/storage';

const box = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };

export default function BackupPanel({ open, onClose }) {
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);

  const collect = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isOurs(k)) data[k] = localStorage.getItem(k);
    }
    return { count: Object.keys(data).length, body: JSON.stringify({ app: 'sevenglish', version: 2, date: new Date().toISOString(), data }) };
  };

  const exportData = () => {
    try {
      const { body, count } = collect();
      const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `respaldo-sevenglish-${localDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      markBackup();
      setMsg(`Listo: respaldo guardado (${count} datos). B\u00fascalo en Descargas.`);
    } catch {
      setMsg('No se pudo crear el respaldo.');
    }
  };

  // Se comparte como .txt porque Android no permite compartir archivos .json
  const shareData = async () => {
    const file = new File([collect().body], `respaldo-sevenglish-${localDateKey()}.txt`, { type: 'text/plain' });
    if (!navigator.canShare?.({ files: [file] })) { setMsg('Este navegador no permite compartir. Usa "Guardar respaldo".'); return; }
    try {
      await navigator.share({ files: [file], title: 'Respaldo SEVENGLISH' });
      markBackup();
      setMsg('Respaldo compartido. Comprueba que llegó a WhatsApp o Drive.');
    } catch (err) {
      if (err?.name !== 'AbortError') setMsg('No se pudo compartir. Usa "Guardar respaldo".');
    }
  };

  const newWeek = () => {
    if (!window.confirm('Se desmarcarán las lecciones de los 7 días para cursarlos de nuevo. Tu racha, tus palabras, tus débiles y tu memoria de repaso se conservan. ¿Continuar?')) return;
    startNewWeek();
    window.location.reload();
  };

  const importData = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const obj = JSON.parse(await file.text());
      const entries = Object.entries(obj.data || {}).filter(([k, v]) => isOurs(k) && typeof v === 'string' && isValid(k, v));
      if (!['sevenglish', 'english-in-4-days'].includes(obj.app) || !entries.length) { setMsg('Ese archivo no es un respaldo válido.'); return; }
      if (!window.confirm(`Se reemplazará tu progreso actual por el del respaldo (${entries.length} datos). ¿Continuar?`)) return;
      // Reemplazo completo. Los respaldos antiguos no traían Entrevista ni guion: esos se conservan.
      const current = Object.keys(localStorage).filter((k) => isOurs(k) && (obj.version >= 2 || !k.startsWith('oral-')));
      const before = current.map((k) => [k, localStorage.getItem(k)]);
      try {
        current.forEach((k) => localStorage.removeItem(k));
        entries.forEach(([k, v]) => localStorage.setItem(k, v));
      } catch (err) {
        before.forEach(([k, v]) => localStorage.setItem(k, v));
        throw err;
      }
      window.location.reload();
    } catch {
      setMsg('No se pudo restaurar. Tu progreso no se cambió.');
    }
  };

  return (
    <>
      {open && (
        <div onClick={() => onClose()} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div onClick={(e) => e.stopPropagation()} style={box} className="w-full max-w-sm space-y-3 rounded-2xl border p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Respaldar mi progreso</h2>
              <button type="button" onClick={() => onClose()} style={{ color: 'var(--text-muted)' }} className="px-2 py-1">&times;</button>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs">Guarda en un archivo tus frases d&eacute;biles, repasos, racha y palabras de clase. Sirve para pasarlos a otro aparato o recuperarlos.</p>
            {backupDue() && <p className="text-xs font-semibold text-amber-500">Te conviene guardar un respaldo ahora.</p>}
            <button type="button" onClick={exportData} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="w-full rounded-xl py-2.5 text-sm font-semibold">Guardar respaldo</button>
            <button type="button" onClick={shareData} style={soft} className="w-full rounded-xl border py-2.5 text-sm font-semibold">Compartir (WhatsApp / Drive)</button>
            <button type="button" onClick={() => fileRef.current && fileRef.current.click()} style={soft} className="w-full rounded-xl border py-2.5 text-sm font-semibold">Restaurar desde un archivo</button>
            <input ref={fileRef} type="file" accept=".json,.txt,application/json,text/plain" onChange={importData} className="hidden" />
            <div style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3">
              <p style={{ color: 'var(--text-muted)' }} className="text-xs">Semana de curso actual: {readJSON('e4d_week_v1', { n: 1 }).n}</p>
              <button type="button" onClick={newWeek} style={soft} className="w-full rounded-xl border py-2.5 text-sm font-semibold">Iniciar nueva semana de curso</button>
            </div>
            {msg && <p style={{ color: 'var(--text-muted)' }} className="text-xs">{msg}</p>}
          </div>
        </div>
      )}
    </>
  );
}
