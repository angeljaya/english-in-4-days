import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useSyncExternalStore,
} from "react";

// Un solo reproductor para toda la app: nunca suenan dos voces a la vez.
const API = "https://english-voice-api.onrender.com";
const PREF_KEY = "e4d_speech_prefs_v1";
const ACCENTS = ["en-US", "en-US-female", "en-GB", "es", "es-male"];
const cache = new Map();

const readPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY)) || {};
  } catch {
    return {};
  }
};
const saved = readPrefs();
let state = {
  accent: ACCENTS.includes(saved.accent) ? saved.accent : "en-US",
  rate: typeof saved.rate === "number" ? saved.rate : 0.95,
  speaking: false,
  source: null, // 'server' | 'device'
};
const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const getState = () => state;
const setState = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const savePrefs = () => {
  try {
    localStorage.setItem(
      PREF_KEY,
      JSON.stringify({ accent: state.accent, rate: state.rate }),
    );
  } catch {}
};

// Idioma que EVALÚA el micrófono: siempre inglés, aunque la voz elegida sea en español
export const recognitionLang = (accent) =>
  accent === "en-GB" ? "en-GB" : "en-US";

export function splitSentences(text) {
  if (!text) return [];
  return (
    String(text)
      .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|vs|etc|e\.g|i\.e)\./gi, (m) =>
        m.replace(/\./g, "§"),
      )
      .match(/[^.!?\n]+[.!?]*["”]?/g)
      ?.map((s) => s.replace(/§/g, ".").trim())
      .filter(Boolean) || []
  );
}

