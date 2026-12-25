import { useState, useMemo, useEffect, useRef } from 'react';
import { Volume2, Mic, Square, CheckCircle2 } from 'lucide-react';
import { useRecognition } from '../hooks/useRecognition';
import { useSpeech } from '../hooks/useSpeech';
import { analyzeSpeech, compareSpeech } from '../utils/diff';
import { MODES, coursePhrases, toPhrase, effectiveMode, makeBlank, isExact, shuffle } from '../utils/drills';
import { logError, errorPhrases, ERROR_CATS } from '../utils/analytics';
import { reviewSRSCard } from '../utils/srs';
import { trackMission } from '../utils/habit';
import { useNoMic } from '../utils/noMic';
import WordOrder from './WordOrder';
import { useKeys } from '../hooks/useKeys';
import CoachPanel from './CoachPanel';

// Reconocer pesa menos que recordar de memoria
const WEIGHT = { order: 0.5, complete: 0.35, dictation: 0.75, translate: 1 };
const MODE_CAT = { order: 'grammar', dictation: 'listening', complete: 'vocabulary', translate: 'pronunciation' };
const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const primary = { backgroundColor: 'var(--accent-color)', color: '#fff' };

// Ejercicios variados. category = practica los errores de ese tipo; weak = tus frases falladas
export default function Drills({ weak = {}, category, speak, markStudied, onAddWeak, onMaster, onlyWeak }) {
  const noMic = useNoMic();
  const { recogLang } = useSpeech();
  const rec = useRecognition(recogLang);
  const course = useMemo(coursePhrases, []);
  const build = () => {
    const mine = category ? errorPhrases(category) : [];
    const failed = [...mine, ...Object.values(weak)];
    const seen = new Set();
    const list = shuffle(failed).map(toPhrase).filter((p) => p.en && !seen.has(p.en) && seen.add(p.en));
    if (onlyWeak) return list;
    return list.concat(shuffle(course).filter((p) => !seen.has(p.en)).map(toPhrase).slice(0, Math.max(0, 10 - list.length)));
  };
  const [deck, setDeck] = useState(build);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState(category ? ERROR_CATS[category].mode : 'order');
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState(null);
  const [turn, setTurn] = useState(0);
  const enter = useRef(() => {});
  useKeys({ Enter: () => enter.current() });

  const phrase = deck[i % (deck.length || 1)];
  const mode = phrase ? effectiveMode(chosen, phrase, noMic, rec.supported) : chosen;
  const blank = useMemo(() => (phrase && mode === 'complete' ? makeBlank(phrase.en, course) : null), [phrase, mode, course]);

  const reset = () => { rec.cancel(); setAnswer(''); setResult(null); };
  useEffect(reset, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!phrase) return <p style={soft} className="rounded-xl border p-4 text-center text-sm">No hay frases para practicar todavía.</p>;

  const finish = (ok, detail, spoken) => {
    setResult({ ok, detail });
    reviewSRSCard(phrase.en, ok ? 'good' : 'again', WEIGHT[mode]);
    // La frase fallada reaparece tres ejercicios después
    if (!ok && !phrase.repeat) {
      const at = (i % deck.length) + 4;
      setDeck([...deck.slice(0, at), { ...phrase, repeat: true }, ...deck.slice(at)]);
    }
    trackMission(spoken ? 'speak' : 'drill');
    if (noMic && !spoken && mode === 'order') trackMission('speak');
    markStudied?.();
    if (!ok) {
      logError(category || MODE_CAT[mode], phrase.en, phrase.es);
      onAddWeak?.({ en: phrase.en, es: phrase.es, day: 'Ejercicios' });
    }
    speak?.(phrase.en);
  };
  const check = (typed = answer) => {
    if (!typed.trim()) return;
    if (mode === 'complete') return finish(typed === blank.answer);
    finish(isExact(phrase.en, typed), compareSpeech(phrase.en, typed));
  };
  const talk = () => {
    if (rec.listening) return rec.stop();
    setResult(null);
    rec.start((heard, meta) => {
      if (!heard) return;
      const a = analyzeSpeech(phrase.en, heard, meta);
      setAnswer(heard);
      finish(a.score >= 80, a, true);
    });
  };
  const next = () => {
    reset();
    setTurn((t) => t + 1);
    if (i + 1 >= deck.length) { setDeck(build()); setI(0); } else setI(i + 1);
  };

  enter.current = () => { if (result) next(); else if (mode === 'order') check(); };

  return (
    <div style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="space-y-3 rounded-2xl border p-4">
      <div className="grid grid-cols-2 gap-1.5">
        {Object.entries(MODES).map(([id, label]) => (
          <button key={id} type="button" onClick={() => { setChosen(id); reset(); }} style={chosen === id ? primary : soft} className="rounded-lg border border-transparent py-2 text-xs font-bold">{label}</button>
        ))}
      </div>
      {mode !== chosen && <p style={{ color: 'var(--text-muted)' }} className="text-xs">Para esta frase toca: {MODES[mode]}.</p>}
      <p style={{ color: 'var(--text-muted)' }} className="metric text-xs">
        {category ? `Practicando: ${ERROR_CATS[category].label} · ` : ''}{(i % deck.length) + 1} de {deck.length}
      </p>

      {mode === 'translate' && <p className="text-base font-bold">Di en inglés: {phrase.es}</p>}
      {(mode === 'order' || mode === 'complete') && phrase.es && <p className="text-sm font-semibold">{phrase.es}</p>}
      {(mode === 'dictation' || ((mode === 'order' || mode === 'complete') && !phrase.es)) && (
        <button type="button" onClick={() => speak?.(phrase.en)} style={soft} className="flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-bold">
          <Volume2 className="h-4 w-4" /> Escuchar
        </button>
      )}

      {mode === 'order' && <WordOrder key={`${turn}-${mode}`} phrase={phrase.en} onChange={setAnswer} disabled={!!result} />}
      {mode === 'dictation' && (
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !result && check()}
          disabled={!!result} placeholder="Escribe lo que oyes…" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          style={soft} className="w-full rounded-xl border px-3 py-2.5 text-sm" />
      )}
      {mode === 'complete' && (
        <>
          <p className="text-lg font-semibold">{blank.text}</p>
          <div className="grid grid-cols-2 gap-2">
            {blank.options.map((opt) => (
              <button key={opt} type="button" disabled={!!result} onClick={() => { setAnswer(opt); check(opt); }} style={answer === opt ? primary : soft} className="rounded-xl border border-transparent py-2.5 text-sm font-semibold">{opt}</button>
            ))}
          </div>
        </>
      )}
      {mode === 'translate' && (
        <>
          <button type="button" onClick={talk} style={rec.listening ? { backgroundColor: '#e11d48', color: '#fff' } : primary} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold">
            {rec.listening ? <><Square className="h-4 w-4" /> Terminar</> : <><Mic className="h-4 w-4" /> Hablar</>}
          </button>
          {(rec.listening || answer) && <p style={{ color: 'var(--text-muted)' }} className="text-xs">{rec.listening ? rec.transcript || 'Escuchando…' : `Entendí: “${answer}”`}</p>}
          {rec.error && <p className="text-xs text-rose-500">{rec.error}</p>}
        </>
      )}

      {!result && (mode === 'order' || mode === 'dictation') && (
        <button type="button" onClick={() => check()} style={primary} className="w-full rounded-xl py-2.5 text-sm font-bold">Comprobar</button>
      )}
      {result && (
        <div style={soft} className="space-y-2 rounded-xl border p-3">
          <p className="text-sm font-bold">{result.ok ? '✅ ¡Correcto!' : '❌ Casi. La respuesta es:'}</p>
          <p className="text-sm font-semibold">{phrase.en}</p>
          {mode === 'translate' && <CoachPanel result={result.detail} />}
          {result.ok && onMaster && weak[phrase.en] && (
            <button type="button" onClick={() => { onMaster(weak[phrase.en]); next(); }} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
              <CheckCircle2 className="h-4 w-4" /> ¡Ya la domino! Quitar de débiles
            </button>
          )}
        </div>
      )}
      <button type="button" onClick={next} style={soft} className="w-full rounded-xl border py-2 text-xs font-semibold">Siguiente →</button>
    </div>
  );
}
