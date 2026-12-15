import React, { useState, useEffect } from 'react';
import { getDailyQueue, reviewSRSCard } from '../utils/srs';

export default function DailyReview({ weak = {}, speak }) {
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [attempt, setAttempt] = useState('');
  const [doneCount, setDoneCount] = useState(0);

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

  const handleGrade = (quality) => {
    if (!card) return;
    reviewSRSCard(card.en, quality);
    setDoneCount(c => c + 1);
    setRevealed(false);
    setAttempt('');
    if (index + 1 < queue.length) {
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
        <span style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--accent-color)' }} className="rounded-full px-3 py-1 text-xs font-bold">
          {queue.length > 0 ? `${index + 1} de ${queue.length} pendientes` : `¡Completado (${doneCount} hoy)!`}
        </span>
      </div>

      {!card ? (
        <div style={softStyle} className="rounded-xl border p-5 text-center">
          <p className="text-sm font-semibold">🎉 ¡Estás al día con tu cola de repaso de hoy!</p>
          <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">Las tarjetas volverán automáticamente según tu curva de memoria.</p>
          <button type="button" onClick={reloadQueue} style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-color)' }} className="mt-3 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:opacity-80">
            Buscar más tarjetas disponibles
          </button>
        </div>
      ) : (
        <div style={softStyle} className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: 'var(--accent-color)' }} className="font-bold uppercase">Origen: {card.source}</span>
            <span style={{ color: 'var(--text-muted)' }}>Intervalo actual: {card.interval || 0}d</span>
          </div>

          <div style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border p-4">
            <span style={{ color: 'var(--text-muted)' }} className="block text-[11px] uppercase">¿Cómo se dice en inglés?</span>
            <p className="mt-1 text-base font-bold">{card.es}</p>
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
                  Otra vez (1d)
                </button>
                <button type="button" onClick={() => handleGrade('good')} style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }} className="rounded-xl border bg-emerald-500/10 py-2.5 hover:opacity-85">
                  Bien ({card.reps === 0 ? '1d' : card.reps === 1 ? '3d' : `${Math.min(30, Math.round(card.interval * 2.2))}d`})
                </button>
                <button type="button" onClick={() => handleGrade('easy')} style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }} className="rounded-xl py-2.5 shadow hover:opacity-90">
                  Fácil ({card.reps === 0 ? '3d' : `${Math.min(45, Math.round(Math.max(3, card.interval) * 2.5))}d`})
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
