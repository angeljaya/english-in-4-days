import { days } from './studyData';
import { getModelAnswer } from './modelAnswers';

// Lista plana de todos los challenges con su respuesta modelo
export function getAllChallenges() {
  const list = [];
  const day3 = days.find((d) => d.id === 'day3');
  day3?.blocks.forEach((b) =>
    b.sections.forEach((s) => {
      if (s.type !== 'modals') return;
      s.cards.forEach((card) =>
        card.challenges.forEach((text, idx) =>
          list.push({
            id: `c${card.n}-${idx}`,
            n: card.n,
            idx,
            card: card.name,
            formula: card.formula,
            example: card.examples.affirmative[0],
            text,
            model: getModelAnswer(card.n, idx),
          })
        )
      );
    })
  );
  return list;
}

export function getAllCards() {
  const out = [];
  days
    .find((d) => d.id === 'day3')
    ?.blocks.forEach((b) => b.sections.forEach((s) => s.type === 'modals' && out.push(...s.cards)));
  return out;
}
