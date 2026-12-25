// Selector de los 7 días: siempre caben en el ancho del celular, sin deslizar
import { days } from '../data/studyData';

export default function DayTabs({ activeDay, onSelect, dayProgress = {} }) {
  return (
    <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="Días del curso">
      {days.map((d, i) => {
        const active = d.id === activeDay;
        const pct = dayProgress[d.id] || 0;
        return (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={`Día ${i + 1}, ${d.tab}, ${pct}% completado`}
            onClick={() => onSelect(d.id)}
            className="flex min-w-0 flex-col items-center rounded-xl border py-2"
            style={active ? { backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)', color: '#fff' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)', color: 'var(--text-main)' }}
          >
            <span className="text-xs font-extrabold">{d.tab.slice(0, 3)}</span>
            <span className="text-[10px] opacity-75">{pct}%</span>
          </button>
        );
      })}
    </div>
  );
}
