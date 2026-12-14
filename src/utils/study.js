// Fechas de estudio y racha
const KEY = 'english-4d-days-v1';

export const dateKey = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function loadStudyDays() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveStudyDays(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export function computeStreak(list, now = new Date()) {
  const set = new Set(list);
  const d = new Date(now);
  // si hoy aún no estudió, la racha sigue viva contando desde ayer
  if (!set.has(dateKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(dateKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// Archivo .ics para que el calendario del celular avise todos los días
export function buildIcs(timeHHMM = '19:00', days = 14) {
  const [h, m] = timeHHMM.split(':').map((x) => parseInt(x, 10) || 0);
  const now = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const start = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}T${p(h)}${p(m)}00`;
  const endMin = h * 60 + m + 20;
  const end = `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}T${p(Math.floor(endMin / 60) % 24)}${p(endMin % 60)}00`;
  const url = typeof window !== 'undefined' ? window.location.href.split('#')[0] : '';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//English in 4 Days//ES',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:english4d-${Date.now()}@local`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `RRULE:FREQ=DAILY;COUNT=${days}`,
    'SUMMARY:Estudiar inglés (English in 4 Days)',
    `DESCRIPTION:Practica 20 minutos hablando en voz alta. ${url}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Hora de estudiar inglés',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
