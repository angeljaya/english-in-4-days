// Protege el progreso: si un dato guardado está dañado, se aparta una copia antes de que la app escriba encima
const SHAPES = {
  'english-4d-progress-v2': 'object', 'english-4d-weak-v1': 'object', 'english-4d-days-v1': 'array',
  'english-4d-reminder-v1': 'object', 'english-4d-ui-prefs-v1': 'object', 'english-4d-reading-v1': 'object',
  e4d_unlocked_exams_v1: 'array', e4d_srs_cards_v1: 'object', e4d_custom_words_v1: 'array',
  e4d_study_minutes_v1: 'object', e4d_exam_history_v1: 'object', e4d_speech_prefs_v1: 'object', 'oral-answers': 'object',
  e4d_errors_v1: 'array', e4d_mission_v1: 'object', e4d_rewards_v1: 'array', e4d_week_v1: 'object',
  e4d_exam_draft_v1: 'object', e4d_reinforce_v1: 'array', e4d_roleplay_v1: 'object', e4d_placement_v1: 'object',
};

export const isOurs = (k) => /^(e4d|english-4d)|^oral-(answers|script)$/.test(k || '');

export function isValid(key, raw) {
  const shape = SHAPES[key];
  if (!shape) return true;
  try {
    const v = JSON.parse(raw);
    return shape === 'array' ? Array.isArray(v) : !!v && typeof v === 'object' && !Array.isArray(v);
  } catch {
    return false;
  }
}

export function guardStorage() {
  try {
    Object.keys(SHAPES).forEach((key) => {
      const raw = localStorage.getItem(key);
      if (raw !== null && !isValid(key, raw)) {
        localStorage.setItem(`${key}__danado`, raw);
        localStorage.removeItem(key);
      }
    });
  } catch {}
}

// ---- Acceso único a datos guardados ----
export function readJSON(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch { return fallback; }
}
export function writeJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

// ---- Recordatorio de respaldo ----
const LAST_BACKUP = 'e4d_last_backup_v1';
export const markBackup = () => writeJSON(LAST_BACKUP, Date.now());
export function backupDue() {
  const studied = readJSON('english-4d-days-v1', []).length;
  const last = readJSON(LAST_BACKUP, 0);
  return studied >= 3 && Date.now() - last > 7 * 86400000;
}

// ---- Nueva semana: solo desmarca las lecciones. Racha, días, palabras, débiles y memoria se quedan ----
export function startNewWeek() {
  const week = readJSON('e4d_week_v1', { n: 1 });
  writeJSON('e4d_week_v1', { n: (week.n || 1) + 1, startedAt: Date.now() });
  localStorage.removeItem('english-4d-progress-v2');
}
