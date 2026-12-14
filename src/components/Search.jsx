import { useState, useMemo } from 'react';
import { Search as SearchIcon, Volume2, Star, ArrowRight, X } from 'lucide-react';
import { buildIndex, searchIndex } from '../utils/searchIndex';

export default function Search({ speak, weak, onToggleWeak, onGo }) {
  const index = useMemo(buildIndex, []);
  const [q, setQ] = useState('');
  const results = useMemo(() => searchIndex(index, q), [index, q]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
      <div className="card p-2 flex items-center gap-2">
        <SearchIcon className="w-5 h-5 text-slate-400 ml-2 flex-shrink-0" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Busca en inglés o español: should, comer, DO / DOES…"
          className="flex-1 bg-transparent h-11 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
          autoFocus
        />
        {q && (
          <button onClick={() => setQ('')} className="w-9 h-9 grid place-items-center text-slate-400" aria-label="Borrar búsqueda">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {!q && <p className="text-sm text-slate-500 px-1">Busca cualquier palabra, verbo, tarjeta, ejemplo, pregunta o respuesta modelo.</p>}
      {q && results.length === 0 && <p className="text-sm text-slate-400 px-1">No encontré resultados para “{q}”.</p>}
      {q && results.length > 0 && <p className="text-[11px] text-slate-500 px-1">{results.length} resultado(s)</p>}

      <div className="space-y-2">
        {results.map((r, i) => {
          const long = r.en.length > 140;
          return (
            <div key={i} className="p-3 rounded-xl border bg-white/5 border-white/5">
              <div className="flex items-start gap-2">
                <button onClick={() => speak(r.en)} className="flex-shrink-0 w-9 h-9 grid place-items-center rounded-lg bg-info/15 text-info" aria-label="Escuchar">
                  <Volume2 className="w-4 h-4" />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-100 leading-snug">
                    {long ? `${r.en.slice(0, 140)}…` : r.en}
                  </p>
                  {r.es && <p className="text-xs text-slate-400 mt-0.5">{r.es}</p>}
                  <p className="text-[10px] text-slate-500 mt-1">{r.where}</p>
                </div>
                {!long && (
                  <button
                    onClick={() => onToggleWeak({ en: r.en, es: r.es })}
                    className={`flex-shrink-0 w-8 h-8 grid place-items-center rounded-lg ${weak[r.en] ? 'bg-warn/20 text-warn' : 'bg-white/5 text-slate-500'}`}
                    aria-label="Marcar como me cuesta"
                  >
                    <Star className="w-4 h-4" fill={weak[r.en] ? 'currentColor' : 'none'} />
                  </button>
                )}
              </div>
              <button onClick={() => onGo(r.dayId)} className="mt-2 text-[11px] text-info flex items-center gap-1">
                Ir a {r.where.split(' · ')[0]} <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
