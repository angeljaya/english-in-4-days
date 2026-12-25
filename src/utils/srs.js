import { localDateKey } from './analytics';
import { getCustomWords } from './customWords';
import { days } from '../data/studyData';
import { hint, isLabel } from './text';
import { unlockedExpressions } from './habit';
import { readJSON } from './storage';

const SRS_KEY = 'e4d_srs_cards_v1';
const NEW_PER_DAY = 10;

// FSRS-4.5 con los parámetros generales publicados. s = estabilidad (días), d = dificultad (1-10)
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const FACTOR = 19 / 81;
const GRADE = { again: 1, hard: 2, good: 3, easy: 4 };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function loadSRS() {
  try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}'); } catch { return {}; }
}

export function saveSRS(data) {
  try { localStorage.setItem(SRS_KEY, JSON.stringify(data)); } catch {}
}

function addDays(dateStr, n) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return localDateKey(new Date(y, m - 1, d + n));
}

function daysBetween(a, b) {
  const t = (x) => { const [y, m, d] = x.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((t(b) - t(a)) / 86400000);
}

// Convierte las tarjetas guardadas con el sistema anterior sin perder su avance
function memory(rec) {
  if (rec.s) return rec;
  if (!rec.reps && !rec.interval) return null;
  return { ...rec, s: Math.max(0.5, rec.interval || 0.5), d: 5, last: rec.lastReviewed };
}

// Probabilidad de recordar la frase hoy (1 = recién repasada)
export function retrievability(rec, today = localDateKey()) {
  const m = rec && memory(rec);
  if (!m) return 0;
  const t = m.last ? Math.max(0, daysBetween(m.last, today)) : m.s;
  return Math.pow(1 + (FACTOR * t) / m.s, -0.5);
}

function schedule(rec, quality, today) {
  const g = GRADE[quality] || 3;
  const m = memory(rec);
  const d0 = (x) => clamp(W[4] - (x - 3) * W[5], 1, 10);
  if (!m) return { s: W[g - 1], d: d0(g) };
  const r = retrievability(m, today);
  const d = clamp(W[7] * d0(3) + (1 - W[7]) * (m.d - W[6] * (g - 3)), 1, 10);
  const s = g === 1
    ? Math.min(m.s, W[11] * Math.pow(d, -W[12]) * (Math.pow(m.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)))
    : m.s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(m.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  return { s: clamp(s, 0.1, 365), d };
}

const toInterval = (s, quality) => (quality === 'again' ? 1 : clamp(Math.round(s), 1, 180));

export function nextInterval(card, quality) {
  return toInterval(schedule(card, quality, localDateKey()).s, quality);
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildPool(weakMap) {
  const pool = new Map();
  const add = (en, es, source) => {
    if (en && !pool.has(en)) pool.set(en, { en, es: isLabel(es) ? '' : hint(es), source });
  };
  Object.values(weakMap || {}).forEach((w) => add(w?.en, w?.es, 'Débil'));
  getCustomWords().forEach((w) => add(w.en, w.es, 'Clase'));
  unlockedExpressions().forEach((x) => add(x.en, x.es, 'Secreta'));
  readJSON('e4d_reinforce_v1', []).forEach((x) => add(x?.en, x?.es, 'Roleplay'));
  days.forEach((day) =>
    day.blocks.forEach((blk) =>
      blk.sections.forEach((sec) => {
        if (sec.noSrs || sec.type === 'rule') return;
        (sec.items || []).forEach((it) => { if (it.en.length > 2 && it.es) add(it.en, it.es, day.tab); });
      })
    )
  );
  return [...pool.values()];
}

// Cola sin fin: vencidas (las que más se están olvidando primero), tus débiles y palabras, hasta 10 nuevas
// por día mezclando los 7 días y, si ya cumpliste, un repaso extra de lo más flojo.
export function getDailyQueue(weakMap = {}, limit = 15) {
  const today = localDateKey();
  const srs = loadSRS();
  const due = [];
  const fresh = [];
  const later = [];
  buildPool(weakMap).forEach((item) => {
    const rec = srs[item.en];
    if (!rec) return fresh.push(item);
    const full = { ...rec, ...item, r: retrievability(rec, today) };
    (!rec.nextDue || rec.nextDue <= today ? due : later).push(full);
  });
  due.sort((a, b) => a.r - b.r);
  const OWN = ['Débil', 'Clase', 'Secreta', 'Roleplay'];
  const own = fresh.filter((i) => OWN.includes(i.source));
  const introduced = Object.values(srs).filter((x) => x.introduced === today).length;
  const room = Math.max(0, NEW_PER_DAY - introduced);
  const course = shuffle(fresh.filter((i) => !OWN.includes(i.source))).slice(0, room);
  let queue = [...due, ...own, ...course].slice(0, limit);
  if (queue.length < limit) {
    later.sort((a, b) => (a.lastReviewed === today) - (b.lastReviewed === today) || a.r - b.r);
    queue = queue.concat(later.slice(0, limit - queue.length).map((i) => ({ ...i, extra: true })));
  }
  return queue.map((i) => ({ interval: 0, reps: 0, ...i }));
}

// factor < 1: el acierto fue por reconocimiento (ordenar, elegir), así que la frase se aleja menos
export function reviewSRSCard(en, quality, factor = 1) {
  const today = localDateKey();
  const srs = loadSRS();
  const prev = srs[en] || { interval: 0, reps: 0, introduced: today };
  let { s, d } = schedule(prev, quality, today);
  const partial = factor < 1 && quality !== 'again';
  if (partial) {
    const base = memory(prev)?.s || 0;
    s = Math.max(0.1, base + (s - base) * factor);
  }
  const interval = toInterval(s, quality);
  // Lo fallado queda pendiente hoy mismo. Un acierto por reconocimiento nunca adelanta una fecha ya ganada.
  let nextDue = quality === 'again' ? today : addDays(today, interval);
  if (partial && prev.nextDue > nextDue) nextDue = prev.nextDue;
  srs[en] = {
    ...prev, s: Number(s.toFixed(3)), d: Number(d.toFixed(3)), interval,
    reps: quality === 'again' ? 0 : (prev.reps || 0) + 1,
    lapses: (prev.lapses || 0) + (quality === 'again' ? 1 : 0),
    nextDue, lastReviewed: today, last: today,
  };
  saveSRS(srs);
  return srs[en];
}
