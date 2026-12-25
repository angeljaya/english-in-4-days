import BackupPanel from './components/BackupPanel';
import AddWordModal from './components/AddWordModal';
import { addStudySeconds } from './utils/analytics';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Header from './components/Header';
import DayTabs from './components/DayTabs';
import BottomNav from './components/BottomNav';
import DailyReview from './components/DailyReview';
import UpdateBanner from './components/UpdateBanner';
import LessonCard from './components/LessonCard';
import OralSimulator from './components/OralSimulator';
import Practice from './components/Practice';
import WeakPoints from './components/WeakPoints';
import Home from './components/Home';
import ReadingMode from './components/ReadingMode';
import { useSpeech } from './hooks/useSpeech';
import { days } from './data/studyData';
import { isLabel } from './utils/text';
import { dateKey, loadStudyDays, saveStudyDays } from './utils/study';
import { compassionStreak } from './utils/streak';
import { getMission } from './utils/habit';
import NoMicToggle from './components/NoMicToggle';
import Warmup from './components/Warmup';
import { useBack } from './utils/back';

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
  const [difficulty, setDifficulty] = useState(() => {
    try {
      const v = localStorage.getItem('e4d_difficulty');
      return ['basic', 'intermediate', 'advanced'].includes(v) ? v : 'basic';
    } catch { return 'basic'; }
  });
  useEffect(() => {
    try { localStorage.setItem('e4d_difficulty', difficulty); } catch {}
  }, [difficulty]);

  useEffect(() => {
    let lastActivity = Date.now();
    const markActive = () => { lastActivity = Date.now(); };
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach(ev => window.addEventListener(ev, markActive, { passive: true }));

    const timer = setInterval(() => {
      const isVisible = document.visibilityState === 'visible';
      const isActive = Date.now() - lastActivity < 120000;
      if (isVisible && isActive) {
        addStudySeconds(5);
      }
    }, 5000);

    return () => {
      clearInterval(timer);
      events.forEach(ev => window.removeEventListener(ev, markActive));
    };
  }, []);

  // nav = pestaña activa + sub-pestaña opcional (p. ej. oral → exam)
  const [nav, setNav] = useState({ tab: 'home', sub: undefined, day: `day${new Date().getDay() || 7}` });
  const [trail, setTrail] = useState([]); // pantallas anteriores, para "atrás"
  const navRef = useRef(nav);
  navRef.current = nav;
  const [modal, setModal] = useState(null); // 'word' | 'backup'
  const closeModal = useCallback(() => setModal(null), []);
  const [progress, setProgress] = useState(() => load(PROGRESS_KEY, {}));
  const [weak, setWeak] = useState(() => load(WEAK_KEY, {}));
  const [studyDays, setStudyDays] = useState(loadStudyDays);
  const [reminder, setReminder] = useState(() => load(REMINDER_KEY, { time: '19:00', enabled: true }));
  const [reading, setReading] = useState(false);
  const speech = useSpeech();
  const [focus, setFocus] = useState(false); // Modo Concentración
  const [party, setParty] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('focus-mode', focus); }, [focus]);
  useEffect(() => {
    // avisa una sola vez, en el momento de completar la misión
    let was = getMission().done;
    const check = () => { const done = getMission().done; if (done && !was) setParty(true); was = done; };
    window.addEventListener('e4d-mission-updated', check);
    return () => window.removeEventListener('e4d-mission-updated', check);
  }, []);

  useEffect(() => save(PROGRESS_KEY, progress), [progress]);
  useEffect(() => save(WEAK_KEY, weak), [weak]);
  useEffect(() => save(REMINDER_KEY, reminder), [reminder]);
  useEffect(() => saveStudyDays(studyDays), [studyDays]);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [nav]);

  const stopSpeech = speech.stop;
  const go = useCallback((tab, sub) => {
    stopSpeech();
    const prev = navRef.current;
    const map = { oral: 'exam', weak: 'review', search: 'practice' };
    const next = /^day[1-7]$/.test(tab)
      ? { tab: 'course', day: tab }
      : { tab: map[tab] || tab, sub: tab === 'search' ? 'search' : sub, day: prev.day };
    if (next.tab === prev.tab && next.sub === prev.sub && next.day === prev.day) return;
    setTrail((t) => (next.tab === 'home' ? [] : [...t, prev].slice(-20)));
    setNav(next);
  }, [stopSpeech]);
  const goBack = () => {
    stopSpeech();
    setNav(trail[trail.length - 1]);
    setTrail((t) => t.slice(0, -1));
  };

  // Registra que hoy estudiaste (para la racha)
  const markStudied = useCallback(() => {
    const today = dateKey();
    setStudyDays((prev) => (prev.includes(today) ? prev : [...prev, today].slice(-3650)));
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
        if (next[item.en]) {
          delete next[item.en];
        } else {
          const dayTitle = (nav.tab === 'course' && days.find((d) => d.id === nav.day)?.title) || 'Repaso general';
          next[item.en] = {
            en: item.en,
            es: item.es || '',
            day: item.day || dayTitle,
            addedAt: Date.now(),
            fails: 1,
            important: false,
          };
        }
        return next;
      });
      markStudied();
    },
    [markStudied, nav.tab, nav.day]
  );

  const addWeakAuto = useCallback((item) => {
    if (!item?.en) return;
    setWeak((prev) => {
      const existing = prev[item.en];
      return {
        ...prev,
        [item.en]: {
          ...(existing || {}),
          en: item.en,
          es: (!isLabel(existing?.es) && existing.es) || item.es || '',
          day: item.day || existing?.day || 'Examen',
          addedAt: existing?.addedAt || existing?.at || Date.now(),
          fails: (existing?.fails || 0) + 1,
          important: existing?.important || false,
        },
      };
    });
  }, []);

  const toggleWeakImportant = useCallback((enKey) => {
    setWeak((prev) => {
      if (!prev[enKey]) return prev;
      return {
        ...prev,
        [enKey]: { ...prev[enKey], important: !prev[enKey].important },
      };
    });
  }, []);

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

  const habit = compassionStreak(studyDays);
  const studiedToday = studyDays.includes(dateKey());

  const { tab, sub } = nav;
  useBack(trail.length > 0, goBack, 0);
  useBack(focus, () => setFocus(false), 1.5);
  useBack(!!modal, closeModal, 3);
  useBack(reading, () => { speech.stop(); setReading(false); }, 3);
  const studyTab = ['course', 'practice', 'exam', 'review'].includes(tab);
  useEffect(() => { if (!studyTab) setFocus(false); }, [studyTab]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setFocus(false);
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
      if (n >= 0) { e.preventDefault(); go(['home', 'course', 'practice', 'exam', 'review'][n]); }
      else if (e.code === 'KeyF') { e.preventDefault(); if (studyTab) setFocus((f) => !f); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, studyTab]);
  const currentDay = days.find((d) => d.id === nav.day);
  const weakCount = Object.keys(weak).length;
  const common = { speak: speech.speak, speakSequence: speech.speakSequence };

  return (
    <div className="min-h-screen safe-bottom">
      <div className="sticky top-0 z-40">
        {!focus && <Header
          totalProgress={totalProgress}
          rate={speech.rate}
          setRate={speech.setRate}
          accent={speech.accent}
          setAccent={speech.setAccent}
          isSpeaking={speech.isSpeaking}
          source={speech.source}
          onStop={speech.stop}
          onOpenReading={() => setReading(true)}
          onAddWord={() => setModal('word')}
          onBackup={() => setModal('backup')}
        />}
        {studyTab && (
          <div style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-subtle)' }} className="border-b">
            <div className="mx-auto flex max-w-2xl gap-2 px-4 py-2">
              {tab !== 'course' && <div className="min-w-0 flex-1"><NoMicToggle /></div>}
              <button type="button" onClick={() => setFocus(!focus)} aria-pressed={focus} title="Alt + F"
                style={focus ? { backgroundColor: 'var(--accent-color)', color: '#fff' } : { backgroundColor: 'var(--surface-soft)', color: 'var(--text-muted)' }}
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${tab === 'course' ? 'ml-auto' : ''}`}>
                {focus ? '✕ Salir de concentración' : '🎧 Concentración'}
              </button>
            </div>
          </div>
        )}
      </div>

      {!focus && tab === 'exam' && (
        <div className="mx-auto max-w-2xl px-4 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span style={{ color: 'var(--text-muted)' }} className="font-medium">Nivel:</span>
            <div style={{ backgroundColor: 'var(--surface-soft)', borderColor: 'var(--border-subtle)' }} className="inline-flex rounded-lg border p-0.5">
              {[{ id: 'basic', label: 'Básico' }, { id: 'intermediate', label: 'Intermedio' }, { id: 'advanced', label: 'Avanzado' }].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setDifficulty(lvl.id)}
                  style={difficulty === lvl.id ? { backgroundColor: 'var(--accent-color)', color: '#fff' } : { color: 'var(--text-muted)' }}
                  className="rounded-md px-3 py-1.5 font-semibold transition"
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'home' && (
        <>
          <Home
            dayProgress={dayProgress}
            totalProgress={totalProgress}
            habit={habit}
            openWarmup={() => setModal('warmup')}
            studiedToday={studiedToday}
            weakCount={weakCount}
            reminder={reminder}
            setReminder={setReminder}
            go={go}
            openReading={() => setReading(true)}
            openBackup={() => setModal('backup')}
          />
        </>
      )}

      {tab === 'course' && currentDay && (
        <main className="max-w-2xl mx-auto px-4 py-4 space-y-5">
          <DayTabs activeDay={currentDay.id} onSelect={(id) => go(id)} dayProgress={dayProgress} />
          <div style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' }} className="rounded-2xl border p-4">
            <h2 style={{ color: 'var(--text-main)' }} className="text-lg font-extrabold">{currentDay.tab}: {currentDay.title}</h2>
            <p style={{ color: 'var(--text-muted)' }} className="text-xs mt-1">{currentDay.description}</p>
            <div className="metric mt-3 flex items-center gap-2">
              <div style={{ backgroundColor: 'var(--border-subtle)' }} className="flex-1 h-1.5 rounded-full overflow-hidden">
                <div className="h-full transition-all" style={{ width: `${dayProgress[currentDay.id] || 0}%`, backgroundColor: 'var(--accent-color)' }} />
              </div>
              <span style={{ color: 'var(--accent-color)' }} className="text-xs font-bold">{dayProgress[currentDay.id] || 0}%</span>
            </div>
          </div>

          {currentDay.blocks.map((block) => (
            <div key={block.id} className="space-y-3">
              <h3 style={{ color: 'var(--accent-color)' }} className="text-xs font-bold px-1">{block.title}</h3>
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

          <button
            type="button"
            onClick={() => {
              try { localStorage.setItem('e4d_target_exam', currentDay.id); } catch {}
              markStudied();
              go('exam', 'exam');
            }}
            style={{ backgroundColor: 'var(--accent-color)', color: '#fff' }}
            className="w-full rounded-xl py-3.5 text-sm font-bold shadow-md hover:opacity-90 transition"
          >
            ✅ Terminar lección e ir al Examen del {currentDay.tab} →
          </button>

          <button onClick={resetProgress} style={{ color: 'var(--text-muted)', borderColor: 'var(--border-subtle)' }} className="w-full rounded-xl border py-2 text-xs">
            Reiniciar mi progreso
          </button>
        </main>
      )}

      {tab === 'exam' && (
        <OralSimulator
          key={sub || 'exam'}
          initialSub={sub || 'exam'}
          difficulty={difficulty}
          onAddWeak={addWeakAuto}
          markStudied={markStudied}
          stopSpeech={speech.stop}
          {...common}
        />
      )}

      {tab === 'practice' && (
        <Practice
          key={sub || 'cloze'}
          initialSub={sub || 'cloze'}
          difficulty={difficulty}
          speak={speech.speak}
          stopSpeech={speech.stop}
          accent={speech.recogLang}
          weak={weak}
          onToggleWeak={toggleWeak}
          onAddWeak={addWeakAuto}
          markStudied={markStudied}
          onGo={go}
          day={nav.day}
        />
      )}

      {tab === 'review' && (
        <main className="mx-auto max-w-2xl px-4 py-4">
          <DailyReview weak={weak} speak={speech.speak} markStudied={markStudied} />
          <WeakPoints
            weak={weak}
            onToggleWeak={toggleWeak}
            onToggleImportant={toggleWeakImportant}
            onClear={() => setWeak({})}
            speak={speech.speak}
            stop={speech.stop}
            isSpeaking={speech.isSpeaking}
            markStudied={markStudied}
          />
        </main>
      )}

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
      <AddWordModal open={modal === 'word'} onClose={closeModal} activeTab={tab === 'course' ? nav.day : tab} weakIds={Object.keys(weak)} onToggleWeak={toggleWeak} speak={speech.speak} />
      <BackupPanel open={modal === 'backup'} onClose={closeModal} />
      {!focus && <BottomNav active={tab} onGo={(id) => go(id)} weakCount={weakCount} />}
      {modal === 'warmup' && <Warmup weak={weak} markStudied={markStudied} onClose={closeModal} onGo={go} />}
      {party && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl p-3 text-center text-sm font-bold text-white shadow-2xl animate-pop" style={{ backgroundColor: 'var(--accent-color)' }}>
          <button type="button" onClick={() => { setParty(false); go('home'); }} className="w-full">🎉 ¡Misión del día cumplida! Toca para ver tu premio.</button>
        </div>
      )}
      <UpdateBanner />
    </div>
  );
}
