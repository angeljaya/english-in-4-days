// Racha compasiva: un comodín cubre un día suelto sin estudiar (máximo uno cada 7 días)
import { dateKey } from './study';

export function compassionStreak(list, now = new Date()) {
  const set = new Set(list);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const studiedToday = set.has(dateKey(d));
  const back = () => d.setDate(d.getDate() - 1);
  const prevStudied = () => { const p = new Date(d); p.setDate(p.getDate() - 1); return set.has(dateKey(p)); };
  if (!studiedToday) back(); // hoy todavía está a tiempo
  let streak = 0;
  let age = studiedToday ? 0 : 1;
  const used = [];
  for (;;) {
    if (set.has(dateKey(d))) streak += 1;
    else if (prevStudied() && (!used.length || age - used[used.length - 1] >= 7)) used.push(age);
    else break;
    back();
    age += 1;
  }
  return {
    streak,
    total: set.size,
    savedYesterday: used.includes(1),
    jokerReady: !used.length || used[0] >= 7,
  };
}

export function streakMessage({ streak, total, savedYesterday }, studiedToday) {
  if (studiedToday) return streak > 1 ? `¡Ya cumpliste hoy! Van ${streak} días de racha.` : '¡Ya cumpliste hoy! Cada vez que vuelves cuenta.';
  if (savedYesterday) return 'Ayer descansaste y tu comodín cuidó la racha. Con 1 minuto hoy sigues.';
  if (streak > 0) return 'Tu racha te espera. Empieza con el calentamiento de 60 segundos.';
  if (total > 0) return `Qué bueno verte. Tus ${total} días entrenados siguen aquí: hoy retomas sin empezar de cero.`;
  return 'Tu primer día empieza con solo 60 segundos.';
}
