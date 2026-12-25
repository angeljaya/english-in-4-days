// Compara lo que dijiste con la frase objetivo, palabra por palabra (LCS).
// Acepta contracciones, reducciones, números escritos y guiones.
const EXPAND = {
  "can't": 'can not', cannot: 'can not', "won't": 'will not', "let's": 'let us',
  gonna: 'going to', wanna: 'want to', gotta: 'got to', kinda: 'kind of', lemme: 'let me', gimme: 'give me', dunno: 'do not know',
  ok: 'okay',
};
const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

function expand(word) {
  if (EXPAND[word]) return EXPAND[word].split(' ');
  const w = word
    .replace(/n't$/, ' not')
    .replace(/'m$/, ' am')
    .replace(/'re$/, ' are')
    .replace(/'ve$/, ' have')
    .replace(/'ll$/, ' will')
    .replace(/'d$/, ' would')
    .replace(/^(he|she|it|that|there|what|where|who|how|here)'s$/, '$1 is')
    .replace(/'/g, '');
  return w.split(' ');
}

const small = (w) => { const i = SMALL.indexOf(w); return i >= 0 ? i : null; };

// Devuelve [{ v, from:[índices de palabra original] }]
function tokens(words) {
  const flat = [];
  words.forEach((raw, i) => {
    raw.toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/(\d),(\d)/g, '$1$2')
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .forEach((w) => expand(w).forEach((v) => flat.push({ v, from: [i] })));
  });
  const out = [];
  for (let k = 0; k < flat.length; k++) {
    let { v } = flat[k];
    const from = [...flat[k].from];
    let n = TENS[v] ?? small(v);
    if (n !== null && n !== undefined) {
      const take = (val) => { n = val; from.push(...flat[++k].from); };
      if (TENS[v] && small(flat[k + 1]?.v) > 0 && small(flat[k + 1].v) < 10) take(n + small(flat[k + 1].v));
      if (flat[k + 1]?.v === 'hundred') {
        take(n * 100);
        if (flat[k + 1]?.v === 'and') from.push(...flat[++k].from);
        const next = flat[k + 1]?.v;
        if (TENS[next]) {
          take(n + TENS[next]);
          if (small(flat[k + 1]?.v) > 0 && small(flat[k + 1].v) < 10) take(n + small(flat[k + 1].v));
        } else if (small(next) > 0) take(n + small(next));
      }
      v = String(n);
    }
    out.push({ v, from });
  }
  return out;
}

export function compareSpeech(target, spokenRaw) {
  const display = (target || '').split(/\s+/).filter(Boolean);
  const a = tokens(display);
  const b = tokens((spokenRaw || '').split(/\s+/));
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] = a[i].v === b[j].v ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ok = display.map(() => true);
  let i = 0;
  let j = 0;
  while (i < n) {
    if (j < m && a[i].v === b[j].v) { i++; j++; }
    else if (j < m && dp[i + 1][j] < dp[i][j + 1]) j++;
    else { a[i].from.forEach((k) => { ok[k] = false; }); i++; }
  }
  const words = display.map((word, k) => ({ word, ok: ok[k] }));
  const good = ok.filter(Boolean).length;
  return { words, score: display.length ? Math.round((good / display.length) * 100) : 0, heard: spokenRaw || '' };
}

// Consejos para sonidos difíciles para hispanohablantes (según las palabras que no se reconocieron)
const SOUND_TIPS = [
  { id: 'th', test: (w) => w.includes('th'), tip: 'TH: pon la punta de la lengua entre los dientes y sopla (think, this). No suena como T ni como D.' },
  { id: 'h', test: (w) => /^h/.test(w) && !/^(hour|honest|honor|honour|heir)/.test(w), tip: 'H: es solo un soplo suave, como al empañar un vidrio. No es la J fuerte del español.' },
  { id: 'j', test: (w) => /^j|dge|^g[ei]/.test(w) && !/^(get|give|gift|girl|gear)/.test(w), tip: 'J: suena como "dy" (job ≈ dyob). No como la J ni la Y del español.' },
  { id: 'v', test: (w) => w.includes('v'), tip: 'V: muerde suave el labio inferior con los dientes de arriba y haz vibrar. No es una B.' },
];

export function soundTips(words) {
  const failed = words.filter((w) => !w.ok).map((w) => w.word.toLowerCase().replace(/[^a-z']/g, ''));
  return SOUND_TIPS.map((t) => ({ id: t.id, tip: t.tip, words: failed.filter(t.test) })).filter((t) => t.words.length);
}

// compareSpeech + ritmo (palabras por minuto y pausas, ambos aproximados)
export function analyzeSpeech(target, heard, meta = {}) {
  const result = compareSpeech(target, heard);
  const count = (heard || '').split(/\s+/).filter(Boolean).length;
  const ms = meta.durationMs || 0;
  const wpm = count >= 4 && ms >= 1000 ? Math.round((count - 1) / (ms / 60000)) : null;
  const pace = !wpm ? '' : wpm < 80 ? 'Vas despacio: intenta unir las palabras.' : wpm > 170 ? 'Vas muy rápido: baja un poco para que se entienda.' : 'Buen ritmo.';
  return { ...result, wpm, pace, pauses: meta.pauses || 0, tips: soundTips(result.words) };
}
