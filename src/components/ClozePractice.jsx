import { useState, useMemo } from 'react';
import { Volume2, ArrowRight, RotateCcw, Check, X } from 'lucide-react';
import { buildClozeExercises, makeOptions } from '../utils/cloze';
import { logError } from '../utils/analytics';
import { trackMission } from '../utils/habit';

const KIND = { aff: 'Afirmativo (+)', neg: 'Negativo (−)', q: 'Pregunta (?)' };
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function ClozePractice({ speak, markStudied, onToggleWeak, weak }) {
  const all = useMemo(buildClozeExercises, []);
  const [deck, setDeck] = useState(() => shuffle(all));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState({ ok: 0, bad: 0 });
  const ex = deck[i];
  const options = useMemo(() => (ex ? makeOptions(ex) : []), [ex]);

  if (!ex) return null;
  const answered = picked !== null;

  const choose = (opt) => {
    if (answered) return;
    setPicked(opt);
    const ok = opt === ex.answer;
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), bad: s.bad + (ok ? 0 : 1) }));
    markStudied?.();
    trackMission('drill');
    if (!ok) logError('grammar', ex.sentence);
    if (ok) speak(ex.sentence);
    else if (!weak?.[ex.sentence]) onToggleWeak?.({ en: ex.sentence, es: `Tarjeta ${ex.cardName} · ${KIND[ex.kind]}` });
  };

  const next = () => {
    setPicked(null);
    setI((n) => (n + 1 >= deck.length ? 0 : n + 1));
  };
  const restart = () => {
    setDeck(shuffle(all));
    setI(0);
    setPicked(null);
    setScore({ ok: 0, bad: 0 });
  };

  return (
    <div className="space-y-4 animate-fade">
      <div className="metric card p-3 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-100">
          {score.ok} ✓ · {score.bad} ✗
        </span>
        <span className="text-[11px] text-slate-500">
          {i + 1} / {deck.length}
        </span>
        <button onClick={restart} className="btn-ghost text-xs flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
        </button>
      </div>

      <div className="card p-5">
        <p className="text-[11px] font-bold text-info">
          Tarjeta {ex.cardName} · {KIND[ex.kind]}
        </p>
        <p className="mt-3 text-lg font-semibold text-slate-100 leading-relaxed">
          {ex.before}
          <span
            className={`inline-block min-w-[72px] px-2 mx-1 text-center rounded-lg border-b-2 ${
              !answered
                ? 'border-slate-500 text-transparent'
                : picked === ex.answer
                ? 'border-accent text-accent bg-accent/10'
                : 'border-danger text-danger bg-danger/10'
            }`}
          >
            {answered ? picked : '____'}
          </span>
          {ex.after}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {options.map((opt) => {
            const isRight = answered && opt === ex.answer;
            const isWrong = answered && opt === picked && opt !== ex.answer;
            return (
              <button
                key={opt}
                onClick={() => choose(opt)}
                disabled={answered}
                className={`btn text-sm border transition ${
                  isRight
                    ? 'bg-accent/20 border-accent text-accent'
                    : isWrong
                    ? 'bg-danger/20 border-danger text-danger'
                    : 'bg-white/5 border-white/10 text-slate-100 hover:bg-white/10'
                } ${answered && !isRight && !isWrong ? 'opacity-50' : ''}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/5 animate-fade">
            <p className={`text-sm font-bold flex items-center gap-1.5 ${picked === ex.answer ? 'text-accent' : 'text-danger'}`}>
              {picked === ex.answer ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              {picked === ex.answer ? '¡Correcto!' : `Era: ${ex.answer}`}
            </p>
            <p className="text-sm text-slate-200 mt-1">{ex.sentence}</p>
            <p className="text-[11px] text-slate-500 font-mono mt-2">{ex.formula}</p>
            {picked !== ex.answer && (
              <p className="text-[11px] text-warn mt-2">Se agregó a Mis Puntos Débiles para repasarla.</p>
            )}
            <button onClick={() => speak(ex.sentence)} className="mt-2 text-xs text-info flex items-center gap-1.5">
              <Volume2 className="w-4 h-4" /> Escuchar frase completa
            </button>
          </div>
        )}
      </div>

      {answered && (
        <button onClick={next} className="btn-primary w-full flex items-center justify-center gap-2">
          Siguiente <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
