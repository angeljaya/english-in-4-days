import React, { useState, useEffect } from 'react';
import { getStudyLog, getExamLog, todayKey, localDateKey, errorSummary } from '../utils/analytics';

function buildLastDays(count = 56) {
  const days = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(localDateKey(d));
  }
  return days;
}

export default function StudyHeatmaps({ onPractice }) {
  const [studyLog, setStudyLog] = useState({});
  const [examLog, setExamLog] = useState({});

  useEffect(() => {
    const sync = () => { setStudyLog(getStudyLog()); setExamLog(getExamLog()); };
    sync();
    window.addEventListener('e4d-analytics-updated', sync);
    return () => window.removeEventListener('e4d-analytics-updated', sync);
  }, []);

  const errors = errorSummary(30);
  const worst = Math.max(1, ...errors.map((e) => e.count));
  const dates = buildLastDays(56);
  const todayMin = Math.round(studyLog[todayKey()] || 0);
  const totalMin = Math.round(Object.values(studyLog).reduce((a, b) => a + b, 0));
  const totalPassed = Object.values(examLog).reduce((a, b) => a + (b.passed || 0), 0);

  return (
    <div style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' }} className="mb-6 space-y-4 rounded-2xl border shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold">Analíticas de Estudio y Exámenes</h3>
          <p style={{ color: 'var(--text-muted)' }} className="text-xs">Últimas 8 semanas (rastreo automático)</p>
        </div>
        <div className="flex gap-2 text-xs">
          <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border px-3 py-1.5">
            <span style={{ color: 'var(--text-muted)' }} className="block">Hoy</span>
            <strong style={{ color: 'var(--accent-color)' }}>{todayMin} min</strong>
          </div>
          <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border px-3 py-1.5">
            <span style={{ color: 'var(--text-muted)' }} className="block">Total</span>
            <strong>{totalMin} min</strong>
          </div>
          <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border px-3 py-1.5">
            <span style={{ color: 'var(--text-muted)' }} className="block">Aprobados</span>
            <strong style={{ color: 'var(--accent-color)' }}>{totalPassed}</strong>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border p-3">
          <div className="mb-2 flex justify-between text-xs font-semibold"><span>Días de Estudio</span><span style={{ color: 'var(--text-muted)' }}>Minutos/día</span></div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
            {dates.map(d => {
              const m = Math.round(studyLog[d] || 0);
              const op = !m ? 0 : m < 10 ? 0.35 : m < 25 ? 0.65 : 1;
              return <div key={d} title={`${d}: ${m} min`} style={op ? { backgroundColor: 'var(--accent-color)', opacity: op } : { backgroundColor: 'var(--border-subtle)' }} className="h-3.5 w-full rounded-sm" />;
            })}
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="rounded-xl border p-3">
          <div className="mb-2 flex justify-between text-xs font-semibold"><span>Exámenes</span><span style={{ color: 'var(--text-muted)' }}>Intento / Aprobado</span></div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
            {dates.map(d => {
              const e = examLog[d];
              const st = !e?.attempts ? { backgroundColor: 'var(--border-subtle)' } : e.passed > 0 ? { backgroundColor: 'var(--accent-color)' } : { backgroundColor: 'var(--accent-color)', opacity: 0.4 };
              return <div key={d} title={e ? `${d}: ${e.passed}/${e.attempts} (${e.bestScore}%)` : d} style={st} className="h-3.5 w-full rounded-sm" />;
            })}
          </div>
        </div>
      </div>
      <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="space-y-2 rounded-xl border p-3">
        <p className="text-xs font-semibold">Mapa de errores (últimos 30 días)</p>
        {errors.map((e) => (
          <div key={e.id} className="flex items-center gap-2 text-xs">
            <span className="w-24 flex-shrink-0">{e.label}</span>
            <div style={{ backgroundColor: 'var(--border-subtle)' }} className="h-2 flex-1 overflow-hidden rounded-full">
              <div style={{ width: `${(e.count / worst) * 100}%`, backgroundColor: 'var(--accent-color)' }} className="h-full" />
            </div>
            <span className="w-6 text-right">{e.count}</span>
            <button type="button" disabled={!e.count} onClick={() => onPractice?.(e.id)} style={{ borderColor: 'var(--accent-color)', color: 'var(--accent-color)' }} className="rounded-lg border px-2 py-1 font-semibold disabled:opacity-30">Practicar esto</button>
          </div>
        ))}
      </div>
    </div>
  );
}
