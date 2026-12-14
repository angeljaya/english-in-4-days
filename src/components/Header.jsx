import { GraduationCap, Gauge, Globe2, Volume2, VolumeX, BookOpen } from 'lucide-react';

export default function Header({
  totalProgress = 0,
  rate,
  setRate,
  accent,
  setAccent,
  isSpeaking,
  onStop,
  onOpenReading,
}) {
  return (
    <header className="backdrop-blur-xl bg-ink/90 border-b border-white/5" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="max-w-2xl mx-auto px-4 pt-3 pb-3">
        {/* Título + progreso */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-accent/15 grid place-items-center flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-accent" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold leading-tight truncate">
                English in 4 Days
              </h1>
              <p className="text-[11px] text-slate-400 leading-tight">
                Habla · Entiende · Expón
              </p>
            </div>
          </div>

          <button
            onClick={onOpenReading}
            className="h-9 px-3 rounded-xl bg-white/5 text-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-white/10 flex-shrink-0"
            aria-label="Abrir modo lectura"
          >
            <BookOpen className="w-4 h-4" /> Leer
          </button>

          <div className="text-right flex-shrink-0">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Progreso
            </p>
            <p className="text-sm font-bold text-accent">{totalProgress}%</p>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="mt-2 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-info transition-all duration-500"
            style={{ width: `${totalProgress}%` }}
          />
        </div>

        {/* Controles: velocidad + acento + stop */}
        <div className="mt-3 flex items-center gap-2">
          {/* Velocidad */}
          <div className="flex items-center bg-white/5 rounded-xl p-1 flex-1">
            <Gauge className="w-4 h-4 text-slate-400 ml-2 mr-1" />
            <button
              onClick={() => setRate(1.0)}
              className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition ${
                rate === 1.0
                  ? 'bg-accent text-slate-900'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              1.0x
            </button>
            <button
              onClick={() => setRate(0.7)}
              className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition ${
                rate === 0.7
                  ? 'bg-accent text-slate-900'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              0.7x
            </button>
          </div>

          {/* Acento */}
          <div className="flex items-center bg-white/5 rounded-xl p-1 flex-1">
            <Globe2 className="w-4 h-4 text-slate-400 ml-2 mr-1" />
            <button
              onClick={() => setAccent('en-US')}
              className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition ${
                accent === 'en-US'
                  ? 'bg-info text-slate-900'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              US
            </button>
            <button
              onClick={() => setAccent('en-GB')}
              className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition ${
                accent === 'en-GB'
                  ? 'bg-info text-slate-900'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              UK
            </button>
          </div>

          {/* Stop */}
          <button
            onClick={onStop}
            disabled={!isSpeaking}
            className={`h-10 w-10 grid place-items-center rounded-xl transition ${
              isSpeaking
                ? 'bg-danger/20 text-danger hover:bg-danger/30'
                : 'bg-white/5 text-slate-500'
            }`}
            aria-label="Detener voz"
          >
            {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}