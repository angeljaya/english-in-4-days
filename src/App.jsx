import { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import DayTabs from './components/DayTabs';
import LessonCard from './components/LessonCard';
import OralSimulator from './components/OralSimulator';
import QuizMode from './components/QuizMode';
import { useSpeech } from './hooks/useSpeech';
import { days } from './data/studyData';

const PROGRESS_KEY = 'english-4d-progress-v2';

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
  } catch {
    return {};
  }
}

// Cuántos elementos "marcables" tiene una sección y cuántos están hechos
function sectionCount(section, doneMap = {}) {
  if (section.type === 'modals') {
    return {
      total: section.cards.length,
      done: section.cards.filter((c) => doneMap[`modal-${c.n}`]).length,
    };
  }
  if (section.type === 'speech') {
    return { total: 1, done: doneMap[`speech-${section.id}`] ? 1 : 0 };
  }
  const items = section.items || [];
  return {
    total: items.length,
    done: items.filter((i) => doneMap[`${i.en}|${i.es}`]).length,
  };
}

export default function App() {
  const [activeDay, setActiveDay] = useState('day1');
  const [progress, setProgress] = useState(loadProgress);
  const speech = useSpeech();

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {}
  }, [progress]);

  // al cambiar de pestaña, subir al inicio
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeDay]);

  const toggleDone = useCallback((sectionKey, itemKey) => {
    setProgress((prev) => ({
      ...prev,
      [sectionKey]: { ...(prev[sectionKey] || {}), [itemKey]: !prev[sectionKey]?.[itemKey] },
    }));
  }, []);

  const resetProgress = () => {
    if (window.confirm('¿Borrar todo tu progreso?')) setProgress({});
  };

  const dayProgress = useMemo(() => {
    const out = {};
    days.forEach((day) => {
      let total = 0;
      let done = 0;
      day.blocks.forEach((b) =>
        b.sections.forEach((s) => {
          const c = sectionCount(s, progress[`${day.id}-${s.id}`]);
          total += c.total;
          done += c.done;
        })
      );
      out[day.id] = total ? Math.round((done / total) * 100) : 0;
    });
    return out;
  }, [progress]);

  const totalProgress = useMemo(() => {
    const vals = days.map((d) => dayProgress[d.id] || 0);
    return Math.round(vals.reduce((a, b) => a + b, 0) / (vals.length || 1));
  }, [dayProgress]);

  const currentDay = days.find((d) => d.id === activeDay);

  return (
    <div className="min-h-screen safe-bottom">
      {/* Header + pestañas pegados arriba juntos */}
      <div className="sticky top-0 z-40">
        <Header
          totalProgress={totalProgress}
          rate={speech.rate}
          setRate={speech.setRate}
          accent={speech.accent}
          setAccent={speech.setAccent}
          isSpeaking={speech.isSpeaking}
          onStop={speech.stop}
        />
        <DayTabs activeDay={activeDay} setActiveDay={setActiveDay} dayProgress={dayProgress} />
      </div>

      {currentDay && (
        <main className="max-w-2xl mx-auto px-4 py-4 space-y-5">
          <div className="card p-4">
            <h2 className="text-lg font-extrabold text-slate-100">{currentDay.title}</h2>
            <p className="text-xs text-slate-400 mt-1">{currentDay.description}</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent to-info transition-all"
                  style={{ width: `${dayProgress[currentDay.id] || 0}%` }}
                />
              </div>
              <span className="text-xs font-bold text-accent">{dayProgress[currentDay.id] || 0}%</span>
            </div>
          </div>

          {currentDay.blocks.map((block) => (
            <div key={block.id} className="space-y-3">
              <h3 className="text-xs font-bold text-info px-1">{block.title}</h3>
              {block.sections.map((section) => {
                const key = `${currentDay.id}-${section.id}`;
                return (
                  <LessonCard
                    key={key}
                    section={section}
                    speak={speech.speak}
                    speakSequence={speech.speakSequence}
                    done={progress[key] || {}}
                    onToggle={(itemKey) => toggleDone(key, itemKey)}
                  />
                );
              })}
            </div>
          ))}

          <button onClick={resetProgress} className="btn-ghost w-full text-xs">
            Reiniciar mi progreso
          </button>
        </main>
      )}

      {activeDay === 'oral' && (
        <OralSimulator
          speak={speech.speak}
          speakSequence={speech.speakSequence}
          startRecording={speech.startRecording}
          stopRecording={speech.stopRecording}
          isRecording={speech.isRecording}
          audioURL={speech.audioURL}
          clearAudio={speech.clearAudio}
        />
      )}

      {activeDay === 'quiz' && <QuizMode speak={speech.speak} />}
    </div>
  );
}
