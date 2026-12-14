import { useState, useMemo } from 'react';
import { Shuffle, Volume2, ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import { days } from '../data/studyData';

// Reúne todos los challenges del Día 3 + ejemplos de otros días
function buildQuizPool() {
  const pool = [];
  days.forEach((day) => {
    day.blocks.forEach((block) => {
      block.sections.forEach((section) => {
        if (section.type === 'modals') {
          section.cards.forEach((card) => {
            card.challenges.forEach((c) => {
              pool.push({
                id: `q-${card.n}-${c.slice(0, 20)}`,
                question: c,
                topic: card.name,
                formula: card.formula,
                example: card.examples.affirmative[0],
              });
            });
          });
        }
      });
    });
  });
  return pool;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizMode({ speak }) {
  const fullPool = useMemo(() => buildQuizPool(), []);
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
    setScore((s) => ({
      correct: s.correct + (ok ? 1 : 0),
      wrong: s.wrong + (ok ? 0 : 1),
    }));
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
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      {/* Marcador */}
      <div className="card p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-warn" />
          <span className="text-sm font-bold text-slate-100">
            {score.correct} ✓ · {score.wrong} ✗
          </span>
        </div>
        <button
          onClick={restart}
          className="btn-ghost text-xs flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
        </button>
      </div>

      {/* Pregunta */}
      <div className="card p-5 animate-fade">
        <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-2">
          {current.topic} · {index + 1} / {pool.length}
        </p>
        <p className="text-lg font-semibold text-slate-100 leading-snug">
          {current.question}
        </p>

        <button
          onClick={() => speak(current.question)}
          className="mt-3 btn-info flex items-center justify-center gap-2 text-sm w-full"
        >
          <Volume2 className="w-4 h-4" /> Escuchar pregunta
        </button>

        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="mt-2 btn-ghost w-full text-sm"
          >
            Ya respondí · ver pista y evaluarme
          </button>
        ) : (
          <div className="mt-3 space-y-2 animate-fade">
            <div className="p-3 rounded-xl bg-info/10 border border-info/20">
              <p className="text-[10px] font-bold text-info mb-1">Pista: fórmula de {current.topic}</p>
              <p className="text-sm text-slate-100 font-mono leading-relaxed">{current.formula}</p>
              <button
                onClick={() => speak(current.example)}
                className="mt-2 text-left text-sm text-slate-200 flex items-start gap-2"
              >
                <Volume2 className="w-4 h-4 text-info flex-shrink-0 mt-0.5" />
                <span>Ejemplo: {current.example}</span>
              </button>
            </div>
            <p className="text-sm text-slate-300 px-1">
              Responde en voz alta usando <b>{current.topic}</b>. ¿Te salió bien?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => mark(true)}
                className="btn bg-accent text-slate-900 text-sm"
              >
                Sí, correcto
              </button>
              <button
                onClick={() => mark(false)}
                className="btn bg-danger text-white text-sm"
              >
                No, repasar
              </button>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={next}
        className="btn-ghost w-full text-sm flex items-center justify-center gap-1.5"
      >
        Saltar <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}