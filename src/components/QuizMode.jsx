import { useState, useMemo } from 'react';
import { Volume2, ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { getAllChallenges } from '../data/challenges';
import { logError } from '../utils/analytics';
import { trackMission } from '../utils/habit';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizMode({ speak, markStudied, onAddWeak }) {
  const fullPool = useMemo(() => getAllChallenges(), []);
  const [pool, setPool] = useState(() => shuffle(fullPool));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ correct: 0, wrong: 0 });
  const current = pool[index];

  const next = () => {
    setIndex((i) => (i + 1 >= pool.length ? 0 : i + 1));
    setRevealed(false);
  };
  const mark = (ok) => {
    markStudied?.();
    trackMission('drill');
    if (!ok) logError('grammar', current.model);
    if (!ok) onAddWeak?.({ en: current.model, es: `Pregunta · ${current.text}`, day: 'Quiz' });
    setScore((s) => ({ correct: s.correct + (ok ? 1 : 0), wrong: s.wrong + (ok ? 0 : 1) }));
    next();
  };
  const restart = () => {
    setPool(shuffle(fullPool));
    setIndex(0);
    setRevealed(false);
    setScore({ correct: 0, wrong: 0 });
  };
  if (!current) return null;

  return (
    <div className="space-y-4 animate-fade">
      <div className="metric card p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-warn" />
          <span className="text-sm font-bold text-slate-100">
            {score.correct} ✓ · {score.wrong} ✗
          </span>
        </div>
        <button onClick={restart} className="btn-ghost text-xs flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
        </button>
      </div>

      <div className="card p-5">
        <p className="text-[11px] font-bold text-info mb-2">
          {current.card} · {index + 1} / {pool.length}
        </p>
        <p className="text-lg font-semibold text-slate-100 leading-snug">{current.text}</p>
        <button onClick={() => speak(current.text)} className="mt-3 btn-info flex items-center justify-center gap-2 text-sm w-full">
          <Volume2 className="w-4 h-4" /> Escuchar pregunta
        </button>

        {!revealed ? (
          <button onClick={() => setRevealed(true)} className="mt-2 btn-ghost w-full text-sm">
            Ya respondí · ver modelo y evaluarme
          </button>
        ) : (
          <div className="mt-3 space-y-2 animate-fade">
            <div className="p-3 rounded-xl bg-accent/10 border border-accent/20">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] font-bold text-accent">Respuesta modelo</p>
                <button onClick={() => speak(current.model)} className="w-8 h-8 grid place-items-center rounded-lg bg-accent/15 text-accent" aria-label="Escuchar modelo">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-100">{current.model}</p>
              <p className="text-[11px] text-slate-500 font-mono mt-2">{current.formula}</p>
            </div>
            <p className="text-sm text-slate-300 px-1">
              Responde en voz alta usando <b>{current.card}</b>. ¿Te salió bien?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => mark(true)} className="btn bg-accent text-slate-900 text-sm">Sí, correcto</button>
              <button onClick={() => mark(false)} className="btn bg-danger text-white text-sm">No, repasar (guardar)</button>
            </div>
          </div>
        )}
      </div>

      <button onClick={next} className="btn-ghost w-full text-sm flex items-center justify-center gap-1.5">
        Saltar <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
