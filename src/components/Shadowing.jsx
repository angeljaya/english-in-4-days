import { useState, useMemo, useEffect, useRef } from 'react';
import { Volume2, Mic, Square, Play, SkipForward, Headphones } from 'lucide-react';
import { days } from '../data/studyData';
import { phrasesOfDay } from '../utils/drills';
import { useSpeech, useRecorder } from '../hooks/useSpeech';
import { useRecognition } from '../hooks/useRecognition';
import { useKeys } from '../hooks/useKeys';
import { analyzeSpeech } from '../utils/diff';
import { logError } from '../utils/analytics';
import { trackMission } from '../utils/habit';
import { useNoMic } from '../utils/noMic';
import CoachPanel from './CoachPanel';

const SPEEDS = [0.7, 0.85, 1, 1.15];
const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const primary = { backgroundColor: 'var(--accent-color)', color: '#fff' };
const rec$ = { backgroundColor: '#e11d48', color: '#fff' };
const btn = 'flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-transparent px-3 text-sm font-bold disabled:opacity-40';

export default function Shadowing({ initialDay = 'day1', markStudied }) {
  const { speak, speakSequence, stop, recogLang, isSpeaking } = useSpeech();
  const noMic = useNoMic();
  const recorder = useRecorder();
  const rec = useRecognition(recogLang);
  const [day, setDay] = useState(initialDay);
  const [i, setI] = useState(0);
  const [step, setStep] = useState(0);
  const [podcast, setPodcast] = useState(false);
  const [result, setResult] = useState(null);
  const [playError, setPlayError] = useState('');
  const lock = useRef(null);
  const mine = useRef(null);
  const run = useRef(0);
  const list = useMemo(() => phrasesOfDay(day), [day]);
  const phrase = list[i] || list[0];
  const rate = SPEEDS[step];

  const release = () => { lock.current?.release().catch(() => {}); lock.current = null; };
  const stopPodcast = () => { run.current += 1; stop(); release(); setPodcast(false); };
  // Sin esperas entre vueltas, para que el estado "sonando" no se corte
  const play = (from, my) => {
    speakSequence(list.slice(from).map((p) => p.en), {
      pauseMs: 2800,
      rate,
      onItem: (k) => setI(from + k),
      onEnd: () => my === run.current && play(0, my), // vuelve a empezar
    });
  };
  const startPodcast = (from) => {
    const my = ++run.current;
    setPodcast(true);
    markStudied?.();
    navigator.wakeLock?.request('screen').then((l) => (my === run.current ? (lock.current = l) : l.release())).catch(() => {});
    play(from, my);
  };
  // Si la voz se detiene desde el encabezado, el podcast también termina
  useEffect(() => { if (podcast && !isSpeaking) stopPodcast(); }, [isSpeaking]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hidden = () => { if (document.hidden) { run.current += 1; release(); setPodcast(false); } };
    document.addEventListener('visibilitychange', hidden);
    return () => { document.removeEventListener('visibilitychange', hidden); run.current += 1; release(); mine.current?.pause(); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const clear = () => { mine.current?.pause(); rec.cancel(); recorder.stopRecording(); recorder.clearAudio(); setResult(null); };
  const go = (n) => { stopPodcast(); clear(); setI((n + list.length) % list.length); };
  useEffect(() => { if (noMic) { rec.cancel(); recorder.stopRecording(); } }, [noMic]); // eslint-disable-line react-hooks/exhaustive-deps

  const listen = () => { stopPodcast(); mine.current?.pause(); speak(phrase.en, undefined, { rate }); };
  const record = () => {
    if (recorder.isRecording) { recorder.stopRecording(); trackMission('speak'); markStudied?.(); return; }
    stopPodcast(); rec.cancel(); recorder.clearAudio(); recorder.startRecording();
  };
  // Suena directo al tocar: iPhone no deja reproducir audio sin un toque
  const playMine = () => {
    stopPodcast();
    rec.cancel();
    mine.current?.pause();
    mine.current = new Audio(recorder.audioURL);
    setPlayError('');
    mine.current.play().catch(() => setPlayError('No se pudo reproducir. Vuelve a grabarte.'));
  };
  const evaluate = () => {
    if (rec.listening) return rec.stop();
    stopPodcast(); recorder.stopRecording(); setResult(null);
    rec.start((heard, meta) => {
      if (!heard) return;
      const a = analyzeSpeech(phrase.en, heard, meta);
      setResult(a);
      trackMission('speak');
      markStudied?.();
      if (a.score >= 80) setStep((s) => Math.min(SPEEDS.length - 1, s + 1));
      else logError('pronunciation', phrase.en, phrase.es);
    });
  };
  useKeys({ Space: listen, ArrowRight: () => go(i + 1), ArrowLeft: () => go(i - 1) });

  if (!phrase) return null;
  return (
    <div className="space-y-3 animate-fade">
      <label className="block text-xs font-semibold">Día
        <select value={day} onChange={(e) => { stopPodcast(); clear(); setDay(e.target.value); setI(0); setStep(0); }} style={soft} className="mt-1 h-11 w-full rounded-xl border px-3 text-sm">
          {days.map((d) => <option key={d.id} value={d.id} style={{ color: '#000' }}>{d.tab}: {d.title}</option>)}
        </select>
      </label>
      <div style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="space-y-3 rounded-2xl border p-4">
        <p className="metric text-xs" style={{ color: 'var(--text-muted)' }}>Frase {i + 1} de {list.length}</p>
        <p aria-live="polite" className="text-lg font-bold">{phrase.en}</p>
        {phrase.es && <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{phrase.es}</p>}
        <div role="group" aria-label="Velocidad de la frase" className="flex gap-1">
          {SPEEDS.map((s, k) => (
            <button key={s} type="button" aria-pressed={k === step} onClick={() => { stopPodcast(); setStep(k); }} style={k === step ? primary : soft} className="h-9 flex-1 rounded-lg text-xs font-bold">{s}×</button>
          ))}
        </div>
        <button type="button" onClick={listen} style={primary} className={`${btn} w-full`}><Volume2 className="h-4 w-4" /> 1. Oír modelo</button>
        {noMic ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Sin micrófono: escucha y repite mentalmente.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={record} style={recorder.isRecording ? rec$ : soft} className={btn}>
                {recorder.isRecording ? <><Square className="h-4 w-4" /> Detener</> : <><Mic className="h-4 w-4" /> 2. Grabarme</>}
              </button>
              <button type="button" onClick={playMine} disabled={!recorder.audioURL || recorder.isRecording} style={soft} className={btn}><Play className="h-4 w-4" /> 3. Oírme</button>
            </div>
            {rec.supported && (
              <button type="button" onClick={evaluate} style={rec.listening ? rec$ : soft} className={`${btn} w-full`}>
                {rec.listening ? 'Terminar' : 'Evaluar mis palabras'}
              </button>
            )}
            {rec.listening && <p className="text-xs">{rec.transcript || 'Escuchando…'}</p>}
            {(rec.error || recorder.error || playError) && <p className="text-xs text-rose-500">{rec.error || recorder.error || playError}</p>}
          </>
        )}
        {result && (
          <div aria-live="polite" className="space-y-2">
            <p className="text-sm font-bold">{result.score}% · {result.score >= 80 ? 'Muy bien. La siguiente va un poco más rápido.' : 'Repite con calma, a esta velocidad.'}</p>
            <CoachPanel result={result} />
          </div>
        )}
        <button type="button" onClick={() => go(i + 1)} style={soft} className={`${btn} w-full`}><SkipForward className="h-4 w-4" /> Siguiente frase</button>
      </div>
      <button type="button" onClick={() => (podcast ? stopPodcast() : (clear(), startPodcast(i)))} style={podcast ? rec$ : primary} className={`${btn} w-full`}>
        <Headphones className="h-4 w-4" /> {podcast ? 'Detener Modo Podcast' : 'Modo Podcast (escucha pasiva)'}
      </button>
      <p className="text-center text-xs" style={{ color: 'var(--text-muted)' }}>Reproduce las frases del día una tras otra, con pausas. Deja la pantalla encendida: al bloquear el celular se detiene.</p>
    </div>
  );
}
