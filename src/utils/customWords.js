const KEY = 'e4d_custom_words_v1';

export function autoPhonetic(w) {
  if (!w) return '';
  return w.toLowerCase().trim()
    .replace(/tion\b/g, 'shon').replace(/sion\b/g, 'zhon')
    .replace(/igh/g, 'ai').replace(/ph/g, 'f').replace(/th/g, 'z')
    .replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/ai|ay/g, 'ei')
    .replace(/ow|ou/g, 'au').replace(/e\b/g, '');
}

export const getCustomWords = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
};

export const saveCustomWord = ({ en, es, day = 'day1' }) => {
  const item = { id: `cw_${Date.now()}`, en: en.trim(), es: es.trim(), phonetic: autoPhonetic(en), day };
  localStorage.setItem(KEY, JSON.stringify([item, ...getCustomWords()]));
  window.dispatchEvent(new Event('e4d-custom-words-updated'));
  return item;
};

export const deleteCustomWord = (id) => {
  localStorage.setItem(KEY, JSON.stringify(getCustomWords().filter(w => w.id !== id)));
  window.dispatchEvent(new Event('e4d-custom-words-updated'));
};
