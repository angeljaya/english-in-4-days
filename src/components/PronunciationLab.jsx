import { useState, useMemo } from 'react';
import { Mic, Square, Volume2, Shuffle, ArrowRight, AlertCircle } from 'lucide-react';
import { useRecognition } from '../hooks/useRecognition';
import { analyzeSpeech } from '../utils/diff';
import { logError } from '../utils/analytics';
import { trackMission } from '../utils/habit';
import { useNoMic } from '../utils/noMic';
import CoachPanel from './CoachPanel';
import Drills from './Drills';
import { days } from '../data/studyData';
import { getAllCards } from '../data/challenges';

// Reúne frases cortas y útiles para practicar
function buildPhrasePool() {
  const out = [];
  getAllCards().forEach((c) => {
    [...c.examples.affirmative, ...c.examples.negative, ...c.examples.question].forEach((t) =>
      out.push({ en: t, es: `Tarjeta ${c.name}` })
    );
  });
  days.forEach((d) =>
    d.blocks.forEach((b) =>
      b.sections.forEach((s) => {
        if (s.type === 'speech') return;
        (s.items || []).forEach((it) => {
          if (it.en.split(' ').length >= 3 && !it.en.includes('·')) out.push({ en: it.en, es: it.es });
        });
      })
    )
  );
  const seen = new Set();
  return out.filter((p) => (seen.has(p.en) ? false : seen.add(p.en)));
}

const pick = (arr, not) => {
  if (!arr.length) return null;
  let x = arr[Math.floor(Math.random() * arr.length)];
  let guard = 0;
  while (arr.length > 1 && x.en === not && guard++ < 10) x = arr[Math.floor(Math.random() * arr.length)];
  return x;
};

export default function PronunciationLab(props) {
  const noMic = useNoMic();
  return (
    <div className="space-y-4">
      {noMic ? <Drills {...props} /> : <Lab {...props} />}
    </div>
  );
}

function Lab({ speak, accent, weak, markStudied, stopSpeech }) {
  const rec = useRecognition(accent || 'en-US');
  const pool = useMemo(buildPhrasePool, []);
  const weakList = useMemo(() => Object.values(weak || {}), [weak]);
  const [source, setSource] = useState('random'); // random | weak | custom
  const [phrase, setPhrase] = useState(() => pick(pool));
  const [custom, setCustom] = useState('');
  const [result, setResult] = useState(null);

  const target = source === 'custom' ? custom.trim() : phrase?.en;

  const next = (src = source) => {
    setResult(null);
    rec.setTranscript('');
    if (src === 'weak') setPhrase(pick(weakList, phrase?.en));
    else if (src === 'random') setPhrase(pick(pool, phrase?.en));
  };

  const changeSource = (s) => {
    setSource(s);
    setResult(null);
    rec.setTranscript('');
    if (s === 'weak') setPhrase(pick(weakList));
    if (s === 'random') setPhrase(pick(pool));
  };

  const startListening = () => {
    if (!target) return;
    stopSpeech?.();
    setResult(null);
    rec.start((heard, meta) => {
      if (!heard) return;
      const analysis = analyzeSpeech(target, heard, meta);
      setResult(analysis);
      trackMission('speak');
      if (analysis.score < 80) logError('pronunciation', target, source === 'custom' ? '' : phrase?.es);
      markStudied?.();
    });
  };

  const verdict = (s) =>
    s >= 90 ? '¡Excelente! Se entendió casi todo.' : s >= 70 ? 'Muy bien. Repite las palabras en rojo.' : s >= 40 ? 'Vas bien. Escucha el modelo y repite más despacio.' : 'Escucha el modelo y repítelo por partes.';

  return (
    <div className="space-y-4 animate-fade">
      {!rec.supported && (
        <div className="card p-4 flex gap-3 border-warn/30">
          <AlertCircle className="w-5 h-5 text-warn flex-shrink-0 mt-0.5" />
          <p className="text-sm text-slate-300 leading-relaxed">
            Este navegador no puede escucharte. Abre la app en <b>Chrome de Android</b> para evaluar tu
            pronunciación (en iPhone no es confiable).
          </p>
        </div>
      )}

      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {[
          ['random', 'Al azar'],
          ['weak', `Mis débiles (${weakList.length})`],
          ['custom', 'Mi frase'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => changeSource(id)}
            className={`flex-1 h-9 rounded-lg text-xs font-bold transition ${
              source === id ? 'bg-accent text-slate-900' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="card p-4">
        {source === 'custom' ? (
          <textarea
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              setResult(null);
            }}
            rows={3}
            placeholder="Escribe en inglés la frase que quieres practicar…"
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent resize-none"
          />
        ) : target ? (
          <>
            {phrase?.es && <p className="text-[11px] text-slate-500 mb-1">{phrase.es}</p>}
            <p className="text-lg font-semibold text-slate-100 leading-snug">
              {result
                ? result.words.map((w, i) => (
                    <span key={i} className={w.ok ? 'text-accent' : 'text-danger underline decoration-dotted'}>
                      {w.word}{' '}
                    </span>
                  ))
                : target}
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-400">
            Aún no tienes frases marcadas con ⭐. Márcalas mientras estudias y vuelve aquí.
          </p>
        )}

        {source === 'custom' && result && (
          <p className="mt-3 text-base font-semibold leading-snug">
            {result.words.map((w, i) => (
              <span key={i} className={w.ok ? 'text-accent' : 'text-danger underline decoration-dotted'}>
                {w.word}{' '}
              </span>
            ))}
          </p>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => speak(target)}
            disabled={!target}
            className="btn-info text-sm flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Volume2 className="w-4 h-4" /> Escuchar modelo
          </button>
          <button
            onClick={rec.listening ? rec.stop : startListening}
            disabled={!target || !rec.supported}
            className={`btn text-sm flex items-center justify-center gap-2 disabled:opacity-40 ${
              rec.listening ? 'bg-danger text-white pulse-rec' : 'bg-accent text-slate-900'
            }`}
          >
            {rec.listening ? (
              <>
                <Square className="w-4 h-4" /> Terminar
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" /> Hablar
              </>
            )}
          </button>
        </div>

        {rec.listening && (
          <p className="mt-3 text-sm text-slate-300">
            Escuchando… <span className="text-slate-400">{rec.transcript}</span>
          </p>
        )}
        {rec.error && <p className="mt-3 text-sm text-danger">{rec.error}</p>}

        {result && (
          <div className="mt-4 p-3 rounded-xl bg-white/5 border border-white/5 animate-fade">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-extrabold text-slate-100">{result.score}%</p>
              <p className="text-xs text-slate-400">palabras reconocidas</p>
            </div>
            <p className="mt-1 text-sm text-slate-200">{verdict(result.score)}</p>
            <p className="mt-2 text-xs text-slate-500">
              Entendí: <span className="text-slate-300">“{result.heard}”</span>
            </p>
            <div className="mt-3"><CoachPanel result={result} /></div>
            <p className="mt-2 text-[11px] text-slate-500 leading-relaxed">
              Es una guía: el navegador a veces corrige o confunde palabras parecidas. Si una palabra sale en
              rojo, escúchala en el modelo y repítela.
            </p>
          </div>
        )}

        {source !== 'custom' && target && (
          <button onClick={() => next()} className="mt-3 btn-ghost w-full text-sm flex items-center justify-center gap-2">
            {source === 'random' ? <Shuffle className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            Otra frase
          </button>
        )}
      </div>
    </div>
  );
}
