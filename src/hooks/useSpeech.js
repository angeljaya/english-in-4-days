import { useState, useEffect, useRef, useCallback } from 'react';

/** Divide un texto en oraciones (compatible con Safari/iPhone antiguos). */
export function splitSentences(text = '') {
  const m = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g);
  return (m || []).map((s) => s.trim()).filter(Boolean);
}

const norm = (l = '') => l.replace('_', '-');

function pickRecorderType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac', 'audio/ogg'];
  return types.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

/**
 * Hook unificado:
 *  - Text-to-Speech con velocidad y acento (US/UK)
 *  - Shadowing (speakSequence con pausas) que SÍ se puede detener
 *  - Grabación de voz con MediaRecorder (compatible iPhone y Android)
 */
export function useSpeech() {
  const [rate, setRate] = useState(1.0);
  const [accent, setAccent] = useState('en-US');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [voices, setVoices] = useState([]);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const tokenRef = useRef(0); // para cancelar secuencias
  const audioUrlRef = useRef(null);

  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!hasTTS) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', load);
      window.speechSynthesis.cancel();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [hasTTS]);

  const pickVoice = useCallback(
    (lang) => {
      const exact = voices.filter((v) => norm(v.lang) === lang);
      const loose = voices.filter((v) => norm(v.lang).startsWith(lang.split('-')[0]));
      const pool = exact.length ? exact : loose;
      // preferimos voces de mejor calidad (Google / Enhanced / Premium) si existen
      return (
        pool.find((v) => /google|enhanced|premium|natural/i.test(v.name)) || pool[0] || null
      );
    },
    [voices]
  );

  const utter = useCallback(
    (text, options = {}) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = options.accent || accent;
      u.rate = options.rate ?? rate;
      const v = pickVoice(u.lang);
      if (v) u.voice = v;
      return u;
    },
    [accent, rate, pickVoice]
  );

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if (hasTTS) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [hasTTS]);

  const speakSequence = useCallback(
    async (sentences = [], options = {}) => {
      if (!hasTTS || !sentences.length) return;
      window.speechSynthesis.cancel();
      const myToken = ++tokenRef.current;
      setIsSpeaking(true);
      for (let i = 0; i < sentences.length; i++) {
        if (myToken !== tokenRef.current) return;
        await new Promise((resolve) => {
          const u = utter(sentences[i], options);
          u.onend = resolve;
          u.onerror = resolve;
          window.speechSynthesis.speak(u);
        });
        if (myToken !== tokenRef.current) return;
        await new Promise((r) => setTimeout(r, options.pauseMs ?? 1000));
      }
      if (myToken === tokenRef.current) setIsSpeaking(false);
    },
    [hasTTS, utter]
  );

  const speak = useCallback(
    (text, options = {}) => {
      if (!text || !hasTTS) return;
      // Textos largos: se leen por oraciones (evita el corte de ~15 s de Chrome/Android)
      if (text.length > 160) {
        speakSequence(splitSentences(text), { ...options, pauseMs: 120 });
        return;
      }
      window.speechSynthesis.cancel();
      tokenRef.current += 1;
      const u = utter(text, options);
      u.onstart = () => setIsSpeaking(true);
      u.onend = () => setIsSpeaking(false);
      u.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(u);
    },
    [hasTTS, utter, speakSequence]
  );

  const clearAudio = useCallback(() => {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
    setAudioURL(null);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        alert('Tu navegador no permite grabar audio. Prueba con Chrome o Safari actualizado.');
        return;
      }
      stop();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickRecorderType();
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || mimeType || 'audio/webm' });
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioURL(url);
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
    } catch (err) {
      console.error('Mic error', err);
      alert('No se pudo acceder al micrófono. Revisa los permisos del navegador.');
    }
  }, [stop]);

  const stopRecording = useCallback(() => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state === 'recording') mr.stop();
    setIsRecording(false);
  }, []);

  return {
    speak, speakSequence, stop, isSpeaking, rate, setRate, accent, setAccent, voices,
    startRecording, stopRecording, isRecording, audioURL, clearAudio,
  };
}
