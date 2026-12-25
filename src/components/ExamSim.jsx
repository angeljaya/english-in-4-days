import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSpeech } from '../hooks/useSpeech';
import { useRecognition } from '../hooks/useRecognition';
import { compareSpeech } from '../utils/diff';
import { recordExamAttempt, logError } from '../utils/analytics';
import { useNoMic } from '../utils/noMic';
import WordOrder from './WordOrder';
import { readJSON, writeJSON } from '../utils/storage';
import { EXAM_BANK, EXAM_ORDER } from '../data/examBank';

const UNLOCK_KEY = 'e4d_unlocked_exams_v1';
const LABELS = { day1: 'Lun', day2: 'Mar', day3: 'Mié', day4: 'Jue', day5: 'Vie', day6: 'Sáb', day7: 'Dom', final: 'Final' };

const SPANISH = /[ñ¿¡áéíóú]|\b(hola|adios|gracias|porque|pero|siempre|nunca|ahora|hoy|ayer|tengo|tiene|somos|estan|hacer|quiero|puedo|donde|cuando|quien|muy|mucho|nada|alguien|nadie|soy|eres|estoy|voy)\b/i;

function loadUnlocked() {
  try {
    const list = JSON.parse(localStorage.getItem(UNLOCK_KEY) || '["day1"]');
    // Quien ya tenía el Final (aprobó el Día 4) continúa en el Día 5
    if (list.includes('final') && !list.includes('day5')) list.push('day5');
    return list;
  } catch {
    return ['day1'];
  }
}

