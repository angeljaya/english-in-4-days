import { days } from '../data/studyData';
import { getModelAnswer } from '../data/modelAnswers';

export const norm = (s = '') =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘]/g, "'");

// Índice de todo el contenido: cada entrada = una frase/palabra buscable
export function buildIndex() {
  const out = [];
  const push = (e) => out.push({ ...e, hay: norm(`${e.en} ${e.es || ''} ${e.where}`) });
  days.forEach((d) =>
    d.blocks.forEach((b) =>
      b.sections.forEach((s) => {
        const where = `${d.tab} · ${s.title}`;
        if (s.type === 'modals') {
          s.cards.forEach((c) => {
            const w = `${d.tab} · Tarjeta ${c.n} ${c.name}`;
            push({ en: c.name, es: c.use, where: w, dayId: d.id, kind: 'card' });
            push({ en: c.formula, es: `Fórmula de ${c.name}`, where: w, dayId: d.id, kind: 'card' });
            ['affirmative', 'negative', 'question'].forEach((k) =>
              c.examples[k].forEach((t) => push({ en: t, es: `Tarjeta ${c.name}`, where: w, dayId: d.id, kind: 'example' }))
            );
            push({ en: c.reading, es: `Lectura · ${c.name}`, where: w, dayId: d.id, kind: 'reading' });
            c.challenges.forEach((t, i) => {
              push({ en: t, es: `Pregunta · ${c.name}`, where: w, dayId: d.id, kind: 'challenge' });
              const m = getModelAnswer(c.n, i);
              if (m) push({ en: m, es: `Respuesta modelo · ${c.name}`, where: w, dayId: d.id, kind: 'model' });
            });
          });
        } else if (s.type === 'speech') {
          push({ en: s.text, es: s.title, where, dayId: d.id, kind: 'speech' });
        } else {
          (s.items || []).forEach((it) => push({ en: it.en, es: it.es, where, dayId: d.id, kind: 'item' }));
        }
      })
    )
  );
  return out;
}

export function searchIndex(index, query, limit = 60) {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index.filter((e) => terms.every((t) => e.hay.includes(t))).slice(0, limit);
}
