import { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import DayTabs from './components/DayTabs';
import LessonCard from './components/LessonCard';
import OralSimulator from './components/OralSimulator';
import Practice from './components/Practice';
import WeakPoints from './components/WeakPoints';
import Home from './components/Home';
import Search from './components/Search';
import ReadingMode from './components/ReadingMode';
import { useSpeech } from './hooks/useSpeech';
import { days } from './data/studyData';
import { dateKey, loadStudyDays, saveStudyDays, computeStreak } from './utils/study';

const PROGRESS_KEY = 'english-4d-progress-v2';
const WEAK_KEY = 'english-4d-weak-v1';
const REMINDER_KEY = 'english-4d-reminder-v1';

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

// Cuántos elementos "marcables" tiene una sección y cuántos están hechos
function sectionCount(section, doneMap = {}) {
  if (section.type === 'modals') {
    return { total: section.cards.length, done: section.cards.filter((c) => doneMap[`modal-${c.n}`]).length };
  }
  if (section.type === 'speech') {
    return { total: 1, done: doneMap[`speech-${section.id}`] ? 1 : 0 };
  }
  const items = section.items || [];
  return { total: items.length, done: items.filter((i) => doneMap[`${i.en}|${i.es}`]).length };
}

export default function App() {
  // nav = pestaña activa + sub-pestaña opcional (p. ej. oral → exam)
  const [nav, setNav] = useState({ tab: 'home', sub: undefined });
  const [progress, setProgress] = useState(() => load(PROGRESS_KEY, {}));
  const [weak, setWeak] = useState(() => load(WEAK_KEY, {}));
  const [studyDays, setStudyDays] = useState(loadStudyDays);
  const [reminder, setReminder] = useState(() => load(REMINDER_KEY, { time: '19:00', enabled: true }));
  const [reading, setReading] = useState(false);
  const speech = useSpeech();

  useEffect(() => save(PROGRESS_KEY, progress), [progress]);
  useEffect(() => save(WEAK_KEY, weak), [weak]);
  useEffect(() => save(REMINDER_KEY, reminder), [reminder]);
  useEffect(() => saveStudyDays(studyDays), [studyDays]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [nav]);

  const go = useCallback((tab, sub) => {
    setNav({ tab, sub });
  }, []);

  // Registra que hoy estudiaste (para la racha)
  const markStudied = useCallback(() => {
    const today = dateKey();
    setStudyDays((prev) => (prev.includes(today) ? prev : [...prev, today].slice(-400)));
  }, []);

  const toggleDone = useCallback(
    (sectionKey, itemKey) => {
      setProgress((prev) => ({
        ...prev,
        [sectionKey]: { ...(prev[sectionKey] || {}), [itemKey]: !prev[sectionKey]?.[itemKey] },
      }));
      markStudied();
    },
    [markStudied]
  );

  // Marca / desmarca una frase como "me cuesta" (la clave es el texto en inglés)
  const toggleWeak = useCallback(
    (item) => {
      setWeak((prev) => {
        const next = { ...prev };
        if (next[item.en]) delete next[item.en];
        else next[item.en] = { en: item.en, es: item.es || '', at: Date.now() };
        return next;
      });
      markStudied();
    },
    [markStudied]
  );

  const resetProgress = () => {
    if (window.confirm('¿Borrar todo tu progreso de lecciones? (Tus puntos débiles y tu racha se conservan)')) setProgress({});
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

  const streak = useMemo(() => computeStreak(studyDays), [studyDays]);
  const studiedToday = studyDays.includes(dateKey());

  const { tab, sub } = nav;
  const currentDay = days.find((d) => d.id === tab);
  const common = { speak: speech.speak, speakSequence: speech.speakSequence };

  return (
    <div className="min-h-screen safe-bottom">
      <div className="sticky top-0 z-40">
        <Header
          totalProgress={totalProgress}
          rate={speech.rate}
          setRate={speech.setRate}
          accent={speech.accent}
          setAccent={speech.setAccent}
          isSpeaking={speech.isSpeaking}
          onStop={speech.stop}
          onOpenReading={() => setReading(true)}
        />
        <DayTabs
          activeDay={tab}
          setActiveDay={(t) => go(t)}
          dayProgress={dayProgress}
          weakCount={Object.keys(weak).length}
        />
      </div>

      {tab === 'home' && (
        <Home
          dayProgress={dayProgress}
          totalProgress={totalProgress}
          streak={streak}
          studiedToday={studiedToday}
          weakCount={Object.keys(weak).length}
          reminder={reminder}
          setReminder={setReminder}
          go={go}
          openReading={() => setReading(true)}
        />
      )}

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
                    {...common}
                    done={progress[key] || {}}
                    onToggle={(itemKey) => toggleDone(key, itemKey)}
                    weak={weak}
                    onToggleWeak={toggleWeak}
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

      {tab === 'oral' && (
        <OralSimulator
          key={sub || 'exam'}
          initialSub={sub || 'exam'}
          {...common}
          accent={speech.accent}
          weak={weak}
          onToggleWeak={toggleWeak}
          markStudied={markStudied}
          stopSpeech={speech.stop}
          isSpeaking={speech.isSpeaking}
          startRecording={speech.startRecording}
          stopRecording={speech.stopRecording}
          isRecording={speech.isRecording}
          audioURL={speech.audioURL}
          clearAudio={speech.clearAudio}
        />
      )}

      {tab === 'practice' && (
        <Practice
          key={sub || 'cloze'}
          initialSub={sub || 'cloze'}
          speak={speech.speak}
          stopSpeech={speech.stop}
          accent={speech.accent}
          weak={weak}
          onToggleWeak={toggleWeak}
          markStudied={markStudied}
        />
      )}

      {tab === 'weak' && (
        <WeakPoints
          weak={weak}
          onToggleWeak={toggleWeak}
          onClear={() => setWeak({})}
          speak={speech.speak}
          speakSequence={speech.speakSequence}
          stop={speech.stop}
          isSpeaking={speech.isSpeaking}
        />
      )}

      {tab === 'search' && <Search speak={speech.speak} weak={weak} onToggleWeak={toggleWeak} onGo={(id) => go(id)} />}

      {reading && (
        <ReadingMode
          onClose={() => {
            speech.stop();
            setReading(false);
          }}
          speak={speech.speak}
          weak={weak}
        />
      )}
    </div>
  );
}
