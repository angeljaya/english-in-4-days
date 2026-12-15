import { useState, useRef, useCallback, useEffect } from 'react';

export function splitSentences(text) {
  if (!text || typeof text !== 'string') return [];
  return (text.match(/[^.!?\n]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);
}

export function cleanTextForTTS(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/[\u2192\u2190\u2194\u21D2\u21D0\u2022\u00B7\u25AA\u25AB\u2605\u2606\u2713\u2714\u2715\u2716]/g, ' ')
    .replace(/\(([^)]*)\)/g, ' $1 ')
    .replace(/\[([^\]]*)\]/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/[\u2014\u2013]+/g, ', ')
    .replace(/["\u00AB\u00BB\u201C\u201D*_#`~]/g, '')
    .replace(/([?.!,]){2,}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}


const TTS_API = 'https://english-voice-api.onrender.com/tts';

export function useSpeech() {
  const [rate, setRate] = useState(1.0);
  const [accent, setAccent] = useState('en-US');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const cancelSeqRef = useRef(false);
  const voicesRef = useRef([]);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const load = () => { voicesRef.current = synth.getVoices(); };
    load();
    synth.addEventListener('voiceschanged', load);
    return () => synth.removeEventListener('voiceschanged', load);
  }, []);

  const stop = useCallback(() => {
    cancelSeqRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, []);

  const fallbackSpeak = useCallback((text, customLang, customRate, onEnd) => {
    if (!window.speechSynthesis) { onEnd?.(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = customLang || accent;
    const v = voicesRef.current.find(x => x.lang === u.lang) || voicesRef.current.find(x => x.lang && x.lang.startsWith('en'));
    if (v) u.voice = v;
    u.rate = customRate || rate;
    u.onend = () => { setIsSpeaking(false); onEnd?.(); };
    u.onerror = () => { setIsSpeaking(false); onEnd?.(); };
    window.speechSynthesis.speak(u);
  }, [accent, rate]);

  const speak = useCallback((text, opts = {}) => {
    if (typeof opts === 'number') opts = { rate: opts };
    text = cleanTextForTTS(text);
    if (!text) return;
    const targetLang = opts.lang || accent;
    const targetRate = opts.rate || rate;

    if (audioRef.current) {
      audioRef.current.pause();
    }
    window.speechSynthesis?.cancel();
    setIsSpeaking(true);

    const url = `${TTS_API}?text=${encodeURIComponent(text)}&lang=${encodeURIComponent(targetLang)}&rate=${targetRate}`;
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.onended = () => {
      setIsSpeaking(false);
      opts.onEnd?.();
    };
    audio.onerror = () => {
      fallbackSpeak(text, targetLang, targetRate, opts.onEnd);
    };

    audio.play().catch(() => {
      fallbackSpeak(text, targetLang, targetRate, opts.onEnd);
    });
  }, [accent, rate, fallbackSpeak]);

  const speakSequence = useCallback((items, pauseMs = 900) => {
    if (!items || !items.length) return;
    stop();
    cancelSeqRef.current = false;
    let idx = 0;

    const next = () => {
      if (cancelSeqRef.current || idx >= items.length) {
        setIsSpeaking(false);
        return;
      }
      const currentText = items[idx++];
      speak(currentText, {
        onEnd: () => {
          if (!cancelSeqRef.current && idx < items.length) {
            setTimeout(next, pauseMs);
          } else {
            setIsSpeaking(false);
          }
        },
      });
    };
    next();
  }, [speak, stop]);

  
  // --- Grabación de voz con MediaRecorder ---
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  const clearAudio = useCallback(() => {
    if (audioURL) URL.revokeObjectURL(audioURL);
    setAudioURL(null);
  }, [audioURL]);

  const startRecording = useCallback(async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Tu navegador bloqueó el micrófono. Abre la app en http://localhost:5173 (no por IP 192.168...) para usar el micrófono.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      recorderRef.current = mr;

      mr.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioURL(prev => { if (prev) URL.revokeObjectURL(prev); return url; });
        stream.getTracks().forEach(t => t.stop());
      };

      mr.start();
      setIsRecording(true);
    } catch (err) {
      alert('No se pudo acceder al micrófono. Verifica permisos o entra por http://localhost:5173.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  return {
    startRecording,
    stopRecording,
    isRecording,
    audioURL,
    clearAudio, rate, setRate, accent, setAccent, isSpeaking, speak, speakSequence, stop };
}
