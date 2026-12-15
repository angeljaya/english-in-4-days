import DailyReview from './DailyReview';
import StudyHeatmaps from './StudyHeatmaps';
import { useState, useMemo } from 'react';
import { Volume2, Star, Shuffle, PlayCircle, Mic, Trash2, Eye, EyeOff, Square } from 'lucide-react';

// Mezcla simple de una lista
function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function WeakPoints({
  weak,
  onToggleWeak,
  onClear,
  speak,
  speakSequence,
  stop,
  isSpeaking,
}) {
  const [order, setOrder] = useState('recent'); // recent | random
  const [seed, setSeed] = useState(0);
  const [hideEs, setHideEs] = useState(false);
  const [revealed, setRevealed] = useState({});

  const items = useMemo(() => {
    const list = Object.values(weak).sort((a, b) => (b.at || 0) - (a.at || 0));
    return order === 'random' ? shuffled(list) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weak, order, seed]);

  if (items.length === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-6">
      <DailyReview weak={weak} speak={speak} />
      <StudyHeatmaps />
        <div className="card p-6 text-center animate-fade">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-warn/15 text-warn grid place-items-center">
            <Star className="w-6 h-6" />
          </div>
          <h2 className="mt-3 text-lg font-extrabold text-slate-100">Aún no tienes puntos débiles</h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Mientras estudias, toca la estrella ⭐ de cualquier palabra, frase, ejemplo o pregunta que te
            cueste trabajo. Aparecerán aquí para que las repases justo antes del examen.
          </p>
        </div>
      </main>
    );
  }

  const speakAll = () => speakSequence(items.map((i) => i.en), { pauseMs: 1200 });

  const confirmClear = () => {
    if (window.confirm('¿Quitar todas las frases de Puntos Débiles?')) onClear();
  };

  return (
    <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <DailyReview weak={weak} speak={speak} />
      <StudyHeatmaps />
      <div className="card p-4 animate-fade">
        <h2 className="text-lg font-extrabold text-slate-100">Mis Puntos Débiles</h2>
        <p className="text-xs text-slate-400 mt-1">
          {items.length} {items.length === 1 ? 'frase marcada' : 'frases marcadas'}. Repásalas en voz alta;
          cuando ya te salgan bien, quita la estrella.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={isSpeaking ? stop : speakAll}
            className={`${isSpeaking ? 'btn-danger' : 'btn-info'} text-xs flex items-center justify-center gap-1.5`}
          >
            {isSpeaking ? (
              <>
                <Square className="w-4 h-4" /> Detener
              </>
            ) : (
              <>
                <PlayCircle className="w-4 h-4" /> Escuchar todas
              </>
            )}
          </button>
          <button
            onClick={() => {
              setOrder('random');
              setSeed((s) => s + 1);
              setRevealed({});
            }}
            className="btn-ghost text-xs flex items-center justify-center gap-1.5"
          >
            <Shuffle className="w-4 h-4" /> Mezclar
          </button>
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              setHideEs((h) => !h);
              setRevealed({});
            }}
            className="btn-ghost text-xs flex items-center justify-center gap-1.5"
          >
            {hideEs ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {hideEs ? 'Mostrar español' : 'Ocultar español'}
          </button>
          <button
            onClick={confirmClear}
            className="btn-ghost text-xs flex items-center justify-center gap-1.5 text-danger"
          >
            <Trash2 className="w-4 h-4" /> Vaciar lista
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {items.map((item) => {
          const showEs = !hideEs || revealed[item.en];
          return (
            <div
              key={item.en}
              className="flex items-center gap-2 p-3 rounded-xl border bg-white/5 border-white/5 animate-fade"
            >
              <button
                onClick={() => speak(item.en)}
                className="flex-shrink-0 w-10 h-10 grid place-items-center rounded-lg bg-info/15 text-info hover:bg-info/25 active:scale-95 transition"
                aria-label={`Escuchar ${item.en}`}
              >
                <Volume2 className="w-5 h-5" />
              </button>

              <button
                onClick={() => setRevealed((r) => ({ ...r, [item.en]: !r[item.en] }))}
                className="flex-1 text-left min-w-0"
              >
                <p className="text-sm font-semibold text-slate-100">{item.en}</p>
                {item.es && (
                  <p className="text-xs text-slate-400">{showEs ? item.es : 'Toca para ver el significado'}</p>
                )}
              </button>

              <button
                onClick={() => onToggleWeak(item)}
                className="flex-shrink-0 w-8 h-8 grid place-items-center rounded-lg bg-warn/20 text-warn transition"
                aria-label={`Quitar ${item.en} de Puntos Débiles`}
              >
                <Star className="w-4 h-4" fill="currentColor" />
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-500 px-1 flex items-center gap-1">
        <Mic className="w-3 h-3" /> Consejo: escucha la frase y repítela en voz alta antes de pasar a la siguiente.
      </p>
    </main>
  );
}
