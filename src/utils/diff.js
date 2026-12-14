// Compara lo que dijiste con la frase objetivo, palabra por palabra (LCS).
const clean = (s = '') =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

// Variantes equivalentes que el reconocimiento de voz suele escribir distinto
const eq = (a, b) => {
  if (a === b) return true;
  const strip = (w) => w.replace(/'/g, '');
  return strip(a) === strip(b);
};

// El reconocimiento escribe "don't" o "do not" indistintamente: lo igualamos al estilo de la frase objetivo
function matchStyle(target, spoken) {
  const hasContr = /n['’]t\b/i.test(target);
  let t = (spoken || '').replace(/[’‘]/g, "'");
  if (hasContr) {
    return t
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bwill not\b/gi, "won't")
      .replace(/\b(do|does|did|is|are|was|were|has|have|had|would|could|should|must|can) not\b/gi, "$1n't");
  }
  return t
    .replace(/\bcan't\b/gi, 'can not')
    .replace(/\bwon't\b/gi, 'will not')
    .replace(/\b(\w+)n't\b/gi, '$1 not');
}

export function compareSpeech(target, spokenRaw) {
  const spoken = matchStyle(target, spokenRaw);
  const t = (target || '').replace(/[’‘]/g, "'").split(/\s+/).filter(Boolean);
  const tw = t.map((w) => clean(w).join(''));
  const sw = clean(spoken);
  const n = tw.length;
  const m = sw.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = eq(tw[i], sw[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = new Array(n).fill(false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (eq(tw[i], sw[j])) {
      ok[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const words = t.map((w, k) => ({ word: w, ok: ok[k] }));
  const good = ok.filter(Boolean).length;
  return { words, score: n ? Math.round((good / n) * 100) : 0, heard: spokenRaw || '' };
}
