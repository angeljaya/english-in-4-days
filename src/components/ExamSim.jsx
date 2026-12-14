import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Volume2, Mic, Eye, Timer, RotateCcw, Star, Check, X, Play } from 'lucide-react';
import { getAllChallenges } from '../data/challenges';
import { useRecognition } from '../hooks/useRecognition';

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const Choice = ({ options, value, onChange }) => (
  <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
    {options.map((o) => (
      <button
        key={o}
        onClick={() => onChange(o)}
        className={`flex-1 h-9 rounded-lg text-xs font-bold transition ${
          value === o ? 'bg-accent text-slate-900' : 'text-slate-300 hover:bg-white/5'
        }`}
      >
        {o}
      </button>
    ))}
  </div>
);

export default function ExamSim({ speak, stopSpeech, isSpeaking, accent, weak, onToggleWeak, markStudied }) {
  const all = useMemo(() => getAllChallenges(), []);
  const rec = useRecognition(accent || 'en-US');

  const [count, setCount] = useState(5);
  const [secs, setSecs] = useState(15);
  const [phase, setPhase] = useState('setup'); // setup | asking | answering | reveal | done
  const [qs, setQs] = useState([]);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(15);
  const [showText, setShowText] = useState(false);
  const [heard, setHeard] = useState('');
  const [results, setResults] = useState([]);
  const wasSpeaking = useRef(false);
  const timerRef = useRef(null);
  const heardRef = useRef('');

  const q = qs[i];

  const begin = () => {
    setQs(shuffle(all).slice(0, count));
    setI(0);
    setResults([]);
    ask();
  };

  function ask() {
    setShowText(false);
    setHeard('');
    heardRef.current = '';
    setPhase('asking');
    wasSpeaking.current = false;
  }

  // Dice la pregunta en voz alta al entrar en "asking"
  useEffect(() => {
    if (phase !== 'asking' || !q) return;
    speak(q.text);
    // Si el navegador no tiene voz, pasamos solos a "answering" tras unos segundos
    const t = setTimeout(() => {
      if (!wasSpeaking.current) startAnswering();
    }, 3500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i, qs]);

  useEffect(() => {
    if (isSpeaking) wasSpeaking.current = true;
    if (phase === 'asking' && wasSpeaking.current && !isSpeaking) startAnswering();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpeaking]);

  const finishAnswer = useCallback(() => {
    clearInterval(timerRef.current);
    rec.stop();
    setPhase('reveal');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startAnswering() {
    setPhase('answering');
    setLeft(secs);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return l - 1;
      });
    }, 1000);
    if (rec.supported) {
      rec.start((text) => {
        heardRef.current = text;
        setHeard(text);
      });
    }
  }

  useEffect(() => {
    if (phase === 'answering' && left === 0) finishAnswer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase]);

  useEffect(
    () => () => {
      clearInterval(timerRef.current);
      rec.cancel();
      stopSpeech?.();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const rate = (ok) => {
    markStudied?.();
    setResults((r) => [...r, { q, ok, heard: heardRef.current }]);
    if (!ok && !weak[q.text]) onToggleWeak({ en: q.text, es: `Pregunta · ${q.card}` });
    if (i + 1 >= qs.length) {
      setPhase('done');
    } else {
      setI(i + 1);
      ask();
    }
  };

  // ---------- Pantallas ----------
  if (phase === 'setup') {
    return (
      <div className="space-y-4 animate-fade">
        <div className="card p-4">
          <h3 className="text-base font-extrabold text-slate-100">Examen oral simulado</h3>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            La app te hace preguntas al azar <b>en voz alta</b>, sin mostrarte el texto. Tienes unos segundos para
            responder hablando y después ves una respuesta modelo para comparar.
          </p>
          <p className="text-[11px] font-bold text-info mt-4 mb-1">Número de preguntas</p>
          <Choice options={[3, 5, 10]} value={count} onChange={setCount} />
          <p className="text-[11px] font-bold text-info mt-3 mb-1">Segundos para responder</p>
          <Choice options={[15, 30, 45]} value={secs} onChange={setSecs} />
          <button onClick={begin} className="btn-primary w-full mt-4 flex items-center justify-center gap-2">
            <Play className="w-4 h-4" /> Empezar examen
          </button>
          {!rec.supported && (
            <p className="text-[11px] text-slate-500 mt-3">
              Tu navegador no puede transcribir lo que dices (funciona en Chrome de Android). Igual puedes
              practicar: respondes en voz alta y comparas con el modelo.
            </p>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    const good = results.filter((r) => r.ok).length;
    return (
      <div className="space-y-4 animate-fade">
        <div className="card p-5 text-center">
          <p className="text-4xl font-extrabold text-slate-100">
            {good}/{results.length}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {good === results.length
              ? '¡Perfecto! Estás lista/o para el examen.'
              : 'Las preguntas que marcaste "Repasar" se agregaron a Mis Puntos Débiles.'}
          </p>
        </div>
        <div className="space-y-2">
          {results.map((r, k) => (
            <div key={k} className="card p-3 flex gap-3">
              <div className={`w-7 h-7 rounded-lg grid place-items-center flex-shrink-0 ${r.ok ? 'bg-accent/20 text-accent' : 'bg-danger/20 text-danger'}`}>
                {r.ok ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-slate-100">{r.q.text}</p>
                <p className="text-xs text-slate-400 mt-1">Modelo: {r.q.model}</p>
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => setPhase('setup')} className="btn-primary w-full flex items-center justify-center gap-2">
          <RotateCcw className="w-4 h-4" /> Otro examen
        </button>
      </div>
    );
  }

  // asking | answering | reveal
  return (
    <div className="space-y-4 animate-fade">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-bold text-info">
          Pregunta {i + 1} de {qs.length}
        </p>
        <button onClick={() => { clearInterval(timerRef.current); rec.cancel(); stopSpeech?.(); setPhase('setup'); }} className="text-xs text-slate-400">
          Salir
        </button>
      </div>

      <div className="card p-5 text-center">
        {phase === 'asking' && (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-info/15 text-info grid place-items-center">
              <Volume2 className="w-7 h-7" />
            </div>
            <p className="mt-3 text-sm text-slate-300">Escucha la pregunta…</p>
            <button onClick={() => speak(q.text)} className="mt-3 btn-ghost text-xs">Repetir</button>
            <button onClick={startAnswering} className="mt-2 btn-ghost text-xs w-full">Ya la entendí · responder</button>
          </>
        )}

        {phase === 'answering' && (
          <>
            <div className="relative w-28 h-28 mx-auto">
              <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
                <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="44" fill="none" stroke="#22c55e" strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 44}
                  strokeDashoffset={2 * Math.PI * 44 * (1 - left / secs)}
                  style={{ transition: 'stroke-dashoffset 1s linear' }}
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-3xl font-extrabold text-slate-100">{left}</span>
            </div>
            <p className="mt-3 text-sm font-semibold text-accent flex items-center justify-center gap-1.5">
              <Mic className="w-4 h-4" /> ¡Responde en voz alta ahora!
            </p>
            {rec.transcript && <p className="mt-2 text-xs text-slate-400">“{rec.transcript}”</p>}
            <button onClick={finishAnswer} className="mt-4 btn-primary w-full">Terminé</button>
          </>
        )}

        {phase === 'reveal' && (
          <div className="text-left space-y-3">
            <div>
              <p className="text-[11px] font-bold text-info mb-1">Pregunta · {q.card}</p>
              <p className="text-base font-semibold text-slate-100">{q.text}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
              <p className="text-[11px] font-bold text-slate-400 mb-1">Lo que entendí de tu respuesta</p>
              <p className="text-sm text-slate-200">
                {heard || (rec.supported ? 'No se alcanzó a transcribir nada.' : 'Tu navegador no transcribe. Compara de memoria.')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-accent/10 border border-accent/20">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] font-bold text-accent">Respuesta modelo</p>
                <button onClick={() => speak(q.model)} className="w-8 h-8 grid place-items-center rounded-lg bg-accent/15 text-accent" aria-label="Escuchar modelo">
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-slate-100">{q.model}</p>
              <p className="text-[11px] text-slate-500 mt-2 font-mono">{q.formula}</p>
            </div>
            <p className="text-sm text-slate-300">¿Tu respuesta usó bien la estructura?</p>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => rate(true)} className="btn bg-accent text-slate-900 text-sm flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" /> Bien
              </button>
              <button onClick={() => rate(false)} className="btn bg-warn text-slate-900 text-sm flex items-center justify-center gap-1.5">
                <Star className="w-4 h-4" /> Repasar
              </button>
            </div>
          </div>
        )}
      </div>

      {phase !== 'reveal' && (
        <button onClick={() => setShowText((s) => !s)} className="btn-ghost w-full text-xs flex items-center justify-center gap-2">
          <Eye className="w-4 h-4" /> {showText ? 'Ocultar texto' : 'Mostrar el texto de la pregunta'}
        </button>
      )}
      {showText && phase !== 'reveal' && <p className="text-center text-sm text-slate-300 px-4">{q.text}</p>}
      <p className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1">
        <Timer className="w-3 h-3" /> {secs} segundos para responder
      </p>
    </div>
  );
}
