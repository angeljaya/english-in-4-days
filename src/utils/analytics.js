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
    bestScore: Math.max(prev.bestScore, score),
    lastDay: dayId
  };
  try { localStorage.setItem(EXAMS_KEY, JSON.stringify(log)); } catch {}
  window.dispatchEvent(new Event('e4d-analytics-updated'));
}
