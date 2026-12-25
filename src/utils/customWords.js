import { phonetic } from './phonetic';

const KEY = 'e4d_custom_words_v1';

export const getCustomWords = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

export const saveCustomWord = ({ en, es, day = 'day1' }) => {
  const item = { id: `cw_${Date.now()}`, en: en.trim(), es: es.trim(), phonetic: phonetic(en), day };
  localStorage.setItem(KEY, JSON.stringify([item, ...getCustomWords()]));
  window.dispatchEvent(new Event('e4d-custom-words-updated'));
  return item;
};

export const deleteCustomWord = (id) => {
  localStorage.setItem(KEY, JSON.stringify(getCustomWords().filter(w => w.id !== id)));
  window.dispatchEvent(new Event('e4d-custom-words-updated'));
};
