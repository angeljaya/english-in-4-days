import { useState } from 'react';
import { phonetic } from '../utils/phonetic';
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
  Eye,
  EyeOff,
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
    <div>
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
        {item.en.length > 1 && !item.es?.includes(' · ') && phonetic(item.en) && (
          <p className="text-xs italic font-bold text-accent mt-0.5">{phonetic(item.en)}</p>
        )}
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
    {item.ex && (
      <button type="button" onClick={() => onSpeak(item.ex)} className="mt-1 ml-3 flex items-start gap-2 text-left">
        <Volume2 className="w-4 h-4 text-info flex-shrink-0 mt-0.5" />
        <span className="text-xs text-slate-300">{item.ex} <span className="text-slate-500">· {item.exEs}</span></span>
      </button>
    )}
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

export default function LessonCard({ section, speak, speakSequence, done = {}, onToggle, weak = {}, onToggleWeak }) {
  const [openCards, setOpenCards] = useState({});
  const blockKey = `e4d_hide_${section.id || section.title}`;
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(blockKey) === '1'; } catch { return false; }
  });
  const [immersion, setImmersion] = useState(false);

  const toggleDone = (key) => onToggle(key);

  const toggleCard = (n) => {
    setOpenCards((prev) => ({ ...prev, [n]: !prev[n] }));
  };

  const toggleHide = () => {
    const next = !hidden;
    setHidden(next);
    try { localStorage.setItem(blockKey, next ? '1' : '0'); } catch {}
  };

  const blockKeys = section.type === 'modals'
    ? (section.cards || []).map((c) => `modal-${c.n}`)
    : section.type === 'speech'
      ? [`speech-${section.id}`]
      : (section.items || []).map((i) => `${i.en}|${i.es}`);

  const allDone = blockKeys.length > 0 && blockKeys.every((k) => Boolean(done[k]));

  const toggleBlockDone = () => {
    const target = !allDone;
    blockKeys.forEach((k) => {
      if (Boolean(done[k]) !== target) onToggle(k);
    });
    if (target && !hidden) {
      setHidden(true);
      try { localStorage.setItem(blockKey, '1'); } catch {}
    }
  };

  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <section className={`card p-4 animate-fade ${immersion ? "immersion-mode" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <button type="button" onClick={toggleHide} className="text-sm font-extrabold flex items-center gap-2 text-left hover:opacity-80">
          <Sparkles className="w-4 h-4 text-warn flex-shrink-0" />
          {section.title}
        </button>
        <div className="flex items-center gap-1.5">
          {doneCount > 0 && (
            <span className="chip bg-accent/15 text-accent text-[10px]">
              {doneCount} ✓
            </span>
          )}
          {['vocab', 'rule', 'tense', 'conjugation'].includes(section.type) && (
            <button
              onClick={() => setImmersion((v) => !v)}
              title={immersion ? 'Mostrar traducciones en español' : 'Modo Inmersión: ocultar español para entrenar comprensión'}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition ${
                immersion
                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                  : 'border-slate-500/20 opacity-75 hover:opacity-100'
              }`}
            >
              {immersion ? 'Solo EN' : 'ES'}
            </button>
          )}
          {blockKeys.length > 0 && (
            <button
              type="button"
              onClick={toggleBlockDone}
              title={allDone ? 'Desmarcar bloque dominado' : 'Marcar todo este bloque como dominado'}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition flex items-center gap-1 ${
                allDone
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                  : 'border-slate-500/20 opacity-75 hover:opacity-100'
              }`}
            >
              <Check className="w-3 h-3" />
              <span>{allDone ? 'Dominado' : 'Ya lo sé'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={toggleHide}
            title={hidden ? 'Mostrar contenido del bloque' : 'Ocultar bloque'}
            className="p-1.5 rounded-lg border border-slate-500/20 opacity-75 hover:opacity-100 transition"
          >
            {hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
      {!hidden && (<>

      {/* VOCAB / RULE / TENSE / CONJUGATION */}
      {['vocab', 'rule', 'tense', 'conjugation'].includes(section.type) && (
        <div className={section.items.length >= 20 && section.items.every((x) => String(x.en || '').trim().length <= 3) ? 'grid grid-cols-2 sm:grid-cols-3 gap-2' : 'space-y-2'}>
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
      </>)}
    </section>
  );
}
