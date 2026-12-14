import { BookOpen, Mic2, Trophy, Star, Home, Dumbbell, Search } from 'lucide-react';

const TABS = [
  { id: 'home', label: 'Inicio', icon: Home },
  { id: 'day1', label: 'Lun', icon: BookOpen },
  { id: 'day2', label: 'Mar', icon: BookOpen },
  { id: 'day3', label: 'Mié', icon: Trophy },
  { id: 'day4', label: 'Jue', icon: BookOpen },
  { id: 'oral', label: 'Oral', icon: Mic2, special: true },
  { id: 'practice', label: 'Práctica', icon: Dumbbell, special: true },
  { id: 'weak', label: 'Débiles', icon: Star, special: true },
  { id: 'search', label: 'Buscar', icon: Search, special: true },
];

export default function DayTabs({ activeDay, setActiveDay, dayProgress = {}, weakCount = 0 }) {
  return (
    <nav className="bg-ink/90 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-2xl mx-auto px-3 py-2 overflow-x-auto scroll-thin">
        <div className="flex gap-2 min-w-max">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeDay === tab.id;
            const pct = dayProgress[tab.id] || 0;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveDay(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 h-10 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                  isActive
                    ? tab.special
                      ? 'bg-info text-slate-900'
                      : 'bg-accent text-slate-900'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === 'weak' && weakCount > 0 && (
                  <span className="ml-0.5 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-warn text-slate-900 text-[10px] font-extrabold">
                    {weakCount}
                  </span>
                )}
                {pct > 0 && !isActive && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}