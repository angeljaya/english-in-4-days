import { Home, BookOpen, Dumbbell, Timer, Brain } from 'lucide-react';

const ITEMS = [
  ['home', 'Inicio', Home],
  ['course', 'Curso', BookOpen],
  ['practice', 'Práctica', Dumbbell],
  ['exam', 'Examen', Timer],
  ['review', 'Repaso', Brain],
];

export default function BottomNav({ active, onGo, weakCount = 0 }) {
  return (
    <nav aria-label="Menú principal" className="fixed inset-x-0 bottom-0 z-40 border-t" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex max-w-2xl">
        {ITEMS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => onGo(id)}
            aria-current={active === id ? 'page' : undefined}
            className="relative flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-bold"
            style={{ color: active === id ? 'var(--accent-color)' : 'var(--text-muted)' }}
          >
            <Icon className="h-5 w-5" />
            {label}
            {id === 'review' && weakCount > 0 && (
              <span className="absolute right-[18%] top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-warn px-1 text-[10px] font-extrabold text-slate-900">{weakCount}</span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
