import { useState } from 'react';
import ClozePractice from './ClozePractice';
import QuizMode from './QuizMode';
import PronunciationLab from './PronunciationLab';

const TABS = [
  ['cloze', 'Completar'],
  ['quiz', 'Quiz'],
  ['pron', 'Pronunciar'],
];

export default function Practice({ initialSub = 'cloze', speak, stopSpeech, accent, weak, onToggleWeak, markStudied }) {
  const [sub, setSub] = useState(initialSub);
  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => { stopSpeech?.(); setSub(id); }}
            className={`flex-1 h-10 rounded-lg text-xs font-bold transition ${
              sub === id ? 'bg-accent text-slate-900' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {sub === 'cloze' && <ClozePractice speak={speak} markStudied={markStudied} weak={weak} onToggleWeak={onToggleWeak} />}
      {sub === 'quiz' && <QuizMode speak={speak} markStudied={markStudied} />}
      {sub === 'pron' && (
        <PronunciationLab speak={speak} accent={accent} weak={weak} markStudied={markStudied} stopSpeech={stopSpeech} />
      )}
    </div>
  );
}
