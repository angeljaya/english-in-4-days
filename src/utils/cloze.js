import { getAllCards } from '../data/challenges';

// Por tarjeta: expresión a tapar + errores típicos (formas incorrectas) para las opciones.
// Los errores son agramaticales a propósito, para evaluar la ESTRUCTURA (no la elección del modal).
const CONFIG = {
  1: { re: /\b(don't|doesn't|does|do)\b/i, neg: ["isn't", "aren't", 'no'], q: ['Is', 'Are', 'Be'], opp: { "don't": "doesn't", "doesn't": "don't", do: 'does', does: 'do' } },
  2: { re: /\b(didn't|did)\b/i, neg: ["don't", "doesn't", "wasn't", 'not did'], q: ['Do', 'Does', 'Was', 'Were'] },
  3: { re: /\b(can't|can)\b/i, aff: ['cans', 'is', 'to', 'can to'], neg: ['can not to', "don't can", "isn't", "cann't"], q: ['Is', 'Does', 'Do', 'Can to'] },
  4: { re: /\b(couldn't|could)\b/i, aff: ['coulds', 'can', 'did can', 'to'], neg: ["can't", "didn't can", "wasn't", "couldn't to"], q: ['Can', 'Did can', 'Was', 'Do'] },
  5: { re: /\b(won't|will)\b/i, aff: ['wills', 'is', 'are', 'to'], neg: ["willn't", "don't will", 'not will', "isn't"], q: ['Wills', 'Do will', 'Is', 'Are'] },
  6: { re: /\bgoing to\b/i, aff: ['go to', 'going', 'goes to', 'gonna to'], neg: ['go to', 'going', 'goes to', 'gonna to'], q: ['go to', 'going', 'goes to', 'gonna to'] },
  7: { re: /\bmay( not)?\b/i, aff: ['mays', 'is', 'to', 'are'], neg: ['may no', "don't may", 'mays not', "isn't"], q: ['Mays', 'Is', 'Are', 'May to'] },
  8: { re: /\bmight( not)?\b/i, aff: ['mights', 'is', 'to', 'are'], neg: ['might no', "don't might", 'mights not', "isn't"], q: ['Mights', 'Is', 'Are', 'Might to'] },
  9: { re: /\b(mustn't|must)\b/i, aff: ['musts', 'is', 'to', 'has'], neg: ["mustn't to", "don't must", "musn't", "isn't"], q: ['Musts', 'Does', 'Do', 'Is'] },
  10: { re: /\bhad better( not)?\b|\bhad\b/i, aff: ['has better', 'have better', 'had better to', 'had to better'], neg: ['had better no', 'has better not', 'had not better to', "had better don't"], q: ['Has', 'Have', 'Did', 'Is'] },
  11: { re: /\b(shouldn't|should)\b/i, aff: ['shoulds', 'is', 'to', 'must to'], neg: ["shouldn't to", "don't should", "shoudn't", "isn't"], q: ['Shoulds', 'Does', 'Do', 'Is'] },
  12: { re: /\b(wouldn't|would)\b/i, aff: ['woulds', 'is', 'to', 'are'], neg: ["wouldn't to", "don't would", 'wouldnt', "isn't"], q: ['Woulds', 'Is', 'Are', 'Would to'] },
  13: { re: /\bwould rather( not)?\b|\brather\b/i, aff: ['would rather than', 'will rather', 'would prefer than', 'rather would'], neg: ["wouldn't rather", 'would rather no', 'not would rather', 'would no rather'], q: ['better', 'prefer', 'than', 'like'] },
  14: { re: /\bused to\b|\buse to\b/i, aff: ['use to', 'uses to', 'using to', 'is used to'], neg: ['used to', 'uses to', 'using to', 'usually'], q: ['used to', 'uses to', 'using to', 'usually'] },
  15: { re: /\blet's not\b|\blet's\b|\bshall we\b/i, aff: ['let', 'lets', "let's to", 'let us to'], neg: ["let's no", "let's don't", 'lets not', 'let not'], q: ['Shall us', 'Shall you', 'Let we', 'Shall to'] },
};

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Construye los ejercicios a partir de los ejemplos (+, −, ?) de las 15 tarjetas
export function buildClozeExercises() {
  const out = [];
  getAllCards().forEach((card) => {
    const cfg = CONFIG[card.n];
    if (!cfg) return;
    [['affirmative', 'aff'], ['negative', 'neg'], ['question', 'q']].forEach(([key, kind]) => {
      card.examples[key].forEach((sentence, i) => {
        const m = sentence.match(cfg.re);
        if (!m || !cfg[kind] && kind !== 'aff' && !cfg.opp) return;
        if (kind === 'aff' && !cfg.aff) return; // p.ej. DO/DOES y DID no tienen aux. en afirmativo
        const answer = m[0];
        const before = sentence.slice(0, m.index);
        const after = sentence.slice(m.index + answer.length);
        out.push({
          id: `cl-${card.n}-${kind}-${i}`,
          n: card.n,
          cardName: card.name,
          formula: card.formula,
          kind,
          sentence,
          before,
          after,
          answer,
          wrong: cfg[kind] || [],
          opp: cfg.opp?.[answer.toLowerCase()],
        });
      });
    });
  });
  return out;
}

// Genera las 4 opciones (1 correcta + 3 errores típicos), mezcladas
export function makeOptions(ex) {
  const upper = /^[A-Z]/.test(ex.answer);
  const fit = (s) => (upper ? cap(s) : s);
  const pool = ex.wrong.map(fit).filter((w) => w.toLowerCase() !== ex.answer.toLowerCase());
  const picks = shuffle(pool).slice(0, 3);
  if (ex.opp && !picks.some((p) => p.toLowerCase() === ex.opp.toLowerCase())) {
    picks[0] = fit(ex.opp);
  }
  return shuffle([ex.answer, ...picks]);
}
