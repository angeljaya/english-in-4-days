import { useMemo, useState } from 'react';
import { shuffle, wordsOf } from '../utils/drills';

// Fichas para armar la frase tocándolas en orden
export default function WordOrder({ phrase, value = '', onChange, disabled }) {
  const tiles = useMemo(() => shuffle(wordsOf(phrase).map((w, id) => ({ w, id }))), [phrase]);
  // recupera lo que ya estaba armado (borrador del examen). Quien lo usa cambia la key al cambiar de frase.
  const [picked, setPicked] = useState(() => {
    const free = [...tiles];
    return wordsOf(value).flatMap((w) => {
      const k = free.findIndex((t) => t.w === w);
      return k < 0 ? [] : [free.splice(k, 1)[0].id];
    });
  });
  const update = (next) => {
    setPicked(next);
    onChange(next.map((id) => tiles.find((t) => t.id === id).w).join(' '));
  };
  const chip = { backgroundColor: 'var(--bg-card)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
  const button = (t, onClick) => (
    <button key={t.id} type="button" disabled={disabled} onClick={onClick} style={chip} className="rounded-lg border px-3 py-2 text-sm font-semibold">{t.w}</button>
  );
  return (
    <div className="space-y-2">
      <div style={{ borderColor: 'var(--accent-color)' }} className="flex min-h-[52px] flex-wrap gap-1.5 rounded-xl border border-dashed p-2">
        {picked.map((id) => button(tiles.find((t) => t.id === id), () => update(picked.filter((x) => x !== id))))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tiles.filter((t) => !picked.includes(t.id)).map((t) => button(t, () => update([...picked, t.id])))}
      </div>
    </div>
  );
}
