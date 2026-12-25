import { useState, useEffect } from 'react';
import { Volume2, X } from 'lucide-react';
import { getDailyQueue, reviewSRSCard } from '../utils/srs';
import { useSpeech } from '../hooks/useSpeech';
import { useKeys } from '../hooks/useKeys';
import { trackMission } from '../utils/habit';

const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const primary = { backgroundColor: 'var(--accent-color)', color: '#fff' };

// 3 tarjetas rápidas para vencer la pereza de empezar
export default function Warmup({ weak, markStudied, onClose, onGo }) {
  const { speak, stop } = useSpeech();
  const [cards, setCards] = useState(() => getDailyQueue(weak, 3));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [left, setLeft] = useState(60);
  const card = cards[i];

  useEffect(() => {
    if (!card) return undefined;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [!card]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => { stop(); onClose(); };
  const reveal = () => { if (card) { setShown(true); speak(card.en); } };
  const grade = (q) => {
    if (!card || !shown) return;
    stop();
    if (!card.repeat || q !== 'again') reviewSRSCard(card.en, q);
    if (!card.repeat) trackMission('review');
    if (q === 'again' && !card.repeat) setCards([...cards, { ...card, repeat: 1 }]);
    markStudied?.();
    setShown(false);
    setI(i + 1);
  };
  useKeys({ Space: reveal, 1: () => grade('again'), 2: () => grade('good'), Escape: close });

  return (
    <div role="dialog" aria-modal="true" aria-label="Calentamiento de 60 segundos" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }} className="w-full max-w-sm space-y-3 rounded-2xl p-4 animate-pop">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold">⚡ Calentamiento · {card ? `${i + 1} de ${cards.length}` : 'listo'}</p>
          <button type="button" onClick={close} aria-label="Cerrar calentamiento" className="p-2"><X className="h-4 w-4" /></button>
        </div>
        {card ? (
          <>
            <div style={soft} className="h-2 overflow-hidden rounded-full"><div style={{ ...primary, width: `${(left / 60) * 100}%` }} className="h-full transition-all" /></div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{left ? `${left} s` : 'Sin apuro: termina a tu ritmo.'}</p>
            {card.es ? <p className="text-lg font-bold">{card.es}</p> : (
              <button type="button" onClick={() => speak(card.en)} style={soft} className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold"><Volume2 className="h-4 w-4" /> Escuchar</button>
            )}
            {shown ? (
              <>
                <button type="button" onClick={() => speak(card.en)} className="block w-full text-left text-lg font-extrabold" style={{ color: 'var(--accent-color)' }}>{card.en} 🔊</button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => grade('again')} style={soft} className="min-h-[48px] rounded-xl text-sm font-bold">Otra vez</button>
                  <button type="button" onClick={() => grade('good')} style={primary} className="min-h-[48px] rounded-xl text-sm font-bold">La sabía</button>
                </div>
              </>
            ) : (
              <button type="button" onClick={reveal} style={primary} className="min-h-[48px] w-full rounded-xl text-sm font-bold">Ver respuesta</button>
            )}
          </>
        ) : (
          <>
            <p className="text-base font-bold">¡Listo! Lo más difícil era empezar. 👏</p>
            <button type="button" onClick={() => { close(); onGo('practice', 'drill'); }} style={primary} className="min-h-[48px] w-full rounded-xl text-sm font-bold">Seguir con 5 ejercicios</button>
            <button type="button" onClick={close} style={soft} className="min-h-[44px] w-full rounded-xl text-sm">Por hoy está bien</button>
          </>
        )}
      </div>
    </div>
  );
}