const shuffled = (n) => {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const bonusWords = (difficulty) => (difficulty === 'advanced' ? 4 : difficulty === 'intermediate' ? 2 : 0);

const DRAFT_KEY = 'e4d_exam_draft_v1';
const EMPTY = {};

function checkWriting(q, text, difficulty) {
  const val = (text || '').trim();
  const count = val ? val.split(/\s+/).length : 0;
  const okEnglish = val.length > 0 && !SPANISH.test(val.replace(/\b(salte\u00f1as?|Potos\u00ed|Jes\u00fas|Mar\u00eda|Jos\u00e9)\b/gi, ''));
  const okWords = count >= q.minWords + bonusWords(difficulty);
  const okRegex = q.requiredRegex.test(val.replace(/[’‘]/g, "'"));
  const okPunct = /[.!?]$/.test(val);
  const points = okEnglish ? (okWords ? 0.4 : 0) + (okRegex ? 0.4 : 0) + (okPunct ? 0.2 : 0) : 0;
  return { val, count, okEnglish, okWords, okRegex, okPunct, points };
}

export default function ExamSim({ difficulty = 'basic', onAddWeak, markStudied }) {
  const [unlocked, setUnlocked] = useState(loadUnlocked);
  const [target] = useState(() => {
    try { return localStorage.getItem('e4d_target_exam'); } catch { return null; }
  });
  useEffect(() => { try { localStorage.removeItem('e4d_target_exam'); } catch {} }, []);
  const [saved] = useState(() => readJSON(DRAFT_KEY, {}));
  const [activeId, setActiveId] = useState(() => {
    if (target && unlocked.includes(target)) return target;
    if (saved.last && unlocked.includes(saved.last)) return saved.last; // sigue donde quedaste
    return [...EXAM_ORDER].reverse().find((id) => unlocked.includes(id)) || 'day1';
  });
  const [notice, setNotice] = useState(() =>
    target && !unlocked.includes(target) ? `El examen de ${LABELS[target]} aún está bloqueado. Aprueba con 80% el anterior para abrirlo.` : ''
  );
  const [attempt, setAttempt] = useState(0);
  const [drafts, setDrafts] = useState(() => saved.sheets || {});
  const [activeMicIdx, setActiveMicIdx] = useState(null);
  const [result, setResult] = useState(null);
  const [warn, setWarn] = useState('');
  const sigRef = useRef('');

  const { speak, stop: stopSpeech, isSpeaking: speaking, recogLang } = useSpeech();
  const { listening: micOn, transcript, error: micError, start: startMic, stop: stopMic, cancel: cancelMic, supported: micSupported } = useRecognition(recogLang);
  const canType = !micSupported || !!micError;
  const noMic = useNoMic();

  // Cada examen y nivel tiene su borrador. Hablado y ordenado se guardan por separado.
  const draftKey = `${activeId}|${difficulty}`;
  const mode = noMic ? 'order' : 'mic';
  const sheet = drafts[draftKey] || EMPTY;
  const listenAns = sheet.listen || {};
  const readAns = sheet.read || {};
  const writeTexts = sheet.write || {};
  const speakTexts = sheet[mode] || {};
  const setter = (field) => (value) => setDrafts((all) => {
    const current = all[draftKey] || EMPTY;
    const next = typeof value === 'function' ? value(current[field] || {}) : value;
    return { ...all, [draftKey]: { ...current, [field]: next } };
  });
  const setListenAns = setter('listen');
  const setReadAns = setter('read');
  const setWriteTexts = setter('write');
  const setSpeakTexts = setter(mode);

  useEffect(() => {
    if (transcript && activeMicIdx !== null) setSpeakTexts((prev) => ({ ...prev, [activeMicIdx]: transcript }));
  }, [transcript]);

  const gradedRef = useRef(new Set());
  const clearScreen = () => {
    stopSpeech();
    cancelMic();
    sigRef.current = '';
    setAttempt((n) => n + 1);
    setResult(null); setActiveMicIdx(null); setWarn('');
  };
  const dropDrafts = (keys) => setDrafts((all) => Object.fromEntries(Object.entries(all).filter(([k]) => !keys.includes(k))));
  // Solo "Volver a intentar" borra respuestas
  const resetAll = () => { dropDrafts([draftKey]); clearScreen(); };
  useEffect(() => () => stopSpeech(), []);
  useEffect(() => {
    clearScreen();
    if (gradedRef.current.size) { dropDrafts([...gradedRef.current]); gradedRef.current.clear(); }
  }, [activeId, difficulty]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { cancelMic(); sigRef.current = ''; setResult(null); setActiveMicIdx(null); setWarn(''); }, [noMic]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // un examen ya calificado no se guarda como pendiente
    const sheets = result ? Object.fromEntries(Object.entries(drafts).filter(([k]) => k !== draftKey)) : drafts;
    writeJSON(DRAFT_KEY, { last: sheets[draftKey] ? activeId : null, sheets });
  }, [drafts, result, draftKey, activeId]);

  const baseExam = EXAM_BANK[activeId];
  const exam = { title: baseExam.title, ...baseExam.levels[difficulty] };
  // Orden de las opciones distinto en cada intento
  const order = useMemo(() => ({
    listening: exam.listening.map((q) => shuffled(q.options.length)),
    reading: exam.reading.map((q) => shuffled(q.options.length)),
  }), [activeId, difficulty, attempt]);

  const selectExam = (id) => {
    if (!unlocked.includes(id)) {
      setNotice(`El examen de ${LABELS[id]} se abre al aprobar el anterior con 80%.`);
      return;
    }
    setNotice('');
    setActiveId(id);
  };
  const handleMic = (idx) => {
    if (micOn && activeMicIdx === idx) { stopMic(); return; }
    cancelMic();
    setActiveMicIdx(idx);
    startMic();
  };

  const evaluateExam = () => {
    const filled = (o) => Object.values(o).filter(v => String(v ?? '').trim() !== '').length;
    const answered = filled(listenAns) + filled(readAns) + filled(speakTexts) + filled(writeTexts);
    if (!answered) { setWarn('Responde al menos una pregunta antes de calificar.'); return; }
    const sig = JSON.stringify([activeId, difficulty, listenAns, speakTexts, readAns, writeTexts]);
    if (sigRef.current === sig) return;
    sigRef.current = sig;
    gradedRef.current.add(draftKey);
    setWarn('');
    stopSpeech();
    cancelMic();
    markStudied?.();

    const lOk = exam.listening.filter((q, i) => listenAns[i] === q.answer).length;
    const sListen = Math.round((lOk / exam.listening.length) * 25);

    let spSum = 0;
    const speakBreakdown = exam.speaking.map((q, i) => {
      const { words, score } = compareSpeech(q.target, speakTexts[i] || '');
      const ratio = score / 100;
      spSum += ratio >= 0.75 ? 1 : ratio;
      return words.map(w => ({ word: w.word, ok: w.ok }));
    });
    const sSpeak = Math.round((spSum / exam.speaking.length) * 25);

    const rOk = exam.reading.filter((q, i) => readAns[i] === q.answer).length;
    const sRead = Math.round((rOk / exam.reading.length) * 25);

    let wPts = 0;
    exam.writing.forEach((q, i) => { wPts += checkWriting(q, writeTexts[i], difficulty).points; });
    const sWrite = Math.round((wPts / exam.writing.length) * 25);

    // A "Débiles" solo llegan frases correctas en inglés, con su traducción real
    const mistakes = [];
    const fail = (skill, en, es) => {
      mistakes.push({ skill, en, es });
      onAddWeak?.({ en, es, day: exam.title, type: skill });
      logError({ Listening: 'listening', Speaking: noMic ? 'grammar' : 'pronunciation', Reading: 'vocabulary', Writing: 'grammar' }[skill], en, es);
    };
    exam.listening.forEach((q, i) => { if (listenAns[i] !== q.answer) fail('Listening', q.audio, q.es); });
    exam.speaking.forEach((q, i) => {
      const okCnt = speakBreakdown[i].filter((w) => w.ok).length;
      if (okCnt / speakBreakdown[i].length < 0.75) fail('Speaking', q.target, q.es);
    });
    exam.reading.forEach((q, i) => { if (readAns[i] !== q.answer) fail('Reading', q.key.en, q.key.es); });
    exam.writing.forEach((q, i) => { if (checkWriting(q, writeTexts[i], difficulty).points < 0.8) fail('Writing', q.sample, q.es); });

    const scores = [{ n: 'Listening', v: sListen }, { n: 'Speaking', v: sSpeak }, { n: 'Reading', v: sRead }, { n: 'Writing', v: sWrite }];
    const weakestSkill = scores.sort((a, b) => a.v - b.v)[0];

    const total = sListen + sSpeak + sRead + sWrite;
    const passed = total >= 80;
    recordExamAttempt({ dayId: activeId, score: total, passed });
    let unlockedNext = null;
    if (passed) {
      const nextId = EXAM_ORDER[EXAM_ORDER.indexOf(activeId) + 1];
      if (nextId && !unlocked.includes(nextId)) {
        const updated = [...unlocked, nextId];
        setUnlocked(updated);
        localStorage.setItem(UNLOCK_KEY, JSON.stringify(updated));
        unlockedNext = nextId;
      }
    }
    setResult({ total, passed, sListen, sSpeak, sRead, sWrite, lOk, rOk, speakBreakdown, unlockedNext, mistakes, weakestSkill });
  };

  const cardStyle = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' };
  const boxStyle = { backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' };

  return (
    <div style={cardStyle} className="space-y-5 rounded-2xl border shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">Exámenes Integrales (10 Reactivos · 4 Habilidades)</h3>
          <p style={{ color: 'var(--text-muted)' }} className="text-xs">Aprueba con ≥ 80% para desbloquear el siguiente</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {EXAM_ORDER.map(id => {
          const isUnlocked = unlocked.includes(id);
          const isCurrent = activeId === id;
          return (
            <button key={id} type="button" onClick={() => selectExam(id)} aria-disabled={!isUnlocked}
              style={isCurrent ? { backgroundColor: 'var(--accent-color)', color: '#fff', borderColor: 'var(--accent-color)' } : boxStyle}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${!isUnlocked ? 'cursor-not-allowed opacity-45' : 'hover:opacity-90'}`}>
              {isUnlocked ? '✓ ' : '🔒'}{LABELS[id]}
            </button>
          );
        })}
      </div>

      {notice && <p style={boxStyle} className="rounded-xl border p-3 text-xs">{notice}</p>}

      <div style={{ borderColor: 'var(--border-subtle)' }} className="space-y-5 border-t pt-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold">{exam.title}</h4>
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-semibold uppercase">Nivel: {{ basic: 'Básico', intermediate: 'Intermedio', advanced: 'Avanzado' }[difficulty]}</span>
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">1. Listening · 3 Audios (25%)</span>
          {exam.listening.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{q.prompt}</span>
                <button type="button" onClick={() => speaking ? stopSpeech() : speak(q.audio)} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-lg px-3 py-1 text-xs font-semibold">
                  {speaking ? 'Detener' : 'Escuchar'}
                </button>
              </div>
              <div className="space-y-1.5">
                {(order.listening[i] || []).map((oi) => (
                  <label key={oi} style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-xs">
                    <input type="radio" name={`l_${attempt}_${i}`} checked={listenAns[i] === oi} onChange={() => setListenAns(p => ({ ...p, [i]: oi }))} />
                    <span>{q.options[oi]}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">{noMic ? '2. Ordena las palabras · 3 frases (25%)' : '2. Speaking · 3 Pronunciaciones (25%)'}</span>
          {exam.speaking.map((q, i) => noMic ? (
            <div key={`order-${draftKey}-${attempt}-${i}`} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3">
              <span className="text-sm font-medium">{q.es}</span>
              <WordOrder phrase={q.target} value={speakTexts[i] || ''} onChange={(v) => setSpeakTexts(p => ({ ...p, [i]: v }))} />
              {result && <p className="text-xs font-semibold">Correcta: {q.target}</p>}
            </div>
          ) : (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{q.prompt}</span>
                {micSupported && (
                  <button type="button" onClick={() => handleMic(i)} style={micOn && activeMicIdx === i ? { backgroundColor: '#e11d48', color: '#fff' } : { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="rounded-lg border px-3 py-1 text-xs font-semibold">
                    {micOn && activeMicIdx === i ? 'Detener' : 'Grabar'}
                  </button>
                )}
              </div>
              <p style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-color)' }} className="rounded-lg px-3 py-1.5 font-mono text-xs font-semibold">"{q.target}"</p>
              <input type="text" value={speakTexts[i] || ''} onChange={e => setSpeakTexts(p => ({ ...p, [i]: e.target.value }))} readOnly={!canType} placeholder={!canType ? "Pulsa 'Grabar' y pronuncia la frase en voz alta..." : "Sin micrófono: escribe aquí la frase..."} style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }} className="w-full rounded-lg border px-3 py-1.5 text-xs" />
              {result?.speakBreakdown?.[i] && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {result.speakBreakdown[i].map((item, wi) => (
                    <span key={wi} className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${item.ok ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 line-through'}`}>
                      {item.ok ? '✓' : '✗'} {item.word}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
          {micError && <p className="text-xs text-rose-500">{micError} Puedes escribir la frase.</p>}
        </div>

        <div style={boxStyle} className="space-y-3 rounded-xl border p-4">
          <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold uppercase">3. Reading · 2 Comprensiones (25%)</span>
          {exam.reading.map((q, i) => (
            <div key={i} style={{ borderColor: 'var(--border-subtle)' }} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent-color)' }} className="rounded-lg border-l-4 p-3 text-xs italic">{q.passage}</p>
              <p className="text-sm font-medium">{q.question}</p>
              {(order.reading[i] || []).map((oi) => (
                <label key={oi} style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-xs">
                  <input type="radio" name={`r_${attempt}_${i}`} checked={readAns[i] === oi} onChange={() => setReadAns(p => ({ ...p, [i]: oi }))} />
                  <span>{q.options[oi]}</span>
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
              {(() => {
                const { val, count: wCount, okEnglish, okWords, okRegex, okPunct } = checkWriting(q, writeTexts[i], difficulty);
                const reqWords = q.minWords + bonusWords(difficulty);
                return (
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                    <span className={`rounded-full border px-2 py-0.5 font-medium ${okEnglish ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : val.length > 0 ? 'border-rose-500/40 bg-rose-500/15 text-rose-500' : 'border-slate-500/20 opacity-70'}`}>
                      {okEnglish ? '\u2713' : '\u25cb'} {val.length > 0 && !okEnglish ? 'Evita espa\u00f1ol' : 'Solo ingl\u00e9s'}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 font-medium ${okWords ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'border-slate-500/20 opacity-70'}`}>
                      {okWords ? '✓' : '○'} Palabras: {wCount}/{reqWords}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 font-medium ${okRegex ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'border-slate-500/20 opacity-70'}`}>
                      {okRegex ? '✓' : '○'} Estructura pedida
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 font-medium ${okPunct ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'border-slate-500/20 opacity-70'}`}>
                      {okPunct ? '✓' : '○'} Punto final (. ! ?)
                    </span>
                  </div>
                );
              })()}
              {result && <p style={{ color: 'var(--text-muted)' }} className="text-xs">Respuesta modelo: <em>{q.sample}</em></p>}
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
              <span>{result.passed ? '✓ ¡Examen Aprobado! Siguiente desbloqueado' : '! Mínimo 80% requerido'}</span>
              <span style={{ color: 'var(--accent-color)' }}>{result.total}%</span>
            </div>
            <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
              Listening: {result.sListen}/25 ({result.lOk}/3) · Speaking: {result.sSpeak}/25 · Reading: {result.sRead}/25 ({result.rOk}/2) · Writing: {result.sWrite}/25.
            </p>
            {result.mistakes?.length > 0 && (
              <div style={{ borderColor: 'var(--border-subtle)' }} className="mt-3 border-t pt-2.5 text-xs">
                <p className="font-semibold">
                  Habilidad a reforzar: <span style={{ color: 'var(--accent-color)' }}>{result.weakestSkill.n} ({result.weakestSkill.v}/25)</span> · Se enviaron <strong>{result.mistakes.length}</strong> frase(s) a tu pestaña <strong>Débiles</strong> para repasar.
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => { resetAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-main)', backgroundColor: 'var(--bg-card)' }}
              className="mt-3 w-full rounded-xl border py-2.5 text-xs font-bold hover:opacity-85 transition"
            >
              ↻ Volver a intentar examen (conserva historial y candados)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
