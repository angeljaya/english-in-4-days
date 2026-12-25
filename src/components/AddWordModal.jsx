import React, { useState, useEffect } from 'react';
import { days } from '../data/studyData';
import { getCustomWords, saveCustomWord, deleteCustomWord } from '../utils/customWords';

function detectDefaultDay(activeTab) {
  if (/^day[1-7]$/.test(activeTab)) return activeTab;
  const dow = new Date().getDay();
  return `day${dow || 7}`;
}

export default function AddWordModal({ open, onClose, weakIds = [], onToggleWeak, speak: speakProp, activeTab }) {
  const [en, setEn] = useState('');
  const [es, setEs] = useState('');
  const [day, setDay] = useState(() => detectDefaultDay(activeTab));
  useEffect(() => {
    setDay(detectDefaultDay(activeTab));
  }, [activeTab, open]);
  const [words, setWords] = useState([]);
  const speak = speakProp || (() => {});

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    const sync = () => setWords(getCustomWords());
    sync();
    window.addEventListener('e4d-custom-words-updated', sync);
    return () => window.removeEventListener('e4d-custom-words-updated', sync);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    if (!en.trim() || !es.trim()) return;
    saveCustomWord({ en, es, day });
    setEn(''); setEs('');
  };

  return (
    <>
      {open && (
        <div onClick={() => onClose()} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' }} className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">Palabras nuevas de clase</h2>
              <button onClick={() => onClose()} style={{ color: 'var(--text-muted)' }} className="rounded px-2 py-1">✕</button>
            </div>
            <form onSubmit={handleSave} style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="space-y-3 rounded-xl border p-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input value={en} onChange={e => setEn(e.target.value)} placeholder="Inglés (ej. Schedule)" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="rounded-lg border px-3 py-2 text-sm" required />
                <input value={es} onChange={e => setEs(e.target.value)} placeholder="Español (ej. Horario)" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="rounded-lg border px-3 py-2 text-sm" required />
              </div>
              <div className="flex items-center justify-between gap-2">
                <select value={day} onChange={e => setDay(e.target.value)} style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="rounded-lg border px-2 py-1.5 text-xs">
                  {days.map((d, i) => <option key={d.id} value={d.id}>Día {i + 1} ({d.tab})</option>)}
                </select>
                <button type="submit" style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-lg px-4 py-1.5 text-xs font-semibold">Guardar</button>
              </div>
            </form>
            <div className="mt-4 space-y-2">
              {words.map(w => (
                <div key={w.id} style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="flex items-center justify-between rounded-xl border px-3 py-2">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span>{w.en}</span>
                      {w.phonetic && <span style={{ color: 'var(--accent-color)', backgroundColor: 'var(--bg-card)' }} className="rounded px-1.5 py-0.5 font-mono text-xs">/{w.phonetic}/</span>}
                      <span style={{ color: 'var(--text-muted)' }} className="text-[10px] uppercase">{(w.day || 'day1').replace('day', 'Día ')}</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)' }} className="text-xs">{w.es}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => speak(w.en)} style={{ backgroundColor: 'var(--bg-card)' }} className="rounded px-2 py-1 text-xs">🔊</button>
                    {onToggleWeak && <button onClick={() => onToggleWeak(w)} style={{ color: weakIds.includes(w.en) ? 'var(--accent-color)' : 'var(--text-muted)' }} className="rounded px-2 py-1 text-xs">{weakIds.includes(w.en) ? '★' : '☆'}</button>}
                    <button onClick={() => deleteCustomWord(w.id)} className="rounded px-2 py-1 text-xs text-rose-500">🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
