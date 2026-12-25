import { useState, useEffect } from 'react';
import { Volume2, Lock } from 'lucide-react';
import { getMission, unlockedExpressions, GOALS } from '../utils/habit';
import { nativeExpressions } from '../data/nativeExpressions';
import { getAchievements } from '../utils/achievements';
import { readJSON, writeJSON } from '../utils/storage';
import { useSpeech } from '../hooks/useSpeech';

const soft = { backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' };
const card = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const LABELS = { review: ['Repasos', 'review'], drill: ['Ejercicios', 'practice', 'drill'], speak: ['De voz', 'practice', 'talk'] };

export function MissionCard({ onGo }) {
  const { speak } = useSpeech();
  const mission = getMission();
  const unlocked = unlockedExpressions();
  const fresh = mission.done && readJSON('e4d_reward_seen_v1', '') !== mission.date;
  const [open, setOpen] = useState(fresh); // al completar, la vitrina se abre sola
  useEffect(() => { if (fresh) writeJSON('e4d_reward_seen_v1', mission.date); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const reward = nativeExpressions.find((e) => e.id === mission.reward);

  return (
    <section aria-label="Misión del día" style={card} className="space-y-3 rounded-2xl border p-4">
      <h2 className="text-base font-bold">🎯 Misión del día</h2>
      {Object.entries(GOALS).map(([k, goal]) => {
        const n = Math.min(goal, mission[k] || 0);
        const [label, tab, sub] = LABELS[k];
        return (
          <button key={k} type="button" onClick={() => onGo(tab, sub)} className="flex w-full items-center gap-2 text-left text-xs" aria-label={`${label}: ${n} de ${goal}. Ir a practicar`}>
            <span className="w-20 font-semibold">{label}</span>
            <span style={soft} className="h-2.5 flex-1 overflow-hidden rounded-full"><span className="block h-full transition-all duration-500" style={{ width: `${(n / goal) * 100}%`, backgroundColor: 'var(--accent-color)' }} /></span>
            <span className="w-12 text-right">{n}/{goal}{n >= goal ? ' ✓' : ''}</span>
          </button>
        );
      })}
      {mission.done && (
        <div role="status" style={soft} className="rounded-xl border p-3 text-center animate-pop">
          <p className="text-2xl" aria-hidden="true">🎉</p>
          <p className="text-sm font-bold">¡Misión cumplida!</p>
          {reward && <p className="text-xs">Expresión nueva: <b>{reward.en}</b></p>}
        </div>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} style={soft} className="w-full rounded-xl border py-2.5 text-sm font-semibold">
        🔐 Expresiones secretas ({unlocked.length}/{nativeExpressions.length})
      </button>
      {open && (
        <ul className="max-h-80 space-y-2 overflow-y-auto">
          {unlocked.map((e) => (
            <li key={e.id} style={soft} className="rounded-xl border p-3">
              <div className="flex items-start justify-between gap-2">
                <div><p className="text-sm font-bold">{e.en}</p><p className="text-xs">{e.es}</p></div>
                <button type="button" onClick={() => speak(`${e.en} ${e.example}`)} aria-label={`Escuchar ${e.en}`} className="p-2"><Volume2 className="h-4 w-4" /></button>
              </div>
              <p className="mt-1 text-xs italic">{e.example}</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{e.exampleEs}</p>
            </li>
          ))}
          {unlocked.length < nativeExpressions.length && (
            <li className="flex items-center justify-center gap-2 p-2 text-xs" style={{ color: 'var(--text-muted)' }}><Lock className="h-3.5 w-3.5" /> {nativeExpressions.length - unlocked.length} por descubrir: una por cada misión cumplida.</li>
          )}
        </ul>
      )}
    </section>
  );
}

export function Achievements({ total }) {
  const list = getAchievements({ unlocked: readJSON('e4d_unlocked_exams_v1', []), roleplay: readJSON('e4d_roleplay_v1', {}), total });
  return (
    <section aria-label="Logros" style={card} className="rounded-2xl border p-4">
      <h2 className="text-base font-bold">🏅 Logros de vida real</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {list.map((a) => (
          <li key={a.name} style={{ ...soft, borderColor: a.earned ? 'var(--accent-color)' : 'var(--border-subtle)' }} className="rounded-xl border p-2.5">
            <p aria-hidden="true" className={`text-xl ${a.earned ? '' : 'opacity-40 grayscale'}`}>{a.icon}</p>
            <p className="text-xs font-bold">{a.name}</p>
            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{a.earned ? '¡Conseguido!' : a.how}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
