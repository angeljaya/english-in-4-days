import { useBack } from '../utils/back';
import { useState, useEffect } from 'react';
import { GraduationCap, VolumeX, BookOpen, SlidersHorizontal, Sun, Moon, X, Plus, Save } from 'lucide-react';

const UI_KEY = 'english-4d-ui-prefs-v1';

const ACCENTS = [
  { name: 'Esmeralda', hex: '#10b981' },
  { name: 'Índigo', hex: '#6366f1' },
  { name: 'Ámbar', hex: '#f59e0b' },
  { name: 'Coral', hex: '#f43f5e' },
];

export default function Header({
  totalProgress = 0,
  rate,
  setRate,
  accent,
  setAccent,
  isSpeaking,
  onStop,
  onOpenReading,
  onAddWord,
  onBackup,
  source,
}) {
  const [openPrefs, setOpenPrefs] = useState(false);
  useBack(openPrefs, () => setOpenPrefs(false), 3);
  const [prefs, setPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(UI_KEY)) || {
        theme: 'light',
        font: 'sans',
        size: 'md',
        air: 'wide',
        color: '#10b981',
      };
    } catch {
      return { theme: 'light', font: 'sans', size: 'md', air: 'wide', color: '#10b981' };
    }
  });

  useEffect(() => {
    try { localStorage.setItem(UI_KEY, JSON.stringify(prefs)); } catch {}
    const root = document.documentElement;
    root.classList.toggle('theme-dark', prefs.theme === 'dark');
    root.classList.remove('font-sans', 'font-serif', 'font-mono');
    root.classList.add(`font-${prefs.font}`);
    root.classList.remove('size-sm', 'size-md', 'size-lg', 'size-xl');
    root.classList.add(`size-${prefs.size}`);
    root.classList.toggle('air-wide', prefs.air === 'wide');
    root.style.setProperty('--accent-color', prefs.color);
    const n = parseInt(String(prefs.color).slice(1), 16);
    root.style.setProperty('--accent-rgb', `${n >> 16} ${(n >> 8) & 255} ${n & 255}`);
  }, [prefs]);

  useEffect(() => {
    if (!openPrefs) return;
    const onKey = (e) => { if (e.key === 'Escape') setOpenPrefs(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPrefs]);

  const updatePref = (k, v) => setPrefs((p) => ({ ...p, [k]: v }));

  return (
    <>
      <header
        className="backdrop-blur-xl bg-ink/90 border-b border-white/5 transition-colors"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-accent/15 grid place-items-center flex-shrink-0">
                <GraduationCap className="w-5 h-5 text-accent" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-extrabold leading-tight truncate">SEVENGLISH</h1>
                <p className="text-[11px] text-slate-400 leading-tight">
                  {isSpeaking && source === 'device' ? 'Voz del celular' : <>Progreso: <span className="font-bold text-accent">{totalProgress}%</span></>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {isSpeaking && (
                <button
                  onClick={onStop}
                  className="h-9 px-2.5 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold flex items-center gap-1"
                >
                  <VolumeX className="w-4 h-4" /> Parar
                </button>
              )}

              

              <button
                onClick={onAddWord}
                aria-label="Añadir palabra de clase"
                className="h-9 w-9 rounded-xl bg-white/5 text-slate-200 grid place-items-center hover:bg-white/10"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenReading}
                aria-label="Modo lectura"
                className="h-9 w-9 rounded-xl bg-white/5 text-slate-200 grid place-items-center hover:bg-white/10"
              >
                <BookOpen className="w-4 h-4" />
              </button>

              <button
                onClick={() => setOpenPrefs(true)}
                aria-label="Estilo y voz"
                className="h-9 px-3 rounded-xl bg-accent text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Estilo</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-accent transition-all duration-500" style={{ width: `${totalProgress}%` }} />
          </div>
        </div>
      </header>

      {openPrefs && (
        <div className="fixed inset-0 z-[999] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 pb-20 sm:pb-4 animate-fade">
          <div className="card w-full max-w-md space-y-5 pb-6 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Personalizar Apariencia</h2>
              <button onClick={() => setOpenPrefs(false)} aria-label="Cerrar" className="p-1.5 rounded-lg bg-white/5">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-xs font-bold text-slate-400">Velocidad de voz</p>
                <span className="text-xs font-extrabold text-accent">{rate.toFixed(2)}x</span>
              </div>
              <input type="range" min="0.5" max="1.5" step="0.05" value={rate} aria-label="Velocidad de voz" onChange={(e) => setRate(parseFloat(e.target.value))} className="w-full cursor-pointer" style={{ accentColor: 'var(--accent-color)' }} />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>0.5x</span><span>1.0x</span><span>1.5x</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400 mb-2">Tema visual</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updatePref('theme', 'light')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border ${
                    prefs.theme === 'light' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <Sun className="w-4 h-4" /> Claro (Papel)
                </button>
                <button
                  onClick={() => updatePref('theme', 'dark')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border ${
                    prefs.theme === 'dark' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                  }`}
                >
                  <Moon className="w-4 h-4" /> Oscuro Elegante
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400 mb-2">Color principal</p>
              <div className="flex gap-2">
                {ACCENTS.map((c) => (
                  <button
                    key={c.hex}
                    onClick={() => updatePref('color', c.hex)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                      prefs.color === c.hex ? 'border-slate-400 scale-105' : 'border-transparent opacity-80'
                    }`}
                    style={{ backgroundColor: c.hex, color: '#fff' }}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400 mb-2">Tamaño de letra</p>
              <div className="grid grid-cols-4 gap-2">
                {[
                  ['sm', 'Pequeña'],
                  ['md', 'Normal'],
                  ['lg', 'Grande'],
                  ['xl', 'Extra'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => updatePref('size', id)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      prefs.size === id ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400 mb-2">Tipografía</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ['sans', 'Moderna'],
                  ['serif', 'Editorial'],
                  ['mono', 'Técnica'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => updatePref('font', id)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      prefs.font === id ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-bold text-slate-400 mb-2">Aire / Espaciado</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => updatePref('air', 'normal')}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      prefs.air === 'normal' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => updatePref('air', 'wide')}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      prefs.air === 'wide' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    Amplio
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 mb-2">Voz Humana (IA)</p>
                <select
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  className="w-full py-2 px-2.5 rounded-xl text-xs font-bold border border-white/10 bg-white/5 outline-none"
                >
                  <option value="en-US">[US] Andrew (Inglés US)</option>
                  <option value="en-US-female">[US] Jenny (Inglés US)</option>
                  <option value="en-GB">[UK] Sonia (Inglés UK)</option>
                  <option value="es">[BO] Sofía (Español)</option>
                  <option value="es-male">[MX] Jorge (Español)</option>
                </select>
              </div>
            </div>

            <button onClick={() => { setOpenPrefs(false); onBackup?.(); }} className="btn-ghost w-full text-sm flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Respaldar mi progreso
            </button>

            <button onClick={() => setOpenPrefs(false)} className="btn-primary w-full text-sm">
              Listo
            </button>
          </div>
        </div>
      )}
    </>
  );
}
