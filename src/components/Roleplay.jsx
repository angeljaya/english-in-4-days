import { useState, useEffect, useRef } from 'react';
import { Mic, Square, Volume2, RotateCcw, ArrowLeft } from 'lucide-react';
import { roleplays } from '../data/roleplays';
import { useSpeech } from '../hooks/useSpeech';
import { useRecognition } from '../hooks/useRecognition';
import { useKeys } from '../hooks/useKeys';
import { compareSpeech } from '../utils/diff';
import { trackMission } from '../utils/habit';
import { useNoMic } from '../utils/noMic';
import { readJSON, writeJSON } from '../utils/storage';
import { useBack } from '../utils/back';

const soft = { backgroundColor: 'var(--surface-soft)', color: 'var(--text-main)', borderColor: 'var(--border-subtle)' };
const primary = { backgroundColor: 'var(--accent-color)', color: '#fff' };
const card = { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-subtle)' };
const similarity = (a, b) => (compareSpeech(a, b).score + compareSpeech(b, a).score) / 2;

export default function Roleplay({ markStudied }) {
  const { speak, stop, recogLang } = useSpeech();
  const noMic = useNoMic();
  const rec = useRecognition(recogLang);
  const typing = noMic || !rec.supported;
  const [story, setStory] = useState(null);
  const [nodeId, setNodeId] = useState('');
  const [turns, setTurns] = useState([]);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const end = useRef(null);
  const node = story?.nodes[nodeId];
  const finished = node && !node.options.length;
  const score = turns.length ? Math.round((turns.reduce((a, t) => a + t.q, 0) / (turns.length * 2)) * 100) : 0;

  useEffect(() => { if (turns.length) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [turns]);
  useEffect(() => { if (noMic) rec.cancel(); }, [noMic]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const leave = () => { rec.cancel(); stop(); setStory(null); };
  useBack(!!story, leave);

  const open = (s) => { rec.cancel(); setStory(s); setNodeId(s.start); setTurns([]); setText(''); setMsg(''); speak(s.nodes[s.start].npc); };

  const choose = (opt, voiced) => {
    const next = story.nodes[opt.next];
    const all = [...turns, { npc: node.npc, ...opt }];
    // Si la respuesta fue floja, la mejor opción entra a tu repaso diario
    const better = node.options.reduce((a, b) => (b.q > a.q ? b : a));
    if (opt.q < 2 && better.q > opt.q) {
      const list = readJSON('e4d_reinforce_v1', []).filter((x) => x.en !== better.en);
      writeJSON('e4d_reinforce_v1', [{ en: better.en, es: better.es }, ...list].slice(0, 60));
    }
    rec.cancel();
    setTurns(all);
    setNodeId(opt.next);
    setText('');
    setMsg('');
    markStudied?.();
    if (voiced || typing) trackMission('speak');
    speak(next.npc);
    if (!next.options.length) {
      const saved = readJSON('e4d_roleplay_v1', {});
      const pct = Math.round((all.reduce((a, t) => a + t.q, 0) / (all.length * 2)) * 100);
      writeJSON('e4d_roleplay_v1', { ...saved, [story.id]: { best: Math.max(saved[story.id]?.best || 0, pct), times: (saved[story.id]?.times || 0) + 1 } });
    }
  };

  // Elige la respuesta más parecida a lo que dijo o escribió
  const answer = (said, voiced) => {
    if (!said.trim()) return;
    const best = node.options.map((o) => ({ o, s: similarity(o.en, said) })).sort((a, b) => b.s - a.s)[0];
    if (best.s >= 55) choose(best.o, voiced);
    else setMsg(`No reconocí esa respuesta: “${said}”. Usa una de las frases de abajo.`);
  };
  const talk = () => {
    if (rec.listening) return rec.stop();
    stop();
    setMsg('');
    rec.start((heard) => heard && answer(heard, true));
  };
  const pick = (k) => node?.options[k] && choose(node.options[k], false);
  useKeys({ 1: () => pick(0), 2: () => pick(1), 3: () => pick(2) });

  if (!story) {
    const saved = readJSON('e4d_roleplay_v1', {});
    return (
      <div className="space-y-2 animate-fade">
        <p className="text-sm font-semibold">Elige una conversación. La historia cambia según lo que respondas.</p>
        {roleplays.map((s) => (
          <button key={s.id} type="button" onClick={() => open(s)} style={card} className="w-full rounded-2xl border p-4 text-left">
            <span className="block text-base font-bold">{s.title}</span>
            <span className="metric text-xs" style={{ color: 'var(--text-muted)' }}>{saved[s.id] ? `Mejor resultado: ${saved[s.id].best}%` : 'Sin practicar todavía'}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade">
      <button type="button" onClick={leave} className="flex items-center gap-1 text-xs font-semibold"><ArrowLeft className="h-4 w-4" /> {story.title}</button>
      <div aria-live="polite" className="space-y-2">
        {turns.map((t, k) => (
          <div key={k} className="space-y-1">
            <p style={soft} className="mr-8 rounded-2xl border p-3 text-sm">{t.npc}</p>
            <p style={primary} className="ml-8 rounded-2xl p-3 text-sm">{t.en}</p>
            {t.tip && <p className="ml-8 text-xs" style={{ color: 'var(--text-muted)' }}>💡 {t.tip}</p>}
          </div>
        ))}
        <button type="button" onClick={() => speak(node.npc)} style={soft} className="w-full rounded-2xl border p-3 text-left animate-fade">
          <span className="flex items-start gap-2 text-sm font-bold"><Volume2 className="h-4 w-4 flex-shrink-0" /> {node.npc}</span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{node.npcEs}</span>
        </button>
      </div>
      <div ref={end} />
      {finished ? (
        <div style={card} className="space-y-2 rounded-2xl border p-4 text-center">
          <p className="text-lg font-extrabold">🎉 Conversación completa · {score}%</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{score >= 80 ? 'Respuestas muy naturales.' : 'Revisa los consejos y prueba otro camino.'}</p>
          <button type="button" onClick={() => open(story)} style={primary} className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"><RotateCcw className="h-4 w-4" /> Repetir</button>
        </div>
      ) : (
        <div style={card} className="space-y-2 rounded-2xl border p-3">
          {typing ? (
            <form onSubmit={(e) => { e.preventDefault(); answer(text, false); }} className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Tu respuesta en inglés" placeholder="Escribe tu respuesta…" style={soft} className="min-w-0 flex-1 rounded-xl border px-3 text-sm" />
              <button type="submit" style={primary} className="min-h-[44px] rounded-xl px-4 text-sm font-bold">Enviar</button>
            </form>
          ) : (
            <button type="button" onClick={talk} style={rec.listening ? { backgroundColor: '#e11d48', color: '#fff' } : primary} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl text-sm font-bold">
              {rec.listening ? <><Square className="h-4 w-4" /> Terminar</> : <><Mic className="h-4 w-4" /> Responder hablando</>}
            </button>
          )}
          {rec.listening && <p className="text-xs">{rec.transcript || 'Escuchando…'}</p>}
          {(msg || rec.error) && <p role="alert" className="text-xs text-rose-500">{msg || rec.error}</p>}
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{typing ? 'Toca o escribe una respuesta:' : 'Puedes decir:'}</p>
          {node.options.map((o, k) => (
            <button key={o.en} type="button" onClick={() => choose(o, false)} style={soft} className="w-full rounded-xl border p-3 text-left">
              <span className="block text-sm font-semibold">{o.en}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{o.es}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
