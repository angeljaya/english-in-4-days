import { useState, useRef, useCallback, useEffect } from 'react';
import { stopSpeaking } from './useSpeech';

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const ERRORS = {
  'not-allowed': 'Permiso de micrófono denegado. Actívalo en los permisos del navegador.',
  'service-not-allowed': 'El navegador no permite el reconocimiento de voz aquí.',
  'no-speech': 'No te escuché. Acércate al micrófono e inténtalo otra vez.',
  'audio-capture': 'No encuentro un micrófono disponible.',
  network: 'Necesitas internet para evaluar tu pronunciación.',
  'language-not-supported': 'Tu navegador no soporta el reconocimiento en inglés.',
};

const SILENCE_MS = 2500; // pausa permitida antes de dar la frase por terminada
const MAX_MS = 45000;
const PAUSE_MS = 1200; // hueco entre resultados que se cuenta como pausa

/**
 * Reconocimiento de voz del navegador. Sigue escuchando tras una pausa corta.
 * Es una guía de pronunciación, no una calificación exacta.
 */
export function useRecognition(lang = 'en-US') {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const session = useRef(null);

  const finish = (s) => {
    if (s.done) return;
    s.done = true;
    clearTimeout(s.silence);
    clearTimeout(s.max);
    if (session.current === s) {
      session.current = null;
      setListening(false);
    }
    s.onDone?.(s.text.trim(), { durationMs: s.first ? s.last - s.first : 0, pauses: s.pauses });
  };

  const stop = useCallback(() => {
    const s = session.current;
    if (!s) return;
    s.stopping = true;
    try { s.rec.stop(); } catch { finish(s); }
  }, []);

  const cancel = useCallback(() => {
    const s = session.current;
    if (!s) return;
    s.onDone = null;
    s.stopping = true;
    finish(s);
    try { s.rec.abort(); } catch {}
  }, []);

  const start = useCallback(
    (onDone) => {
      if (!SR) return;
      cancel();
      stopSpeaking();
      setError('');
      setTranscript('');
      const s = { text: '', onDone, stopping: false, done: false, first: 0, last: 0, pauses: 0 };
      const listen = () => {
        const rec = new SR();
        s.rec = rec;
        let segment = '';
        rec.lang = lang;
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        rec.onresult = (e) => {
          if (s.done) return;
          clearTimeout(s.silence);
          const now = Date.now();
          if (!s.first) s.first = now;
          else if (now - s.last > PAUSE_MS) s.pauses += 1;
          s.last = now;
          let final = '';
          let interim = '';
          for (let i = 0; i < e.results.length; i++) {
            const r = e.results[i];
            if (r.isFinal) final += `${r[0].transcript} `;
            else interim += r[0].transcript;
          }
          segment = final || interim;
          setTranscript(`${s.text} ${final}${interim}`.replace(/\s+/g, ' ').trim());
        };
        rec.onerror = (e) => {
          if (e.error === 'aborted') return;
          if (e.error === 'no-speech' && s.text) return;
          s.stopping = true;
          setError(ERRORS[e.error] || `Error de reconocimiento (${e.error}).`);
        };
        rec.onend = () => {
          if (s.done) return;
          s.text = `${s.text} ${segment}`.replace(/\s+/g, ' ').trim();
          if (s.stopping || !segment) return finish(s);
          try {
            listen();
            s.silence = setTimeout(stop, SILENCE_MS);
          } catch {
            finish(s);
          }
        };
        rec.start();
      };
      try {
        session.current = s;
        listen();
        s.max = setTimeout(stop, MAX_MS);
        setListening(true);
      } catch {
        session.current = null;
        setError('No se pudo iniciar el micrófono. Inténtalo de nuevo.');
      }
    },
    [lang, cancel, stop]
  );

  useEffect(() => {
    const hide = () => { if (document.hidden) cancel(); };
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      cancel();
    };
  }, [cancel]);

  return { supported: !!SR, listening, transcript, error, start, stop, cancel, setTranscript };
}
