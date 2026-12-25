import React, { useState, useEffect } from 'react';
import { getDailyQueue, reviewSRSCard, nextInterval } from '../utils/srs';
import { logError } from '../utils/analytics';
import { trackMission } from '../utils/habit';

export default function DailyReview({ weak = {}, speak, markStudied }) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [attempt, setAttempt] = useState('');
  const [doneCount, setDoneCount] = useState(0);
  const [sessionGood, setSessionGood] = useState(0);

  const reloadQueue = () => {
    setQueue(getDailyQueue(weak, 15));
    setIndex(0);
    setRevealed(false);
    setAttempt('');
  };

  useEffect(() => {
    reloadQueue();
  }, [weak]);

  const card = queue[index];

  useEffect(() => {
    const onKey = (e) => {
      if (!card) return;
      const tag = e.target?.tagName;
      if (tag === 'BUTTON' || tag === 'SELECT') return;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Enter' && !revealed) {
          e.preventDefault();
          setRevealed(true);
        }
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed(r => !r);
      } else if (e.key.toLowerCase() === 'a' && revealed) {
        e.preventDefault();
        speak?.(card.en);
      } else if (revealed && e.key === '1') {
        handleGrade('again');
      } else if (revealed && e.key === '2') {
        handleGrade('good');
      } else if (revealed && e.key === '3') {
        handleGrade('easy');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleGrade = (quality) => {
    if (!card) return;
    const repeat = card.repeat || 0;
    // Al fallar, la tarjeta vuelve unas posiciones más adelante (hasta 2 veces por ronda)
    if (!repeat || quality !== 'again') reviewSRSCard(card.en, quality);
    if (!repeat) trackMission('review');
    markStudied?.();
    if (quality === 'again' && !repeat) logError('vocabulary', card.en, card.es);
    const next = [...queue];
    if (quality === 'again' && repeat < 2) next.splice(index + 4, 0, { ...card, repeat: repeat + 1 });
    setDoneCount(c => c + 1);
    if (quality !== 'again') setSessionGood(g => g + 1);
    setRevealed(false);
    setAttempt('');
    if (index + 1 < next.length) {
      setQueue(next);
      setIndex(i => i + 1);
    } else {
      setQueue([]);
    }
  };

  const cardStyle = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' };
  const softStyle = { backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' };

  return (
    <div style={cardStyle} className="mb-6 space-y-4 rounded-2xl border shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">🧠 Hoy toca repasar · Repetición Espaciada</h3>
          <p style={{ color: 'var(--text-muted)' }} className="text-xs">Recuperación activa: intenta recordar la frase en inglés antes de revelarla.</p>
        </div>
        <span style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--accent-color)' }} className="metric rounded-full px-3 py-1 text-xs font-bold">
          {queue.length > 0 ? `${index + 1} de ${queue.length} pendientes` : `¡Completado (${doneCount} hoy)!`}
        </span>
      </div>

      {!card ? (
        <div style={softStyle} className="rounded-xl border p-5 text-center">
          <p className="text-sm font-semibold">🎉 ¡Estás al día con tu cola de repaso de hoy!</p>
          <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">
            {doneCount > 0
              ? `Repasaste ${doneCount} tarjeta(s) hoy con ${Math.round((sessionGood / doneCount) * 100)}% de precisión. Las tarjetas volverán según tu curva de memoria.`
              : 'Las tarjetas volverán automáticamente según tu curva de memoria.'}
          </p>
          <button type="button" onClick={reloadQueue} style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-color)' }} className="mt-3 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-80">
            Seguir con otra ronda
          </button>
        </div>
      ) : (
        <div style={softStyle} className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--accent-color)' }} className="font-bold uppercase">Origen: {card.source}{card.repeat ? ' · otra vez' : card.extra ? ' · repaso extra' : ''}</span>
            <span style={{ color: 'var(--text-muted)' }}>Intervalo actual: {card.interval || 0}d</span>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border p-4">
            <span style={{ color: 'var(--text-muted)' }} className="block text-[11px] uppercase">{card.es ? '¿Cómo se dice en inglés?' : 'Escucha y escribe lo que oyes'}</span>
            {card.es ? (
              <p className="mt-1 text-base font-bold">{card.es}</p>
            ) : (
              <button type="button" onClick={() => speak?.(card.en)} className="mt-2 rounded-lg px-3 py-2 text-sm font-bold" style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--accent-color)' }}>🔊 Escuchar</button>
            )}
          </div>

          {!revealed ? (
            <div className="space-y-2">
              <input
                type="text"
                value={attempt}
                onChange={e => setAttempt(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { setRevealed(true); speak?.(card.en); } }}
                placeholder="Escribe tu intento en inglés (opcional) y pulsa Enter..."
                style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }}
                className="w-full rounded-lg border px-3 py-2 text-xs"
              />
              <button type="button" onClick={() => { setRevealed(true); speak?.(card.en); }} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="w-full rounded-xl py-2.5 text-xs font-bold shadow hover:opacity-90">
                Mostrar respuesta y escuchar 🔊
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent-color)' }} className="flex items-center justify-between rounded-xl border-2 p-3.5">
                <div>
                  <span style={{ color: 'var(--text-muted)' }} className="block text-[11px]">Respuesta correcta:</span>
                  <p style={{ color: 'var(--accent-color)' }} className="text-base font-extrabold">{card.en}</p>
                  {attempt.trim() && <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">Tu intento: <em>"{attempt}"</em></p>}
                </div>
                <button type="button" onClick={() => speak?.(card.en)} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-lg px-3 py-2 text-xs font-bold">
                  🔊 Oír
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-xs font-semibold">
                <button type="button" onClick={() => handleGrade('again')} className="rounded-xl border border-rose-500/40 bg-rose-500/10 py-2.5 text-rose-500 hover:bg-rose-500/20">
                  Otra vez (hoy)
                </button>
                <button type="button" onClick={() => handleGrade('good')} style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }} className="rounded-xl border bg-emerald-500/10 py-2.5 hover:opacity-85">
                  Bien ({nextInterval(card, 'good')}d)
                </button>
                <button type="button" onClick={() => handleGrade('easy')} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-xl py-2.5 shadow hover:opacity-90">
                  Fácil ({nextInterval(card, 'easy')}d)
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <p style={{ color: 'var(--text-muted)' }} className="hidden text-center text-[11px] sm:block">
        Atajos PC: [Espacio] voltear · [A] audio · [1] Otra vez · [2] Bien · [3] Fácil
      </p>
    </div>
  );
}
