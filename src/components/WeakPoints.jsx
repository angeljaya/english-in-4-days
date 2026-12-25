import React, { useState, useMemo } from 'react';
import { Volume2, Trash2, Star, ArrowUpDown, Calendar, BookOpen, Zap } from 'lucide-react';
import Drills from './Drills';
import { isLabel, hint } from '../utils/text';

function formatDateTime(ts) {
  if (!ts) return 'Sin fecha';
  try {
    return new Date(ts).toLocaleString('es-BO', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch { return ''; }
}

export default function WeakPoints({ weak = {}, onToggleWeak, onToggleImportant, onClear, speak, stop, isSpeaking, markStudied }) {
  const [sortBy, setSortBy] = useState('priority');
  const [drillOn, setDrillOn] = useState(false);

  const items = useMemo(() => {
    const list = Object.values(weak).map((item) => ({
      ...item,
      ts: item.addedAt || item.at || 0,
      fails: item.fails || 1,
      important: Boolean(item.important),
    }));
    return list.sort((a, b) => {
      if (sortBy === 'oldest') return a.ts - b.ts;
      if (sortBy === 'newest') return b.ts - a.ts;
      if (a.important !== b.important) return a.important ? -1 : 1;
      if (b.fails !== a.fails) return b.fails - a.fails;
      return b.ts - a.ts;
    });
  }, [weak, sortBy]);

  const cardStyle = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)', padding: 'var(--card-pad)' };

  return (
    <div className="space-y-4">
      <div style={cardStyle} className="space-y-3 rounded-2xl border shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Puntos Débiles ({items.length})</h2>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs">Ordena por prioridad o antigüedad y entrena tu memoria activa.</p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button type="button" onClick={() => setDrillOn((d) => !d)}
                style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold shadow-sm hover:opacity-90">
                <Zap className="h-3.5 w-3.5" /> {drillOn ? 'Cerrar entrenamiento' : 'Practicar ahora'}
              </button>
            )}
            {items.length > 0 && (
              <button type="button" onClick={() => { if (window.confirm('¿Limpiar toda la lista de puntos débiles?')) onClear?.(); }}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-500 hover:opacity-85">
                Limpiar
              </button>
            )}
          </div>
        </div>

        {items.length > 0 && !drillOn && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span style={{ color: 'var(--text-muted)' }} className="mr-1 flex items-center gap-1 text-xs font-semibold">
              <ArrowUpDown className="h-3.5 w-3.5" /> Ordenar:
            </span>
            {[
              { id: 'priority', label: 'Prioridad (Importantes)' },
              { id: 'newest', label: 'Más reciente → antigua' },
              { id: 'oldest', label: 'Más antigua → reciente' },
            ].map((opt) => (
              <button key={opt.id} type="button" onClick={() => setSortBy(opt.id)}
                style={sortBy === opt.id ? { backgroundColor: 'var(--accent-color)', color: '#fff', borderColor: 'var(--accent-color)' } : { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' }}
                className="rounded-lg border px-2.5 py-1 text-xs font-semibold transition">
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {drillOn && items.length > 0 && (
        <>
          <Drills weak={weak} onlyWeak speak={speak} markStudied={markStudied} onMaster={onToggleWeak} />
        </>
      )}

      {items.length === 0 ? (
        <div style={cardStyle} className="rounded-2xl border p-8 text-center">
          <p className="text-sm font-semibold">No tienes puntos débiles pendientes.</p>
          <p style={{ color: 'var(--text-muted)' }} className="mt-1 text-xs">Marca cualquier frase con la estrella en tus lecciones o falla alguna pregunta en el Examen para practicarla aquí.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div key={item.en} style={{ backgroundColor: 'var(--bg-card)', borderColor: item.important ? 'var(--accent-color)' : 'var(--border-subtle)' }}
              className="rounded-2xl border p-3.5 shadow-sm transition">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.important && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-500">★ Alta prioridad</span>}
                    {item.fails > 1 && <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500">{item.fails} fallos</span>}
                    <span style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--accent-color)' }} className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold">
                      <BookOpen className="h-3 w-3" /> {item.day || 'Lección'}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }} className="inline-flex items-center gap-1 text-[11px]">
                      <Calendar className="h-3 w-3" /> {formatDateTime(item.ts)}
                    </span>
                  </div>
                  <p className="text-sm font-bold leading-snug">{item.en}</p>
                  {!isLabel(item.es) && <p style={{ color: 'var(--text-muted)' }} className="text-xs">{item.es}</p>}
                </div>

                <div className="flex flex-shrink-0 items-center gap-1">
                  <button type="button" onClick={() => (isSpeaking ? stop?.() : speak?.(item.en))} style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--accent-color)' }}
                    className="grid h-8 w-8 place-items-center rounded-lg hover:opacity-80" title="Escuchar pronunciación">
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => onToggleImportant?.(item.en)}
                    className={`grid h-8 w-8 place-items-center rounded-lg border transition ${item.important ? 'border-amber-500/40 bg-amber-500/15 text-amber-500' : 'border-slate-500/20 opacity-60 hover:opacity-100'}`}
                    title={item.important ? 'Quitar prioridad alta' : 'Marcar como muy importante'}>
                    <Star className="h-4 w-4" fill={item.important ? 'currentColor' : 'none'} />
                  </button>
                  <button type="button" onClick={() => onToggleWeak?.(item)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/25 text-rose-500 hover:bg-rose-500/10" title="Ya lo domino (quitar de débiles)">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