export function cleanTextForTTS(text) {
  if (!text) return "";
  return String(text)
    .replace(/^[A-Za-z]\s*[\u00b7\u2022\-]\s+/, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\[your name\]/gi, "your name")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/[\u2600-\u27BF\uE000-\uF8FF]|[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "")
    .replace(/[*_~`#]/g, "")
    .replace(/\bvs\./gi, "versus")
    .replace(/\s+/g, " ")
    .trim();
}

let token = 0; // cada stop() o nueva lectura invalida lo anterior
let controller = null;
let finishCurrent = null;
let serverDownUntil = 0;
let audioEl = null;
const getAudio = () => (audioEl ||= new Audio());
const synth = () =>
  typeof window !== "undefined" ? window.speechSynthesis : null;

export function stopSpeaking() {
  token += 1;
  controller?.abort();
  controller = null;
  if (audioEl) {
    audioEl.onended = audioEl.onerror = null;
    audioEl.pause();
  }
  synth()?.cancel();
  finishCurrent?.();
  finishCurrent = null;
  setState({ speaking: false });
}

function deviceSpeak(text, my, rate) {
  return new Promise((resolve) => {
    const s = synth();
    if (!s || my !== token) return resolve();
    const lang = recognitionLang(state.accent);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    const voices = s.getVoices();
    const norm = (v) => v.lang.replace("_", "-");
    const voice =
      voices.find((v) => norm(v) === lang) ||
      voices.find((v) => norm(v).startsWith("en"));
    if (voice) u.voice = voice;
    let timer;
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    u.onend = u.onerror = done;
    finishCurrent = done;
    timer = setTimeout(done, 4000 + (text.length * 110) / rate); // algunos navegadores no avisan el final
    setState({ source: "device" });
    s.speak(u);
  });
}

async function fetchVoice(text, rate) {
  const key = `${state.accent}|${rate}|${text}`;
  if (cache.has(key)) return cache.get(key);
  const ctl = new AbortController();
  controller = ctl;
  const timeout = setTimeout(() => ctl.abort(), 15000);
  try {
    const params = new URLSearchParams({
      text,
      lang: state.accent,
      rate: String(rate),
    });
    const res = await fetch(`${API}/tts?${params.toString()}`, {
      method: "GET",
      signal: ctl.signal,
    });
    if (!res.ok) throw new Error("tts");
    const blob = await res.blob();
    if (cache.size > 80) cache.delete(cache.keys().next().value);
    cache.set(key, blob);
    return blob;
  } finally {
    clearTimeout(timeout);
  }
}

async function playOne(raw, my, rate = state.rate) {
  const text = cleanTextForTTS(raw);
  if (!text || my !== token) return;
  // Si el servidor falló hace poco, se usa la voz del celular al instante (importante en iPhone)
  if (!navigator.onLine || Date.now() < serverDownUntil)
    return deviceSpeak(text, my, rate);
  let blob;
  try {
    blob = await fetchVoice(text, rate);
  } catch {
    if (my !== token) return;
    serverDownUntil = Date.now() + 60000;
    return deviceSpeak(text, my, rate);
  }
  if (my !== token) return;
  const url = URL.createObjectURL(blob);
  const audio = getAudio();
  const ok = await new Promise((resolve) => {
    finishCurrent = () => resolve(true);
    audio.onended = () => resolve(true);
    audio.onerror = () => resolve(false);
    audio.src = url;
    setState({ source: "server" });
    audio.play().catch(() => resolve(false));
  });
  URL.revokeObjectURL(url);
  if (!ok && my === token) await deviceSpeak(text, my, rate);
}

async function run(list, pauseMs, onEnd, { rate, onItem } = {}) {
  stopSpeaking();
  const my = token;
  setState({ speaking: true });
  for (let i = 0; i < list.length; i++) {
    onItem?.(i);
    await playOne(list[i], my, rate);
    if (my !== token) return;
    if (pauseMs && i < list.length - 1)
      await new Promise((r) => setTimeout(r, pauseMs));
    if (my !== token) return;
  }
  setState({ speaking: false });
  onEnd?.();
}

// rate opcional: cambia la velocidad solo para esta lectura, sin tocar la preferencia guardada
export const speak = (text, onEnd, options) => run([text], 0, onEnd, options);
export const speakSequence = (
  list,
  { pauseMs = 1200, onEnd, rate, onItem } = {},
) => run((list || []).filter(Boolean), pauseMs, onEnd, { rate, onItem });
const setAccent = (accent) => {
  stopSpeaking();
  setState({ accent });
  savePrefs();
};
const setRate = (rate) => {
  setState({ rate: Number(rate) });
  savePrefs();
};

const wakeServer = () => {
  fetch(`${API}/`, { mode: "no-cors", cache: "no-store" }).catch(() => {});
};

if (typeof window !== "undefined") {
  // iPhone solo permite sonar si el audio se "desbloquea" con el primer toque
  const unlock = () => {
    const a = getAudio();
    a.src =
      "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
    a.play().catch(() => {});
    if (synth()) synth().speak(new SpeechSynthesisUtterance(""));
  };
  window.addEventListener("pointerdown", unlock, { once: true, capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopSpeaking();
    } else if (document.visibilityState === "visible") {
      wakeServer();
    }
  });
  synth()?.getVoices();
  wakeServer();
}

export function useSpeech() {
  const s = useSyncExternalStore(subscribe, getState, getState);
  return {
    speak,
    speakSequence,
    stop: stopSpeaking,
    isSpeaking: s.speaking,
    source: s.source,
    accent: s.accent,
    setAccent,
    rate: s.rate,
    setRate,
    recogLang: recognitionLang(s.accent),
  };
}

// Grabadora de "Mi voz". El micrófono se apaga al detener, al salir o al ocultar la app.
export function useRecorder() {
  const [isRecording, setRecording] = useState(false);
  const [audioURL, setURL] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef(null);
  const busyRef = useRef(false);
  const aliveRef = useRef(true);

  const stopRecording = useCallback(() => {
    if (recRef.current?.state === "recording") recRef.current.stop();
    setRecording(false);
  }, []);

  const startRecording = useCallback(async () => {
    if (busyRef.current || recRef.current?.state === "recording") return;
    busyRef.current = true;
    setError("");
    stopSpeaking();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!aliveRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const type = ["audio/webm", "audio/mp4"].find((t) =>
        window.MediaRecorder.isTypeSupported?.(t),
      );
      const rec = new MediaRecorder(
        stream,
        type ? { mimeType: type } : undefined,
      );
      const chunks = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (aliveRef.current && chunks.length)
          setURL(
            URL.createObjectURL(
              new Blob(chunks, { type: rec.mimeType || type }),
            ),
          );
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setError(
        "No se pudo usar el micrófono. Revisa los permisos del navegador.",
      );
    } finally {
      busyRef.current = false;
    }
  }, []);

  const clearAudio = useCallback(() => setURL(""), []);
  useEffect(
    () => () => {
      if (audioURL) URL.revokeObjectURL(audioURL);
    },
    [audioURL],
  );
  useEffect(() => {
    aliveRef.current = true;
    const hide = () => {
      if (document.hidden) stopRecording();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      aliveRef.current = false;
      document.removeEventListener("visibilitychange", hide);
      if (recRef.current?.state === "recording") recRef.current.stop();
    };
  }, [stopRecording]);

  return {
    isRecording,
    audioURL,
    error,
    startRecording,
    stopRecording,
    clearAudio,
  };
}
