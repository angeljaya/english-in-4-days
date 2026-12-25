// Detalle del entrenador de voz: ritmo, pausas y consejos de sonido
export default function CoachPanel({ result }) {
  if (!result) return null;
  return (
    <div className="space-y-2 text-xs">
      <div className="flex flex-wrap gap-1.5">
        {result.words.map((w, i) => (
          <span key={i} style={{ borderColor: w.ok ? 'var(--accent-color)' : '#e11d48', color: w.ok ? 'var(--text-main)' : '#e11d48' }} className="rounded-lg border px-2 py-1">
            {w.word} {w.ok ? '✓' : '✗'}
          </span>
        ))}
      </div>
      {result.wpm && <p style={{ color: 'var(--text-muted)' }}>Ritmo aprox.: <b>{result.wpm} palabras/min</b>. {result.pace}</p>}
      {result.pauses > 0 && <p style={{ color: 'var(--text-muted)' }}>Pausas largas aprox.: {result.pauses}</p>}
      {result.tips.map((t) => (
        <p key={t.id} style={{ backgroundColor: 'var(--surface-soft)' }} className="rounded-lg p-2">💡 {t.tip} <i>({t.words.join(', ')})</i></p>
      ))}
    </div>
  );
}
