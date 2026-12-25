const STUDY_KEY = 'e4d_study_minutes_v1';
const EXAMS_KEY = 'e4d_exam_history_v1';

export const localDateKey = (d = new Date()) => {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

export const todayKey = () => localDateKey();

export function getStudyLog() {
  try { return JSON.parse(localStorage.getItem(STUDY_KEY) || '{}'); } catch { return {}; }
}

export function addStudySeconds(sec) {
  if (!sec || sec <= 0) return;
  const log = getStudyLog();
  const k = todayKey();
  log[k] = Number(((log[k] || 0) + sec / 60).toFixed(2));
  try { localStorage.setItem(STUDY_KEY, JSON.stringify(log)); } catch {}
  window.dispatchEvent(new Event('e4d-analytics-updated'));
}

export function getExamLog() {
  try { return JSON.parse(localStorage.getItem(EXAMS_KEY) || '{}'); } catch { return {}; }
}

export function recordExamAttempt({ dayId, score, passed }) {
  const log = getExamLog();
  const k = todayKey();
  const prev = log[k] || { attempts: 0, passed: 0, bestScore: 0 };
  log[k] = {
    attempts: prev.attempts + 1,
    passed: prev.passed + (passed ? 1 : 0),
    bestScore: Math.max(prev.bestScore || 0, score),
    lastDay: dayId
  };
  try { localStorage.setItem(EXAMS_KEY, JSON.stringify(log)); } catch {}
  window.dispatchEvent(new Event('e4d-analytics-updated'));
}

// ---- Mapa de errores (M6) ----
const ERRORS_KEY = 'e4d_errors_v1';
export const ERROR_CATS = {
  grammar: { label: 'Gramática', mode: 'order' },
  vocabulary: { label: 'Vocabulario', mode: 'complete' },
  listening: { label: 'Escucha', mode: 'dictation' },
  pronunciation: { label: 'Pronunciación', mode: 'translate' },
};

export function getErrorLog() {
  try {
    const v = JSON.parse(localStorage.getItem(ERRORS_KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

export function logError(cat, en, es = '') {
  if (!ERROR_CATS[cat] || !en) return;
  const log = [{ t: Date.now(), cat, en, es }, ...getErrorLog()].slice(0, 300);
  try { localStorage.setItem(ERRORS_KEY, JSON.stringify(log)); } catch {}
  window.dispatchEvent(new Event('e4d-analytics-updated'));
}

export function errorSummary(days = 30) {
  const since = Date.now() - days * 86400000;
  const recent = getErrorLog().filter((e) => e.t >= since);
  return Object.entries(ERROR_CATS).map(([id, c]) => ({ id, label: c.label, count: recent.filter((e) => e.cat === id).length }));
}

export function errorPhrases(cat) {
  const seen = new Set();
  return getErrorLog().filter((e) => e.cat === cat && !seen.has(e.en) && seen.add(e.en));
}
