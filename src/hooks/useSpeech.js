export function splitSentences(text) {
  if (!text) return [];
  return text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
}

﻿import { useState, useRef, useCallback } from 'react';

const TTS_API = 'https://english-voice-api.onrender.com/tts';

export function useSpeech() {
  const [rate, setRate] = useState(1.0);
  const [accent, setAccent] = useState('en-US');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef(null);
  const cancelSeqRef = useRef(false);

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
    u.rate = customRate || rate;
    u.onend = () => { setIsSpeaking(false); onEnd?.(); };
    u.onerror = () => { setIsSpeaking(false); onEnd?.(); };
    window.speechSynthesis.speak(u);
  }, [accent, rate]);

  const speak = useCallback((text, opts = {}) => {
    if (!text || !text.trim()) return;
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

  return { rate, setRate, accent, setAccent, isSpeaking, speak, speakSequence, stop };
}
