import { useState } from 'react';
import Search from './Search';
import ClozePractice from './ClozePractice';
import QuizMode from './QuizMode';
import PronunciationLab from './PronunciationLab';
import Drills from './Drills';
import Shadowing from './Shadowing';
import Roleplay from './Roleplay';
import Placement from './Placement';

const TABS = [
  ['drill', 'Mis frases'],
  ['cloze', 'Fórmulas'],
  ['quiz', 'Quiz'],
  ['pron', 'Pronunciar'],
  ['shadow', 'Shadowing'],
  ['talk', 'Conversar'],
  ['level', 'Mi nivel'],
  ['search', 'Buscar'],
];

export default function Practice({ initialSub = 'cloze', speak, stopSpeech, accent, weak, onToggleWeak, onAddWeak, markStudied, onGo, day }) {
  // 'drill:listening' abre los ejercicios de esa categoría de error
  const [first, category] = initialSub.split(':');
  const [sub, setSub] = useState(first);
  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
      <div className="grid grid-cols-4 gap-1 bg-white/5 p-1 rounded-xl">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={sub === id}
            onClick={() => { stopSpeech?.(); setSub(id); }}
            className={`min-w-0 h-10 rounded-lg text-[11px] font-bold transition ${
              sub === id ? 'bg-accent text-slate-900' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {sub === 'drill' && (
        <>
          <Drills category={category} weak={weak} speak={speak} markStudied={markStudied} onAddWeak={onAddWeak} />
        </>
      )}
      {sub === 'shadow' && <Shadowing initialDay={day} markStudied={markStudied} />}
      {sub === 'talk' && <Roleplay markStudied={markStudied} />}
      {sub === 'level' && <Placement onGo={onGo} markStudied={markStudied} />}
      {sub === 'cloze' && <ClozePractice speak={speak} markStudied={markStudied} weak={weak} onToggleWeak={onToggleWeak} />}
      {sub === 'quiz' && <QuizMode speak={speak} markStudied={markStudied} onAddWeak={onAddWeak} />}
      {sub === 'search' && <Search speak={speak} weak={weak} onToggleWeak={onToggleWeak} onGo={onGo} />}
      {sub === 'pron' && (
        <PronunciationLab speak={speak} accent={accent} weak={weak} markStudied={markStudied} stopSpeech={stopSpeech} />
      )}
    </div>
  );
}
