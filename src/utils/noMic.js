// Modo "No puedo hablar ahora": se recuerda solo por hoy, para no quedarse sin practicar la voz
import { useSyncExternalStore } from 'react';
import { dateKey } from './study';

const KEY = 'e4d_no_mic_v1';
const subs = new Set();
const get = () => {
  try { return localStorage.getItem(KEY) === dateKey(); } catch { return false; }
};
export function setNoMic(on) {
  try { on ? localStorage.setItem(KEY, dateKey()) : localStorage.removeItem(KEY); } catch {}
  subs.forEach((f) => f());
}
export const useNoMic = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get);
