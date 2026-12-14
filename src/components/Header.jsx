import { useState, useEffect } from 'react';
import { GraduationCap, VolumeX, BookOpen, SlidersHorizontal, Sun, Moon, X } from 'lucide-react';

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
}) {
  const [openPrefs, setOpenPrefs] = useState(false);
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
  }, [prefs]);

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
                <h1 className="text-sm font-extrabold leading-tight truncate">English Sprint</h1>
                <p className="text-[11px] text-slate-400 leading-tight">
                  Progreso: <span className="font-bold text-accent">{totalProgress}%</span>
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
                onClick={() => setRate(rate === 1.0 ? 0.7 : 1.0)}
                className="h-9 px-2.5 rounded-xl bg-white/5 text-xs font-bold text-slate-200 hover:bg-white/10"
              >
                {rate === 1.0 ? '1.0x' : '0.7x'}
              </button>

              <button
                onClick={onOpenReading}
                className="h-9 w-9 rounded-xl bg-white/5 text-slate-200 grid place-items-center hover:bg-white/10"
              >
                <BookOpen className="w-4 h-4" />
              </button>

              <button
                onClick={() => setOpenPrefs(true)}
                className="h-9 px-3 rounded-xl bg-accent text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Estilo</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-accent transition-all duration-500" style={{ width: `${totalProgress}%` }} />
          </div>
        </div>
      </header>

      {openPrefs && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade">
          <div className="card w-full max-w-md space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Personalizar Apariencia</h2>
              <button onClick={() => setOpenPrefs(false)} className="p-1.5 rounded-lg bg-white/5">
                <X className="w-4 h-4" />
              </button>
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
              <p className="text-xs font-bold text-slate-400 mb-2">Tama?o de letra</p>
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
                <p className="text-xs font-bold text-slate-400 mb-2">Acento de voz</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setAccent('en-US')}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      accent === 'en-US' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    US
                  </button>
                  <button
                    onClick={() => setAccent('en-GB')}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      accent === 'en-GB' ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    UK
                  </button>
                </div>
              </div>
            </div>

            <button onClick={() => setOpenPrefs(false)} className="btn-primary w-full text-sm">
              Listo
            </button>
          </div>
        </div>
      )}
    </>
  );
}
