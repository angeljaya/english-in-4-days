import { localDateKey } from './analytics';
import { getCustomWords } from './customWords';
import { days } from '../data/studyData';

const SRS_KEY = 'e4d_srs_cards_v1';

export function loadSRS() {
  try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}'); } catch { return {}; }
}

export function saveSRS(data) {
  try { localStorage.setItem(SRS_KEY, JSON.stringify(data)); } catch {}
}

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return localDateKey(dt);
}

// Construye la cola diaria (máx. 15 tarjetas): vencidas + débiles + palabras de clase + frases base
export function getDailyQueue(weakMap = {}, limit = 15) {
  const today = localDateKey();
  const srs = loadSRS();
  const pool = new Map();

  // 1. Prioridad máxima: Puntos débiles (incluye errores de examen)
  Object.values(weakMap || {}).forEach(w => {
    if (w?.en && w?.es) pool.set(w.en, { en: w.en, es: w.es, source: 'Débil' });
  });

  // 2. Palabras guardadas en clase
  getCustomWords().forEach(w => {
    if (w?.en && w?.es && !pool.has(w.en)) pool.set(w.en, { en: w.en, es: w.es, source: 'Clase' });
  });

  // 3. Completar con frases esenciales del temario si faltan para llegar al límite
  for (const day of days) {
    if (pool.size >= limit * 2) break;
    for (const blk of day.blocks || []) {
      for (const sec of blk.sections || []) {
        for (const it of sec.items || []) {
          if (it?.en && it?.es && it.en.length > 2 && !pool.has(it.en)) {
            pool.set(it.en, { en: it.en, es: it.es, source: day.tab });
          }
          if (pool.size >= limit * 2) break;
        }
      }
    }
  }

  const due = [];
  pool.forEach((item, key) => {
    const rec = srs[key];
    if (!rec || !rec.nextDue || rec.nextDue <= today) {
      due.push({ ...item, interval: rec?.interval || 0, reps: rec?.reps || 0 });
    }
  });

  return due.slice(0, limit);
}

// Calificar tarjeta: 'again' (mañana), 'good' (1->3->7->14d), 'easy' (3->7->15->30d)
export function reviewSRSCard(en, quality) {
  const today = localDateKey();
  const srs = loadSRS();
  const prev = srs[en] || { interval: 0, reps: 0 };

  let nextInterval = 1;
  let reps = prev.reps;

  if (quality === 'again') {
    nextInterval = 1;
    reps = 0;
  } else if (quality === 'good') {
    nextInterval = reps === 0 ? 1 : reps === 1 ? 3 : Math.min(30, Math.round(prev.interval * 2.2));
    reps += 1;
  } else {
    nextInterval = reps === 0 ? 3 : Math.min(45, Math.round(Math.max(3, prev.interval) * 2.5));
    reps += 1;
  }

  srs[en] = { interval: nextInterval, reps, nextDue: addDays(today, nextInterval), lastReviewed: today };
  saveSRS(srs);
  return srs[en];
}
