import { useState } from 'react';
import { splitSentences } from '../hooks/useSpeech';
import { getModelAnswer } from '../data/modelAnswers';
import {
  Volume2,
  Check,
  ChevronDown,
  ChevronUp,
  Sparkles,
  MessageCircleQuestion,
  BookMarked,
  PlayCircle,
  Mic,
  Star,
} from 'lucide-react';

// ============================================================
//  Botón de estrella: "Me cuesta" (Puntos Débiles)
// ============================================================
function WeakStar({ active, onClick, label }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`flex-shrink-0 w-8 h-8 grid place-items-center rounded-lg transition ${
        active ? 'bg-warn/20 text-warn' : 'bg-white/5 text-slate-500 hover:bg-white/10'
      }`}
      aria-label={active ? `Quitar de Puntos Débiles: ${label}` : `Marcar como me cuesta: ${label}`}
      aria-pressed={active}
    >
      <Star className="w-4 h-4" fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}

// Una frase con audio + estrella (ejemplos y challenges)
function PhraseLine({ text, context, tone, onSpeak, weak, onToggleWeak }) {
  const tones = {
    accent: { bg: 'bg-accent/5 hover:bg-accent/10', icon: 'text-accent' },
    danger: { bg: 'bg-danger/5 hover:bg-danger/10', icon: 'text-danger' },
    info: { bg: 'bg-info/5 hover:bg-info/10', icon: 'text-info' },
  };
  const { bg, icon } = tones[tone] || tones.info;
  return (
    <div className={`flex items-start gap-2 p-2 rounded-lg transition ${bg}`}>
      <button onClick={() => onSpeak(text)} className="flex-1 text-left flex items-start gap-2 min-w-0">
        <Volume2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${icon}`} />
        <span className="text-sm text-slate-200">{text}</span>
      </button>
      <WeakStar
        active={!!weak[text]}
        onClick={() => onToggleWeak({ en: text, es: context })}
        label={text}
      />
    </div>
  );
}

// Pregunta (challenge) con respuesta modelo desplegable
function ChallengeLine({ text, idx, cardN, name, onSpeak, weak, onToggleWeak }) {
  const [open, setOpen] = useState(false);
  const model = getModelAnswer(cardN, idx);
  return (
    <div>
      <PhraseLine text={text} context={`Pregunta · ${name}`} tone="accent" onSpeak={onSpeak} weak={weak} onToggleWeak={onToggleWeak} />
      {model && (
        <div className="ml-6 mt-1 mb-2">
          <button onClick={() => setOpen((o) => !o)} className="text-[11px] font-bold text-accent">
            {open ? 'Ocultar respuesta modelo' : 'Ver respuesta modelo'}
          </button>
          {open && (
            <button
              onClick={() => onSpeak(model)}
              className="mt-1 w-full text-left flex items-start gap-2 p-2 rounded-lg bg-white/5 text-sm text-slate-200 animate-fade"
            >
              <Volume2 className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
              <span>{model}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
//  Subcomponente: fila de vocabulario
// ============================================================
function VocabRow({ item, onSpeak, isDone, onToggleDone, isWeak, onToggleWeak }) {
  return (
    <div
      className={`flex items-center gap-2 p-3 rounded-xl border transition ${
        isDone
          ? 'bg-accent/10 border-accent/30'
          : 'bg-white/5 border-white/5 hover:bg-white/10'
      }`}
    >
      <button
        onClick={() => onSpeak(item.en)}
        className="flex-shrink-0 w-10 h-10 grid place-items-center rounded-lg bg-info/15 text-info hover:bg-info/25 active:scale-95 transition"
        aria-label={`Escuchar ${item.en}`}
      >
        <Volume2 className="w-5 h-5" />
      </button>

      <button
        onClick={() => onToggleDone(`${item.en}|${item.es}`)}
        className="flex-1 text-left min-w-0"
      >
        <p className="text-sm font-semibold text-slate-100 whitespace-normal break-words">{item.en}</p>
                        <p className="text-xs italic font-bold text-accent/90 mt-0.5">{item.phonetic || toPhonetic(item.en)}</p>
        <p className="text-xs text-slate-400 whitespace-normal break-words">{item.es}</p>
      </button>

      <WeakStar active={isWeak} onClick={() => onToggleWeak(item)} label={item.en} />

      <button
        onClick={() => onToggleDone(`${item.en}|${item.es}`)}
        aria-label="Marcar como dominado"
        className={`flex-shrink-0 w-8 h-8 grid place-items-center rounded-lg transition ${
          isDone
            ? 'bg-accent text-slate-900'
            : 'bg-white/5 text-slate-500 hover:bg-white/10'
        }`}
      >
        <Check className="w-4 h-4" />
      </button>
    </div>
  );
}

// ============================================================
//  Subcomponente: tarjeta de modal (Día 3)
// ============================================================
function ModalCard({ card, onSpeak, onSpeakSequence, isOpen, onToggle, done, onToggleDone, weak, onToggleWeak }) {
  const { n, name, use, formula, examples, reading, challenges } = card;

  const speakExamples = () => {
    const all = [
      ...examples.affirmative,
      ...examples.negative,
      ...examples.question,
    ];
    onSpeakSequence(all, { pauseMs: 900 });
  };

  return (
    <div className="card p-4 animate-fade">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 text-left"
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-warn/15 text-warn grid place-items-center font-extrabold">
          {n}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-extrabold text-slate-100">{name}</p>
          <p className="text-xs text-slate-400 whitespace-normal break-words">{use}</p>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="mt-4 space-y-4 animate-fade">
          {/* Fórmula */}
          <div className="p-3 rounded-xl bg-info/10 border border-info/20">
            <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-1">
              Fórmula
            </p>
            <p className="text-sm text-slate-100 font-mono leading-relaxed">
              {formula}
            </p>
          </div>

          {/* Ejemplos + / - / ? */}
          <div className="space-y-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-accent font-bold mb-1">
                Afirmativo (+)
              </p>
              {examples.affirmative.map((ex, i) => (
                <PhraseLine key={i} text={ex} context={`Tarjeta ${name}`} tone="accent" onSpeak={onSpeak} weak={weak} onToggleWeak={onToggleWeak} />
              ))}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-danger font-bold mb-1">
                Negativo (−)
              </p>
              {examples.negative.map((ex, i) => (
                <PhraseLine key={i} text={ex} context={`Tarjeta ${name}`} tone="danger" onSpeak={onSpeak} weak={weak} onToggleWeak={onToggleWeak} />
              ))}
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider text-info font-bold mb-1">
                Pregunta (?)
              </p>
              {examples.question.map((ex, i) => (
                <PhraseLine key={i} text={ex} context={`Tarjeta ${name}`} tone="info" onSpeak={onSpeak} weak={weak} onToggleWeak={onToggleWeak} />
              ))}
            </div>
          </div>

          {/* Lectura */}
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] uppercase tracking-wider text-warn font-bold flex items-center gap-1">
                <BookMarked className="w-3 h-3" /> Lectura de contexto
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => onSpeak(reading)}
                  className="w-8 h-8 grid place-items-center rounded-lg bg-warn/15 text-warn hover:bg-warn/25 transition"
                  aria-label="Escuchar lectura"
                >
                  <PlayCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onSpeakSequence(splitSentences(reading), { pauseMs: 1400 })}
                  className="w-8 h-8 grid place-items-center rounded-lg bg-info/15 text-info hover:bg-info/25 transition"
                  aria-label="Shadowing"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{reading}</p>
          </div>

          {/* Challenges */}
          <div className="p-3 rounded-xl bg-accent/5 border border-accent/20">
            <p className="text-[10px] uppercase tracking-wider text-accent font-bold mb-2 flex items-center gap-1">
              <MessageCircleQuestion className="w-3 h-3" /> Challenges
            </p>
            <div className="space-y-1.5">
              {challenges.map((c, i) => (
                <ChallengeLine key={i} text={c} idx={i} cardN={n} name={name} onSpeak={onSpeak} weak={weak} onToggleWeak={onToggleWeak} />
              ))}
            </div>
          </div>

          {/* Botón marcar dominado */}
          <button
            onClick={() => onToggleDone(`modal-${n}`)}
            className={`w-full btn ${
              done
                ? 'bg-accent text-slate-900'
                : 'bg-white/5 text-slate-200 hover:bg-white/10'
            } flex items-center justify-center gap-2`}
          >
            <Check className="w-4 h-4" />
            {done ? 'Dominado' : 'Marcar como dominado'}
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================
//  Componente principal
// ============================================================

function toPhonetic(en) {
  if (!en) return '';
  let s = en.toLowerCase();
  const rules = [
    [/\bdoesn't\b/g, 'dasnt'], [/\bdon't\b/g, 'dont'], [/\bdidn't\b/g, 'didnt'],
    [/\bisn't\b/g, 'isnt'], [/\baren't\b/g, 'arnt'], [/\bcan't\b/g, 'kant'],
    [/\bwon't\b/g, 'uont'], [/\bwouldn't\b/g, 'udnt'], [/\bshouldn't\b/g, 'shudnt'],
    [/\bi'm\b/g, 'aim'], [/\byou're\b/g, 'iur'], [/\bhe's\b/g, 'jis'],
    [/\bshe's\b/g, 'shis'], [/\bit's\b/g, 'its'], [/\bwe're\b/g, 'uir'],
    [/\bthey're\b/g, 'deir'], [/\bthe\b/g, 'da'], [/\bthis\b/g, 'dis'],
    [/\bthat\b/g, 'dat'], [/\bthese\b/g, 'diis'], [/\bthose\b/g, 'dous'],
    [/\bwith\b/g, 'uiz'], [/\bwhat\b/g, 'uat'], [/\bwhere\b/g, 'uer'],
    [/\bwhen\b/g, 'uen'], [/\bwho\b/g, 'ju'], [/\bwhy\b/g, 'uai'],
    [/\bhow\b/g, 'jau'], [/\bshe\b/g, 'shi'], [/\bhe\b/g, 'ji'],
    [/\bwe\b/g, 'ui'], [/\bthey\b/g, 'dei'], [/\byou\b/g, 'iu'],
    [/\bwork\b/g, 'uerk'], [/\bSunday\b/gi, 'sandei'], [/\bMonday\b/gi, 'mandei'],
    [/tion\b/g, 'shon'], [/sion\b/g, 'shon'], [/ough/g, 'of'],
    [/ee/g, 'ii'], [/oo/g, 'uu'], [/sh/g, 'sh'], [/ch/g, 'ch'],
    [/ph/g, 'f'], [/qu/g, 'ku'], [/\bw/g, 'u'], [/\by(?=[aeiou])/g, 'i'],
    [/\bh(?=[aeiou])/g, 'j'], [/j/g, 'y'], [/v/g, 'b']
  ];
  for (const [rx, rep] of rules) s = s.replace(rx, rep);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function LessonCard({ section, speak, speakSequence, done = {}, onToggle, weak = {}, onToggleWeak }) {
  const [openCards, setOpenCards] = useState({});

  const toggleDone = (key) => onToggle(key);

  const toggleCard = (n) => {
    setOpenCards((prev) => ({ ...prev, [n]: !prev[n] }));
  };

  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <section className="card p-4 animate-fade">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-warn" />
          {section.title}
        </h3>
        {doneCount > 0 && (
          <span className="chip bg-accent/15 text-accent text-[10px]">
            {doneCount} ✓
          </span>
        )}
      </div>

      {/* VOCAB / RULE / TENSE / CONJUGATION */}
      {['vocab', 'rule', 'tense', 'conjugation'].includes(section.type) && (
        <div className="space-y-2">
          {section.items.map((item, i) => (
            <VocabRow
              key={i}
              item={item}
              onSpeak={speak}
              isDone={!!done[`${item.en}|${item.es}`]}
              onToggleDone={toggleDone}
              isWeak={!!weak[item.en]}
              onToggleWeak={onToggleWeak}
            />
          ))}
        </div>
      )}

      {/* MODALS (Día 3) */}
      {section.type === 'modals' && (
        <div className="space-y-3">
          {section.cards.map((card) => (
            <ModalCard
              key={card.n}
              card={card}
              onSpeak={speak}
              onSpeakSequence={speakSequence}
              isOpen={!!openCards[card.n]}
              onToggle={() => toggleCard(card.n)}
              done={!!done[`modal-${card.n}`]}
              onToggleDone={toggleDone}
              weak={weak}
              onToggleWeak={onToggleWeak}
            />
          ))}
        </div>
      )}

      {/* SPEECH (Día 4 discursos) */}
      {section.type === 'speech' && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] uppercase tracking-wider text-info font-bold">
                Guion modelo
              </p>
              <div className="flex gap-1">
                <button
                  onClick={() => speak(section.text)}
                  className="w-8 h-8 grid place-items-center rounded-lg bg-info/15 text-info hover:bg-info/25 transition"
                  aria-label="Escuchar completo"
                >
                  <PlayCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    speakSequence(splitSentences(section.text), { pauseMs: 1400 })
                  }
                  className="w-8 h-8 grid place-items-center rounded-lg bg-accent/15 text-accent hover:bg-accent/25 transition"
                  aria-label="Shadowing por párrafos"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
              {section.text}
            </p>
          </div>

          <button
            onClick={() => toggleDone(`speech-${section.id}`)}
            className={`w-full btn flex items-center justify-center gap-2 ${
              done[`speech-${section.id}`]
                ? 'bg-accent text-slate-900'
                : 'bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            <Check className="w-4 h-4" />
            {done[`speech-${section.id}`] ? 'Dominado' : 'Marcar como dominado'}
          </button>
        </div>
      )}
    </section>
  );
}