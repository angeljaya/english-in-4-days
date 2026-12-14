import { useState } from 'react';
import { Flame, Target, Mic, Dumbbell, Star, BookOpen, Search, Bell, CalendarPlus, ArrowRight, Timer, CheckCircle2 } from 'lucide-react';
import { days } from '../data/studyData';
import { buildIcs } from '../utils/study';

function suggestedDay(dayProgress) {
  const dow = new Date().getDay(); // 1=lun … 4=jue
  if (dow >= 1 && dow <= 4) return `day${dow}`;
  const firstOpen = days.find((d) => (dayProgress[d.id] || 0) < 100);
  return firstOpen ? firstOpen.id : 'day1';
}

const DOW = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

export default function Home({
  dayProgress, totalProgress, streak, studiedToday, weakCount,
  reminder, setReminder, go, openReading,
}) {
  const [icsMsg, setIcsMsg] = useState('');
  const sug = suggestedDay(dayProgress);
  const sugDay = days.find((d) => d.id === sug);
  const today = DOW[new Date().getDay()];
  const now = new Date();
  const [rh, rm] = (reminder.time || '19:00').split(':').map(Number);
  const reminderDue = reminder.enabled && !studiedToday && now.getHours() * 60 + now.getMinutes() >= rh * 60 + rm;

  const downloadIcs = () => {
    const blob = new Blob([buildIcs(reminder.time)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recordatorio-ingles.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setIcsMsg('Listo. Abre el archivo descargado y guárdalo en tu calendario: te avisará todos los días.');
  };

  const actions = [
    { id: 'exam', icon: Timer, label: 'Examen simulado', hint: 'Preguntas por voz', color: 'text-warn bg-warn/15', go: () => go('oral', 'exam') },
    { id: 'cloze', icon: Dumbbell, label: 'Completar frases', hint: 'Fórmulas de las 15', color: 'text-accent bg-accent/15', go: () => go('practice', 'cloze') },
    { id: 'pron', icon: Mic, label: 'Pronunciación', hint: 'La app te escucha', color: 'text-info bg-info/15', go: () => go('practice', 'pron') },
    { id: 'weak', icon: Star, label: 'Mis débiles', hint: `${weakCount} marcadas`, color: 'text-warn bg-warn/15', go: () => go('weak') },
    { id: 'read', icon: BookOpen, label: 'Modo lectura', hint: 'Repaso sin distracciones', color: 'text-slate-200 bg-white/10', go: openReading },
    { id: 'search', icon: Search, label: 'Buscar', hint: 'Palabras y tarjetas', color: 'text-info bg-info/15', go: () => go('search') },
  ];

  return (
    <main className="max-w-2xl mx-auto px-4 py-4 space-y-4 animate-fade">
      {reminderDue && (
        <div className="card p-3 flex items-center gap-3 border-warn/40">
          <Bell className="w-5 h-5 text-warn flex-shrink-0" />
          <p className="text-sm text-slate-200">Aún no estudiaste hoy. ¡Con 10 minutos de práctica ya cuenta!</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-warn">
            <Flame className="w-5 h-5" fill={streak > 0 ? 'currentColor' : 'none'} />
            <span className="text-3xl font-extrabold text-slate-100">{streak}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{streak === 1 ? 'día seguido' : 'días seguidos'}</p>
          <p className={`text-[11px] mt-2 flex items-center gap-1 ${studiedToday ? 'text-accent' : 'text-slate-500'}`}>
            {studiedToday ? (<><CheckCircle2 className="w-3.5 h-3.5" /> Hoy ya estudiaste</>) : 'Hoy aún no estudias'}
          </p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 text-info">
            <Target className="w-5 h-5" />
            <span className="text-3xl font-extrabold text-slate-100">{totalProgress}%</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">del plan completado</p>
          <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent to-info" style={{ width: `${totalProgress}%` }} />
          </div>
        </div>
      </div>

      <div className="card p-4">
        <p className="text-[11px] font-bold text-info">Hoy es {today} · te toca</p>
        <h2 className="text-lg font-extrabold text-slate-100 mt-1">{sugDay.tab}: {sugDay.title}</h2>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-accent to-info" style={{ width: `${dayProgress[sug] || 0}%` }} />
          </div>
          <span className="text-xs font-bold text-accent">{dayProgress[sug] || 0}%</span>
        </div>
        <button onClick={() => go(sug)} className="btn-primary w-full mt-3 flex items-center justify-center gap-2">
          {(dayProgress[sug] || 0) > 0 ? 'Continuar' : 'Empezar'} <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button key={a.id} onClick={a.go} className="card p-3 text-left active:scale-95 transition">
              <div className={`w-9 h-9 rounded-xl grid place-items-center ${a.color}`}><Icon className="w-5 h-5" /></div>
              <p className="mt-2 text-sm font-bold text-slate-100">{a.label}</p>
              <p className="text-[11px] text-slate-500">{a.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="card p-4">
        <p className="text-[11px] font-bold text-info mb-2">Mi plan de 4 días</p>
        <div className="space-y-2">
          {days.map((d) => (
            <button key={d.id} onClick={() => go(d.id)} className="w-full flex items-center gap-3 text-left">
              <span className="w-20 text-xs font-bold text-slate-300">{d.tab}</span>
              <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-accent" style={{ width: `${dayProgress[d.id] || 0}%` }} />
              </div>
              <span className="w-9 text-right text-[11px] text-slate-400">{dayProgress[d.id] || 0}%</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <p className="text-sm font-bold text-slate-100 flex items-center gap-2"><Bell className="w-4 h-4 text-warn" /> Recordatorio de estudio</p>
        <div className="mt-3 flex items-center gap-3">
          <label className="text-xs text-slate-400">Hora</label>
          <input
            type="time"
            value={reminder.time}
            onChange={(e) => setReminder({ ...reminder, time: e.target.value || '19:00' })}
            className="bg-white/5 border border-white/10 rounded-lg px-3 h-10 text-sm text-slate-100"
          />
          <label className="ml-auto flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={reminder.enabled} onChange={(e) => setReminder({ ...reminder, enabled: e.target.checked })} className="w-4 h-4 accent-green-500" />
            Aviso en la app
          </label>
        </div>
        <button onClick={downloadIcs} className="btn-ghost w-full mt-3 text-xs flex items-center justify-center gap-2">
          <CalendarPlus className="w-4 h-4" /> Crear recordatorio diario en mi calendario
        </button>
        {icsMsg && <p className="text-[11px] text-accent mt-2">{icsMsg}</p>}
        <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
          El aviso dentro de la app sale solo cuando la abres. Para que el celular te avise aunque la app esté
          cerrada, usa el botón del calendario.
        </p>
      </div>
    </main>
  );
}
