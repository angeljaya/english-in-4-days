// Frases y piezas para los ejercicios variados (M5)
import { days } from '../data/studyData';
import { hint, isLabel } from './text';
import { compareSpeech } from './diff';

export const MODES = { order: 'Ordenar', dictation: 'Dictado', complete: 'Completar', translate: 'Traducir hablando' };

export const wordsOf = (s) => s.split(/\s+/).filter(Boolean);
export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function coursePhrases() {
  const out = new Map();
  days.forEach((d) => d.blocks.forEach((b) => b.sections.forEach((s) => {
    if (s.noSrs || s.type === 'rule' || s.type === 'speech') return;
    (s.items || []).forEach((it) => {
      const n = wordsOf(it.en).length;
      if (n >= 3 && n <= 12 && !/[·/()\[\]→=+]/.test(it.en)) out.set(it.en, { en: it.en, es: it.es });
    });
  })));
  return [...out.values()];
}

export const toPhrase = (x) => ({ en: x.en, es: isLabel(x.es) ? '' : hint(x.es) });

// Cambia el modo cuando la frase o la situación no permiten el elegido
export function effectiveMode(mode, phrase, noMic, micOk) {
  let m = mode;
  if (m === 'translate' && (noMic || !micOk || !phrase.es)) m = 'order';
  if ((m === 'order' || m === 'complete') && wordsOf(phrase.en).length < 3) m = 'dictation';
  return m;
}

export function makeBlank(en, others) {
  const words = wordsOf(en);
  const clean = (w) => w.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '');
  let idx = 0;
  words.forEach((w, i) => { if (clean(w).length > clean(words[idx]).length) idx = i; });
  const answer = clean(words[idx]);
  const extra = shuffle(others.flatMap((p) => wordsOf(p.en)).map(clean))
    .filter((w) => w.length > 2 && w.toLowerCase() !== answer.toLowerCase());
  const options = shuffle([answer, ...[...new Set(extra)].slice(0, 3)]);
  return { answer, options, text: words.map((w, i) => (i === idx ? w.replace(answer, '_____') : w)).join(' ') };
}

export const isExact = (target, typed) =>
  compareSpeech(target, typed).score === 100 && compareSpeech(typed, target).score === 100;

// Frases de un día, en orden, para Shadowing y Modo Podcast
export function phrasesOfDay(dayId) {
  const day = days.find((d) => d.id === dayId) || days[0];
  const out = new Map();
  day.blocks.forEach((b) => b.sections.forEach((s) => {
    if (s.type === 'rule') return;
    if (s.type === 'speech') {
      (s.text.match(/[^.!?]+[.!?]+/g) || []).forEach((t) => out.set(t.trim(), { en: t.trim().replace('[your name]', 'Sam'), es: '' }));
      return;
    }
    (s.items || []).forEach((it) => {
      const n = wordsOf(it.en).length;
      if (!s.noSrs && n >= 2 && n <= 14 && !/[·/\[\]→=+]/.test(it.en)) out.set(it.en, toPhrase(it));
    });
  }));
  return [...out.values()];
}
