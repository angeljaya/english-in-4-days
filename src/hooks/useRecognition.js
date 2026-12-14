import { useState, useRef, useCallback, useEffect } from 'react';

const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const ERRORS = {
  'not-allowed': 'Permiso de micrófono denegado. Actívalo en los permisos del navegador.',
  'service-not-allowed': 'El navegador no permite el reconocimiento de voz aquí.',
  'no-speech': 'No te escuché. Acércate al micrófono e inténtalo otra vez.',
  'audio-capture': 'No encuentro un micrófono disponible.',
  network: 'Necesitas internet para evaluar tu pronunciación.',
  'language-not-supported': 'Tu navegador no soporta el reconocimiento en inglés.',
};

/**
 * Reconocimiento de voz (Chrome/Android). Devuelve lo que "entendió" el navegador.
 * Es una guía de pronunciación, no una calificación exacta.
 */
export function useRecognition(lang = 'en-US') {
  const supported = !!SR;
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const recRef = useRef(null);
  const finalRef = useRef('');
  const onEndRef = useRef(null);

  useEffect(
    () => () => {
      try {
        recRef.current?.abort();
      } catch {}
    },
    []
  );

  const start = useCallback(
    (onDone) => {
      if (!SR) return;
      try {
        recRef.current?.abort();
      } catch {}
      setError('');
      setTranscript('');
      finalRef.current = '';
      onEndRef.current = onDone || null;
      const rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalRef.current += `${r[0].transcript} `;
          else interim += r[0].transcript;
        }
        setTranscript((finalRef.current + interim).trim());
      };
      rec.onerror = (e) => {
        if (e.error !== 'aborted') setError(ERRORS[e.error] || `Error de reconocimiento (${e.error}).`);
      };
      rec.onend = () => {
        setListening(false);
        const text = finalRef.current.trim();
        const cb = onEndRef.current;
        onEndRef.current = null;
        cb?.(text);
      };
      try {
        rec.start();
        recRef.current = rec;
        setListening(true);
      } catch {
        setError('No se pudo iniciar el micrófono. Inténtalo de nuevo.');
      }
    },
    [lang]
  );

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {}
  }, []);

  const cancel = useCallback(() => {
    onEndRef.current = null;
    try {
      recRef.current?.abort();
    } catch {}
    setListening(false);
  }, []);

  return { supported, listening, transcript, error, start, stop, cancel, setTranscript };
}
