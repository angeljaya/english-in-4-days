import React, { useState, useEffect, useRef } from 'react';
import { useSpeech } from '../hooks/useSpeech';
import { useRecognition } from '../hooks/useRecognition';
import { recordExamAttempt } from '../utils/analytics';
import { EXAM_BANK, EXAM_ORDER } from '../data/examBank';

const UNLOCK_KEY = 'e4d_unlocked_exams_v1';

export default function ExamSim({ difficulty = 'basic' }) {
  const [unlocked, setUnlocked] = useState(() => {
    try { return JSON.parse(localStorage.getItem(UNLOCK_KEY) || '["day1"]'); } catch { return ['day1']; }
  });
  const [activeId, setActiveId] = useState('day1');
  const [listenAns, setListenAns] = useState({});
  const [speakTexts, setSpeakTexts] = useState({});
  const [activeMicIdx, setActiveMicIdx] = useState(null);
  const [readAns, setReadAns] = useState({});
  const [writeTexts, setWriteTexts] = useState({});
  const [result, setResult] = useState(null);
  const [warn, setWarn] = useState('');
  const staleRef = useRef('');
  const sigRef = useRef('');

  const { speak, stop: stopSpeech, isSpeaking: speaking } = useSpeech();
  const { listening: micOn, transcript, start: startMic, stop: stopMic, supported: micSupported } = useRecognition();

  useEffect(() => {
    if (transcript && activeMicIdx !== null && transcript !== staleRef.current) setSpeakTexts(prev => ({ ...prev, [activeMicIdx]: transcript }));
  }, [transcript, activeMicIdx]);

  const resetAll = () => {
    stopSpeech();
    if (micOn) stopMic();
    staleRef.current = transcript;
    sigRef.current = '';
    setListenAns({}); setSpeakTexts({}); setReadAns({}); setWriteTexts({}); setResult(null); setActiveMicIdx(null); setWarn('');
  };
  useEffect(() => () => { stopSpeech(); }, []);

  const baseExam = EXAM_BANK[activeId];
    useEffect(() => { resetAll(); }, [difficulty]);

  const exam = {
    title: baseExam.title,
    ...(baseExam.levels?.[difficulty] || baseExam)
  };
  const selectExam = (id) => {
    if (!unlocked.includes(id)) return;
    setActiveId(id); resetAll();
  };
  const handleMic = (idx) => {
    if (micOn && activeMicIdx === idx) { stopMic(); return; }
    const wasOn = micOn;
    if (wasOn) stopMic();
    staleRef.current = transcript;
    setActiveMicIdx(idx);
    setTimeout(() => startMic(), wasOn ? 300 : 0);
  };

  const evaluateExam = () => {
    const filled = (o) => Object.values(o).filter(v => String(v ?? '').trim() !== '').length;
    const answered = filled(listenAns) + filled(readAns) + filled(speakTexts) + filled(writeTexts);
    if (!answered) { setWarn('Responde al menos una pregunta antes de calificar.'); return; }
    const sig = JSON.stringify([activeId, difficulty, listenAns, speakTexts, readAns, writeTexts]);
    if (sigRef.current === sig) return;
    sigRef.current = sig;
    setWarn('');
    stopSpeech();
    if (micOn) stopMic();
    const clean = (s) => (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    const lOk = exam.listening.filter((q, i) => listenAns[i] === q.answer).length;
    const sListen = Math.round((lOk / exam.listening.length) * 25);

    let spSum = 0;
    exam.speaking.forEach((q, i) => {
      const tW = clean(q.target);
      const uW = clean(speakTexts[i]);
      const ratio = tW.length ? tW.filter(w => uW.includes(w)).length / tW.length : 0;
      spSum += ratio >= 0.65 ? 1 : ratio;
    });
    const sSpeak = Math.round((spSum / exam.speaking.length) * 25);

    const rOk = exam.reading.filter((q, i) => readAns[i] === q.answer).length;
    const sRead = Math.round((rOk / exam.reading.length) * 25);

    const bonus = difficulty === 'advanced' ? 4 : difficulty === 'intermediate' ? 2 : 0;
    let wPts = 0;
    exam.writing.forEach((q, i) => {
      const txt = (writeTexts[i] || '').trim();
      if (txt.split(/\s+/).filter(Boolean).length >= q.minWords + bonus) wPts += 0.4;
      if (q.requiredRegex.test(txt)) wPts += 0.4;
      if (/[.!?]$/.test(txt)) wPts += 0.2;
    });
    const sWrite = Math.round((wPts / exam.writing.length) * 25);

    const total = sListen + sSpeak + sRead + sWrite;
    const passed = total >= 80;
    recordExamAttempt({ dayId: activeId, score: total, passed });
    if (passed) {
      const nextId = EXAM_ORDER[EXAM_ORDER.indexOf(activeId) + 1];
      if (nextId && !unlocked.includes(nextId)) {
        const updated = [...unlocked, nextId];
        setUnlocked(updated);
        localStorage.setItem(UNLOCK_KEY, JSON.stringify(updated));
      }
    }
    setResult({ total, passed, sListen, sSpeak, sRead, sWrite, lOk, rOk });
  };

  const cardStyle = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' };
  const boxStyle = { backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' };

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4">
      <div style={cardStyle} className="rounded-2xl border shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">Exámenes Integrales (10 Reactivos · 4 Habilidades)</h2>
          <span style={{ color: 'var(--text-muted)' }} className="text-xs">Aprueba con ≥ 80% para desbloquear el siguiente</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {EXAM_ORDER.map((id, i) => {
            const isOpen = unlocked.includes(id);
            const active = activeId === id;
            return (
              <button key={id} type="button" disabled={!isOpen} onClick={() => selectExam(id)}
                style={active ? { backgroundColor: 'var(--accent-color)', color: '#fff', borderColor: 'var(--accent-color)' } : isOpen ? { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' } : { backgroundColor: 'var(--surface-soft)', color: 'var(--text-muted)', borderColor: 'var(--border-subtle)', opacity: 0.45 }}
                className="rounded-xl border px-3 py-2 text-xs font-semibold transition">
                {isOpen ? '🔓' : '🔒'} {id === 'final' ? 'Examen Final' : `Día ${i + 1}`}
              </button>
            );
          })}
        </div>
      </div>

      <div style={cardStyle} className="space-y-5 rounded-2xl border shadow-sm">
        <div style={{ borderColor: 'var(--border-subtle)' }} className="flex items-center justify-between border-b pb-3">
          <h3 style={{ color: 'var(--accent-color)' }} className="text-base font-bold">{exam.title}</h3>
          <span style={{ color: 'var(--text-muted)' }} className="text-xs uppercase">Nivel: <strong>{difficulty}</strong></span>
        </div>
        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">1. Listening · 3 Audios (25%)</span>
          {exam.listening.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium">{q.prompt}</p>
                <button type="button" onClick={() => speak(q.audio, difficulty === 'advanced' ? 1.1 : 0.9)} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-lg px-3 py-1 text-xs font-semibold">
                  {speaking ? '🔊...' : '▶ Escuchar'}
                </button>
              </div>
              {q.options.map((opt, oi) => (
                <label key={oi} style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-xs">
                  <input type="radio" name={`l_${i}`} checked={listenAns[i] === oi} onChange={() => setListenAns(p => ({ ...p, [i]: oi }))} />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          ))}
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">2. Speaking · 3 Pronunciaciones (25%)</span>
          {exam.speaking.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between">
                <p style={{ color: 'var(--text-muted)' }} className="text-xs font-semibold">{q.prompt}</p>
                {micSupported && (
                  <button type="button" onClick={() => handleMic(i)} style={{ backgroundColor: micOn && activeMicIdx === i ? '#e11d48' : 'var(--accent-color)', color: '#fff' }} className="rounded-lg px-2.5 py-1 text-xs font-semibold">
                    {micOn && activeMicIdx === i ? '⏹ Detener' : '🎤 Grabar'}
                  </button>
                )}
              </div>
              <p style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-color)' }} className="rounded-lg px-3 py-1.5 font-mono text-xs font-semibold">"{q.target}"</p>
              <input type="text" value={speakTexts[i] || ''} onChange={e => setSpeakTexts(p => ({ ...p, [i]: e.target.value }))} placeholder="Transcripción (o escribe aquí)..." style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="w-full rounded-lg border px-3 py-1.5 text-xs" />
            </div>
          ))}
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">3. Reading · 2 Comprensiones (25%)</span>
          {exam.reading.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent-color)' }} className="rounded-lg border-l-4 p-3 text-xs italic">{q.passage}</p>
              <p className="text-sm font-medium">{q.question}</p>
              {q.options.map((opt, oi) => (
                <label key={oi} style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-xs">
                  <input type="radio" name={`r_${i}`} checked={readAns[i] === oi} onChange={() => setReadAns(p => ({ ...p, [i]: oi }))} />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          ))}
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">4. Writing · 2 Redacciones (25%)</span>
          {exam.writing.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p className="text-sm">{q.prompt}</p>
              <textarea rows={2} value={writeTexts[i] || ''} onChange={e => setWriteTexts(p => ({ ...p, [i]: e.target.value }))} placeholder="Escribe en inglés con estructura completa y punto final..." style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="w-full rounded-lg border p-2 text-xs" />
            </div>
          ))}
        </div>

        <button type="button" onClick={evaluateExam} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="w-full rounded-xl py-3 text-sm font-bold shadow hover:opacity-90">
          Calificar Examen (10 Reactivos)
        </button>
        {warn && <p style={{ color: 'var(--text-muted)' }} className="text-center text-xs">{warn}</p>}

        {result && (
          <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: result.passed ? 'var(--accent-color)' : '#f43f5e' }} className="rounded-xl border-2 p-4">
            <div className="flex items-center justify-between text-base font-bold">
              <span>{result.passed ? '🎉 ¡Examen Aprobado! Siguiente desbloqueado' : '⚠️ Mínimo 80% requerido'}</span>
              <span style={{ color: 'var(--accent-color)' }}>{result.total}%</span>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
              Listening: {result.sListen}/25 ({result.lOk}/3) · Speaking: {result.sSpeak}/25 · Reading: {result.sRead}/25 ({result.rOk}/2) · Writing: {result.sWrite}/25.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
