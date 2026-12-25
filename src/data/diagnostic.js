// Diagnóstico A1–C1: 30 preguntas (~10 minutos). Cada fila: [área, pregunta, correcta, mala, mala, mala]
const BANK = {
  A1: [
    ['grammar', 'She ___ a teacher.', 'is', 'are', 'am', 'be'],
    ['grammar', '___ you like coffee?', 'Do', 'Does', 'Are', 'Is'],
    ['vocabulary', 'Which one is a day of the week?', 'Tuesday', 'April', 'Summer', 'Morning'],
    ['grammar', 'There ___ two chairs in the room.', 'are', 'is', 'be', 'has'],
    ['reading', '"The shop is closed on Sunday." When can you NOT buy there?', 'Sunday', 'Monday', 'Friday', 'Saturday'],
    ['listening', 'My brother is fifteen years old.', '15', '50', '5', '16'],
  ],
  A2: [
    ['grammar', 'Yesterday I ___ to the market.', 'went', 'go', 'gone', 'going'],
    ['grammar', 'This bag is ___ than that one.', 'cheaper', 'more cheap', 'cheapest', 'as cheap'],
    ['vocabulary', 'You buy medicine at a ___.', 'pharmacy', 'library', 'bakery', 'bank'],
    ['grammar', "I'm going to ___ my grandparents tomorrow.", 'visit', 'visiting', 'visited', 'visits'],
    ['reading', '"Please do not feed the animals." This means:', "Don't give them food", "Don't touch them", "Don't take photos", 'Give them food'],
    ['listening', 'The train leaves at a quarter to nine.', '8:45', '9:15', '9:45', '8:15'],
  ],
  B1: [
    ['grammar', 'I have lived here ___ 2019.', 'since', 'for', 'from', 'during'],
    ['grammar', 'If it rains, we ___ at home.', 'will stay', 'stayed', 'would stay', 'had stayed'],
    ['vocabulary', 'To "put off" a meeting means to ___ it.', 'postpone', 'cancel', 'attend', 'organize'],
    ['grammar', 'She asked me where I ___.', 'worked', 'do I work', 'did I work', 'am work'],
    ['reading', '"Although he was tired, he finished the report." He:', 'finished it despite being tired', 'did not finish it', 'finished because he was tired', 'slept first'],
    ['listening', "I used to smoke, but I gave it up last year.", "The speaker doesn't smoke now", 'The speaker smokes more now', 'The speaker never smoked', 'The speaker started last year'],
  ],
  B2: [
    ['grammar', 'If I ___ about the traffic, I would have left earlier.', 'had known', 'knew', 'would know', 'have known'],
    ['grammar', 'The bridge ___ since last May.', 'has been under repair', 'is under repair', 'was repairing', 'repairs'],
    ['vocabulary', 'The results were "far from satisfactory". They were:', 'quite bad', 'very good', 'almost perfect', 'unknown'],
    ['grammar', "You ___ have told me. Now it's too late.", 'should', 'must', 'would', 'can'],
    ['reading', '"Sales rose, albeit slowly." This means sales:', 'increased, but not quickly', 'fell slowly', 'increased very fast', 'did not change'],
    ['listening', "I'd rather you didn't open the window, if you don't mind.", 'The speaker wants it closed', 'The speaker wants it open', 'The speaker will open it', "The speaker doesn't care"],
  ],
  C1: [
    ['grammar', 'Not only ___ late, but he also forgot the documents.', 'did he arrive', 'he arrived', 'he did arrive', 'arrived he'],
    ['grammar', 'It is essential that she ___ informed.', 'be', 'is being', 'will be', 'was'],
    ['vocabulary', 'A "tentative" agreement is:', 'not yet final', 'very strict', 'already signed', 'impossible'],
    ['vocabulary', 'To "play down" a problem is to:', 'make it seem less important', 'solve it completely', 'exaggerate it', 'joke about it'],
    ['reading', '"Had it not been for her, the project would have collapsed." So:', 'she saved the project', 'she ruined the project', 'the project failed', 'she was not involved'],
    ['listening', "He's by no means the worst candidate, but I wouldn't hire him.", 'He is not terrible, but not chosen', 'He is the worst', 'He will be hired', 'He is the best'],
  ],
};

export const LEVELS = Object.keys(BANK);
export const diagnosticQuestions = LEVELS.flatMap((level) =>
  BANK[level].map(([area, text, answer, ...wrong], i) => ({
    id: `${level}-${i + 1}`, level, area,
    // En "listening" el texto se reproduce con voz y no se muestra
    prompt: area === 'listening' ? 'Escucha y elige la respuesta correcta.' : text,
    audio: area === 'listening' ? text : '',
    answer, options: [answer, ...wrong],
  }))
);

// Nivel = el más alto superado (4 de 6) sin saltarse los anteriores
export function scoreDiagnostic(answers) {
  const byLevel = LEVELS.map((level) => {
    const qs = diagnosticQuestions.filter((q) => q.level === level);
    return { level, ok: qs.filter((q) => answers[q.id] === q.answer).length, total: qs.length };
  });
  let level = 'Inicial';
  for (const l of byLevel) {
    if (l.ok < 4) break;
    level = l.level;
  }
  return { level, byLevel };
}
