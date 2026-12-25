import { useState, useEffect } from 'react';
import { X, Plus, Minus, Sun, Moon } from 'lucide-react';
import { days } from '../data/studyData';
import { isLabel } from '../utils/text';
import { getModelAnswer } from '../data/modelAnswers';

const SIZES = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'];
const PREF = 'english-4d-reading-v1';

// Línea en inglés: al tocarla se escucha
const En = ({ children, text, speak, className = '' }) => (
  <p onClick={() => speak?.(text ?? String(children))} className={`cursor-pointer ${className}`}>
    {children}
  </p>
);

export default function ReadingMode({ onClose, speak, weak }) {
  const [src, setSrc] = useState('day1');
  const [size, setSize] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PREF))?.size ?? 1; } catch { return 1; }
  });
  const [light, setLight] = useState(() => {
    try { return JSON.parse(localStorage.getItem(PREF))?.light ?? false; } catch { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem(PREF, JSON.stringify({ size, light })); } catch {}
  }, [size, light]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const day = days.find((d) => d.id === src);
  const fs = SIZES[size];
  const weakList = Object.values(weak || {});
  const theme = light ? 'bg-[#fbfaf6] text-slate-900' : 'bg-black text-slate-100';
  const sub = light ? 'text-slate-500' : 'text-slate-400';
  const rule = light ? 'border-slate-300' : 'border-white/15';

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto ${theme}`} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className={`sticky top-0 z-10 ${theme} border-b ${rule}`}>
        <div className="max-w-2xl mx-auto px-4 py-2 flex items-center gap-2">
          <div className="flex-1 flex gap-1 overflow-x-auto scroll-thin">
            {[...days.map((d) => [d.id, d.tab]), ['weak', `⭐ ${weakList.length}`]].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setSrc(id)}
                className={`px-3 h-9 rounded-lg text-xs font-bold whitespace-nowrap ${
                  src === id ? (light ? 'bg-slate-900 text-white' : 'bg-white text-black') : sub
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button onClick={() => setSize((s) => Math.max(0, s - 1))} className={`w-9 h-9 grid place-items-center ${sub}`} aria-label="Letra más pequeña"><Minus className="w-4 h-4" /></button>
          <button onClick={() => setSize((s) => Math.min(SIZES.length - 1, s + 1))} className={`w-9 h-9 grid place-items-center ${sub}`} aria-label="Letra más grande"><Plus className="w-4 h-4" /></button>
          <button onClick={() => setLight((l) => !l)} className={`w-9 h-9 grid place-items-center ${sub}`} aria-label="Cambiar fondo">{light ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}</button>
          <button onClick={onClose} className="w-9 h-9 grid place-items-center rounded-lg bg-danger/90 text-white" aria-label="Cerrar modo lectura"><X className="w-5 h-5" /></button>
        </div>
      </div>

      <article className={`max-w-2xl mx-auto px-5 py-6 pb-24 leading-relaxed ${fs}`}>
        <p className={`text-xs mb-4 ${sub}`}>Toca cualquier línea en inglés para escucharla.</p>

        {src === 'weak' && (
          <>
            <h1 className="text-2xl font-extrabold mb-4">Mis Puntos Débiles</h1>
            {weakList.length === 0 && <p className={sub}>Aún no marcaste frases con ⭐.</p>}
            {weakList.map((w) => (
              <div key={w.en} className={`py-3 border-b ${rule}`}>
                <En speak={speak} className="font-semibold">{w.en}</En>
                {!isLabel(w.es) && <p className={`text-[0.8em] ${sub}`}>{w.es}</p>}
              </div>
            ))}
          </>
        )}

        {day && (
          <>
            <h1 className="text-2xl font-extrabold">{day.title}</h1>
            <p className={`mb-6 ${sub} text-[0.85em]`}>{day.description}</p>
            {day.blocks.map((b) => (
              <section key={b.id} className="mb-10">
                <h2 className="text-lg font-extrabold mb-3">{b.title}</h2>
                {b.sections.map((s) => (
                  <div key={s.id} className="mb-6">
                    <h3 className={`font-bold mb-2 ${light ? 'text-emerald-700' : 'text-emerald-400'}`}>{s.title}</h3>

                    {s.type === 'modals' &&
                      s.cards.map((c) => (
                        <div key={c.n} className={`mb-8 pb-6 border-b ${rule}`}>
                          <p className="text-xl font-extrabold">{c.n}. {c.name}</p>
                          <p className={sub}>{c.use}</p>
                          <p className={`font-mono text-[0.85em] my-3 p-3 rounded-lg border ${rule}`}>{c.formula}</p>
                          {[['+', c.examples.affirmative], ['−', c.examples.negative], ['?', c.examples.question]].map(([sign, arr]) =>
                            arr.map((t) => (
                              <En key={t} text={t} speak={speak} className="mb-1"><b>{sign}</b>&nbsp; {t}</En>
                            ))
                          )}
                          <p className={`mt-4 mb-1 text-[0.75em] font-bold ${sub}`}>LECTURA</p>
                          <En speak={speak}>{c.reading}</En>
                          <p className={`mt-4 mb-1 text-[0.75em] font-bold ${sub}`}>CHALLENGES · RESPUESTA MODELO</p>
                          {c.challenges.map((t, i) => (
                            <div key={t} className="mb-3">
                              <En speak={speak} className="font-semibold">{t}</En>
                              <En text={getModelAnswer(c.n, i)} speak={speak} className={`text-[0.9em] ${sub}`}>→ {getModelAnswer(c.n, i)}</En>
                            </div>
                          ))}
                        </div>
                      ))}

                    {s.type === 'speech' && <En speak={speak}>{s.text}</En>}

                    {s.items &&
                      s.items.map((it, i) => (
                        <div key={i} className={`py-1.5 flex gap-3 justify-between border-b ${rule} border-dashed`}>
                          <En speak={speak} className="font-semibold">{it.en}</En>
                          <span className={`text-right text-[0.85em] ${sub}`}>{it.es}</span>
                        </div>
                      ))}
                  </div>
                ))}
              </section>
            ))}
          </>
        )}
      </article>
    </div>
  );
}
