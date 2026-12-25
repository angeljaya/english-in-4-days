import { MicOff } from 'lucide-react';
import { useNoMic, setNoMic } from '../utils/noMic';

export default function NoMicToggle() {
  const on = useNoMic();
  return (
    <button type="button" onClick={() => setNoMic(!on)} aria-pressed={on}
      style={on ? { backgroundColor: 'var(--accent-color)', color: '#fff', borderColor: 'var(--accent-color)' } : { backgroundColor: 'var(--surface-soft)', color: 'var(--text-muted)', borderColor: 'var(--border-subtle)' }}
      className="flex w-full items-center justify-center gap-2 rounded-xl border py-2 text-xs font-semibold">
      <MicOff className="h-4 w-4" /> {on ? 'Sin micrófono por hoy · tocar para activar' : 'No puedo hablar ahora'}
    </button>
  );
}
