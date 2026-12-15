import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Mic,
  Square,
  Volume2,
  Shuffle,
  Clock,
  Timer,
  Trash2,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { days } from '../data/studyData';
import { getAllChallenges } from '../data/challenges';
import ExamSim from './ExamSim';
import { splitSentences } from '../hooks/useSpeech';

// Extrae los discursos del Día 4
function getAllSpeeches() {
  const list = [];
  const day4 = days.find((d) => d.id === 'day4');
  if (!day4) return list;
  day4.blocks.forEach((block) => {
    block.sections.forEach((section) => {
      if (section.type === 'speech') {
        list.push({ title: section.title, text: section.text });
      }
    });
  });
  return list;
}

const TABS = [
  { id: 'exam', label: 'Examen', icon: Timer },
  { id: 'interview', label: 'Entrevista', icon: Shuffle },
  { id: 'teleprompter', label: 'Teleprompter', icon: BookOpen },
  { id: 'free', label: 'Práctica libre', icon: Mic },
];

export default function OralSimulator({ difficulty = 'basic', 
  initialSub = 'exam',
  accent,
  weak,
  onToggleWeak,
  markStudied,
  stopSpeech,
  isSpeaking,
  speak,
  speakSequence,
  startRecording,
  stopRecording,
  isRecording,
  audioURL,
  clearAudio,
}) {
  const [tab, setTab] = useState(initialSub);

  // ---------- ENTREVISTA ----------
  const challenges = useMemo(() => getAllChallenges(), []);
  const [current, setCurrent] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [myAnswers, setMyAnswers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('oral-answers')) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('oral-answers', JSON.stringify(myAnswers));
    } catch {}
  }, [myAnswers]);

  const nextRandom = () => {
    if (challenges.length === 0) return;
    let n = current;
    while (n === current && challenges.length > 1) {
      n = Math.floor(Math.random() * challenges.length);
    }
    setCurrent(n);
    setShowModel(false);
  };

  const askQuestion = () => {
    const q = challenges[current];
    if (!q) return;
    speak(q.text);
  };

  // ---------- TELEPROMPTER ----------
  const speeches = useMemo(() => getAllSpeeches(), []);
    const [script, setScript] = useState(() => {
    try {
      return localStorage.getItem('oral-script') || getAllSpeeches()[0]?.text || '';
    } catch {
      return getAllSpeeches()[0]?.text || '';
    }
  });
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('oral-script', script);
    } catch {}
  }, [script]);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerRunning]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const speakScriptByParagraph = () => {
    const paragraphs = script.split(/\n+/).filter(Boolean);
    speakSequence(paragraphs, { pauseMs: 1500 });
  };

  const speakScriptBySentence = () => {
    const sentences = splitSentences(script);
    speakSequence(sentences, { pauseMs: 1400 });
  };

  // ---------- PRÁCTICA LIBRE ----------
  const [freeText, setFreeText] = useState('');

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      {/* Tabs internas */}
      <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs font-bold transition ${
                active ? 'bg-accent text-slate-900' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'exam' && (
        <ExamSim
            difficulty={difficulty}
          speak={speak}
          stopSpeech={stopSpeech}
          isSpeaking={isSpeaking}
          accent={accent}
          weak={weak || {}}
          onToggleWeak={onToggleWeak}
          markStudied={markStudied}
        />
      )}

      {/* ---------- ENTREVISTA ---------- */}
      {tab === 'interview' && (
        <div className="space-y-4 animate-fade">
          <div className="card p-4">
            <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-1">
              Pregunta {current + 1} de {challenges.length} · Tarjeta: {challenges[current]?.card}
            </p>
            <p className="text-lg font-semibold text-slate-100 leading-snug">
              {challenges[current]?.text}
            </p>

            <div className="mt-3 flex gap-2">
              <button
                onClick={askQuestion}
                className="btn-info flex-1 flex items-center justify-center gap-2 text-sm"
              >
                <Volume2 className="w-4 h-4" />
                Escuchar
              </button>
              <button
                onClick={nextRandom}
                className="btn-ghost flex-1 flex items-center justify-center gap-2 text-sm"
              >
                <Shuffle className="w-4 h-4" />
                Otra
              </button>
            </div>
          </div>

          {/* Grabadora */}
          <RecordingPanel
            startRecording={startRecording}
            stopRecording={stopRecording}
            isRecording={isRecording}
            audioURL={audioURL}
            clearAudio={clearAudio}
          />

          {/* Respuesta escrita */}
          <div className="card p-4">
            <p className="text-[10px] uppercase tracking-wider text-accent font-bold mb-2">
              Mi respuesta (inglés)
            </p>
            <textarea
              value={myAnswers[challenges[current]?.text] || ''}
              onChange={(e) =>
                setMyAnswers((prev) => ({
                  ...prev,
                  [challenges[current]?.text]: e.target.value,
                }))
              }
              placeholder="Write your answer here..."
              rows={3}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent resize-none"
            />
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => speak(myAnswers[challenges[current]?.text] || '')}
                disabled={!myAnswers[challenges[current]?.text]?.trim()}
                className="btn-info flex-1 text-xs flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <Volume2 className="w-4 h-4" /> Escuchar mi respuesta
              </button>
              <button onClick={() => setShowModel((v) => !v)} className="btn-ghost flex-1 text-xs">
                {showModel ? 'Ocultar modelo' : 'Ver respuesta modelo'}
              </button>
            </div>
            {showModel && challenges[current]?.model && (
              <button
                onClick={() => speak(challenges[current].model)}
                className="mt-2 w-full text-left flex items-start gap-2 p-3 rounded-xl bg-accent/10 border border-accent/20 text-sm text-slate-100 animate-fade"
              >
                <Volume2 className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                <span>{challenges[current].model}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ---------- TELEPROMPTER ---------- */}
      {tab === 'teleprompter' && (
        <div className="space-y-4 animate-fade">
          {/* Cronómetro */}
          <div className="card p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-info" />
              <span className="text-2xl font-mono font-bold text-slate-100">
                {fmt(seconds)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className={`btn ${timerRunning ? 'bg-danger text-white' : 'bg-accent text-slate-900'} text-xs px-3`}
              >
                {timerRunning ? 'Pausar' : 'Iniciar'}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setSeconds(0);
                }}
                className="btn-ghost text-xs px-3"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Selector de discurso modelo */}
          <div className="card p-4">
            <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-2">
              Cargar discurso modelo
            </p>
            <div className="flex flex-col gap-2">
              {speeches.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setScript(s.text)}
                  className="text-left text-xs p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Guion editable */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] uppercase tracking-wider text-accent font-bold">
                Mi guion
              </p>
              <span className="text-[10px] text-slate-500">
                {script.split(/\s+/).filter(Boolean).length} palabras
              </span>
            </div>
            <textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={8}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-100 focus:outline-none focus:border-accent resize-none scroll-thin"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={speakScriptBySentence}
                className="btn-info text-xs flex items-center justify-center gap-1.5"
              >
                <Mic className="w-4 h-4" /> Por oración
              </button>
              <button
                onClick={speakScriptByParagraph}
                className="btn-info text-xs flex items-center justify-center gap-1.5"
              >
                <BookOpen className="w-4 h-4" /> Por párrafo
              </button>
            </div>
          </div>

          <RecordingPanel
            startRecording={startRecording}
            stopRecording={stopRecording}
            isRecording={isRecording}
            audioURL={audioURL}
            clearAudio={clearAudio}
          />
        </div>
      )}

      {/* ---------- PRÁCTICA LIBRE ---------- */}
      {tab === 'free' && (
        <div className="space-y-4 animate-fade">
          <div className="card p-4">
            <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-2">
              Escribe o pega cualquier frase en inglés
            </p>
            <textarea
              value={freeText}
              onChange={(e) => setFreeText(e.target.value)}
              rows={4}
              placeholder="Type any English text..."
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-accent resize-none"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                onClick={() => speak(freeText)}
                disabled={!freeText}
                className="btn-info text-xs disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" /> Escuchar
              </button>
              <button
                onClick={() =>
                  speakSequence(splitSentences(freeText), { pauseMs: 1400 })
                }
                disabled={!freeText}
                className="btn-ghost text-xs disabled:opacity-40 flex items-center justify-center gap-1.5"
              >
                <Mic className="w-4 h-4" /> Shadowing
              </button>
            </div>
          </div>

          <RecordingPanel
            startRecording={startRecording}
            stopRecording={stopRecording}
            isRecording={isRecording}
            audioURL={audioURL}
            clearAudio={clearAudio}
          />
        </div>
      )}
    </div>
  );
}

// ---------- Panel de grabación reutilizable ----------
function RecordingPanel({
  startRecording,
  stopRecording,
  isRecording,
  audioURL,
  clearAudio,
}) {
  return (
    <div className="card p-4">
      <p className="text-[10px] uppercase tracking-wider text-danger font-bold mb-2">
        Mi voz
      </p>
      <div className="flex items-center gap-2">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex-1 btn flex items-center justify-center gap-2 ${
            isRecording
              ? 'bg-danger text-white pulse-rec'
              : 'bg-white/5 text-slate-100 hover:bg-white/10'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="w-4 h-4" /> Detener
            </>
          ) : (
            <>
              <Mic className="w-4 h-4" /> Grabar
            </>
          )}
        </button>
        {audioURL && (
          <>
            <audio src={audioURL} controls className="h-10 max-w-[160px]" />
            <button
              onClick={clearAudio}
              className="w-10 h-10 grid place-items-center rounded-xl bg-white/5 text-slate-400 hover:bg-white/10"
              aria-label="Borrar audio"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
      <p className="text-[10px] text-slate-500 mt-2">
        Escucha tu grabación y compara con la pronunciación nativa usando el botón 🔊.
      </p>
    </div>
  );
}