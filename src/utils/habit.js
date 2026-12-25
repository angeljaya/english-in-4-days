// Misión del Día y recompensa variable
import { dateKey } from './study';
import { readJSON, writeJSON } from './storage';
import { nativeExpressions } from '../data/nativeExpressions';

const MISSION = 'e4d_mission_v1';
const REWARDS = 'e4d_rewards_v1';
export const GOALS = { review: 10, drill: 5, speak: 3 };

export function getMission() {
  const saved = readJSON(MISSION, {});
  const today = saved.date === dateKey() ? saved : { date: dateKey(), review: 0, drill: 0, speak: 0, reward: null };
  const done = Object.entries(GOALS).every(([k, goal]) => (today[k] || 0) >= goal);
  return { ...today, done };
}

export const unlockedExpressions = () => {
  const ids = readJSON(REWARDS, []);
  return nativeExpressions.filter((e) => ids.includes(e.id));
};

// Una expresión al azar por día, solo al completar la misión
function unlockReward() {
  const ids = readJSON(REWARDS, []);
  const locked = nativeExpressions.filter((e) => !ids.includes(e.id));
  if (!locked.length) return null;
  const pick = locked[Math.floor(Math.random() * locked.length)];
  writeJSON(REWARDS, [...ids, pick.id]);
  return pick.id;
}

// kind: 'review' | 'drill' | 'speak'. Sin micrófono, los ejercicios escritos cubren la parte hablada.
export function trackMission(kind) {
  if (!(kind in GOALS)) return;
  const m = getMission();
  m[kind] = (m[kind] || 0) + 1;
  const complete = Object.entries(GOALS).every(([k, goal]) => (m[k] || 0) >= goal);
  if (complete && !m.reward) m.reward = unlockReward();
  const { done, ...save } = m;
  writeJSON(MISSION, save);
  window.dispatchEvent(new Event('e4d-mission-updated'));
}
