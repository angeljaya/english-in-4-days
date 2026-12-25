// Guía de pronunciación para hispanohablantes, generada a partir del diccionario CMU
import dict from '../data/phonetics.json';

export function phonetic(text) {
  const words = String(text || '').toLowerCase().replace(/[’‘]/g, "'").match(/[a-z]+(?:'[a-z]+)*/g) || [];
  // Solo se muestra si conocemos TODAS las palabras: mejor nada que una guía equivocada
  if (!words.length || words.length > 12 || !words.every((w) => dict[w])) return '';
  return words.map((w) => dict[w]).join(' ');
}
