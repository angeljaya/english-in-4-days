import { useState, useMemo } from 'react';
import { Volume2 } from 'lucide-react';
import { diagnosticQuestions, scoreDiagnostic } from '../data/diagnostic';
import { days } from '../data/studyData';
import { useSpeech } from '../hooks/useSpeech';
import { useKeys } from '../hooks/useKeys';
import { shuffle } from '../utils/drills';
import { readJSON, writeJSON } from '../utils/storage';
import { PLAN } from '../utils/placement';
import { useBack } from '../utils/back';

const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const primary = { backgroundColor: 'var(--accent-color)', color: '#fff' };
const card = { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' };

export default function Placement({ onGo, markStudied }) {
  const { speak, stop } = useSpeech();
  const [i, setI] = useState(-1); // -1 = portada
  const [draft] = useState(() => readJSON('e4d_placement_draft_v1', null)); // diagnóstico a medias
  const [answers, setAnswers] = useState(draft?.answers || {});
  const [result, setResult] = useState(() => readJSON('e4d_placement_v1', null));
  const deck = useMemo(() => diagnosticQuestions.map((q) => ({ ...q, options: shuffle(q.options) })), []);
  const q = deck[i];

  useBack(i >= 0, () => { stop(); setI(i - 1); }); // "atrás" = pregunta anterior
  const pending = Object.keys(answers).length;
  const resume = () => { const k = Math.min(pending, deck.length - 1); setResult(null); setI(k); if (deck[k].audio) speak(deck[k].audio); };

  const start = () => { setAnswers({}); setResult(null); setI(0); if (deck[0].audio) speak(deck[0].audio); };
  const choose = (opt) => {
    const all = { ...answers, [q.id]: opt || '' };
    setAnswers(all);
    writeJSON('e4d_placement_draft_v1', { answers: all });
    stop();
    if (i + 1 < deck.length) {
      setI(i + 1);
      if (deck[i + 1].audio) speak(deck[i + 1].audio);
      return;
    }
    const saved = { level: scoreDiagnostic(all).level, date: Date.now() };
    writeJSON('e4d_placement_v1', saved);
    localStorage.removeItem('e4d_placement_draft_v1');
    setAnswers({});
    markStudied?.();
    setResult(saved);
    setI(-1);
  };
  useKeys(Object.fromEntries([0, 1, 2, 3].map((k) => [String(k + 1), () => q && choose(q.options[k])])));

  if (q) {
    return (
      <div style={card} className="space-y-3 rounded-2xl border p-4 animate-fade">
        <div role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={deck.length} aria-label="Avance del diagnóstico" style={soft} className="h-2 overflow-hidden rounded-full">
          <div style={{ ...primary, width: `${((i + 1) / deck.length) * 100}%` }} className="h-full transition-all" />
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Pregunta {i + 1} de {deck.length}</p>
        <p className="text-base font-bold">{q.prompt}</p>
        {q.audio && <button type="button" onClick={() => speak(q.audio)} style={soft} className="flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold"><Volume2 className="h-4 w-4" /> Escuchar</button>}
        {q.options.map((o) => (
          <button key={`${q.id}-${o}`} type="button" onClick={() => choose(o)} style={soft} className="min-h-[48px] w-full rounded-xl border px-3 py-2 text-left text-sm font-semibold">{o}</button>
        ))}
        <button type="button" onClick={() => choose('')} className="w-full py-2 text-xs underline">No lo sé</button>
      </div>
    );
  }

  const plan = result && PLAN[result.level];
  const day = plan && days.find((d) => d.id === plan[0]);
  return (
    <div style={card} className="space-y-3 rounded-2xl border p-5 text-center animate-fade">
      {day && !pending ? (
        <>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Tu nivel estimado</p>
          <p className="text-4xl font-extrabold" style={{ color: 'var(--accent-color)' }}>{result.level}</p>
          <p className="text-base font-bold">Empieza por el {day.tab}: {day.title}</p>
          <p className="text-sm">{plan[1]}</p>
          <button type="button" onClick={() => onGo(day.id)} style={primary} className="w-full rounded-xl py-3 text-sm font-bold">Ir al {day.tab}</button>
          <button type="button" onClick={start} style={soft} className="w-full rounded-xl border py-2.5 text-xs font-semibold">Repetir diagnóstico</button>
        </>
      ) : (
        <>
          <p className="text-lg font-extrabold">Diagnóstico de nivel A1 a C1</p>
          <p className="text-sm">30 preguntas, unos 10 minutos. Si no sabes una, toca “No lo sé”: así el resultado es más fiel.</p>
          {pending > 0 && <button type="button" onClick={resume} style={primary} className="w-full rounded-xl py-3 text-sm font-bold">Continuar ({pending} respondidas)</button>}
          <button type="button" onClick={start} style={pending ? soft : primary} className="w-full rounded-xl py-3 text-sm font-bold">{pending ? 'Empezar de nuevo' : 'Empezar'}</button>
        </>
      )}
      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Es una orientación, no una certificación oficial.</p>
    </div>
  );
}
