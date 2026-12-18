// Top-10 word frequency: byte scan over latin1 text, Map counting,
// bounded top-10 selection (count desc, word asc). Stdlib only.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });

for (const name of readdirSync(inDir)) {
  if (!name.endsWith('.in')) continue;
  const text = readFileSync(inDir + '/' + name, 'latin1');
  const counts = new Map();
  // Single pass: a word is a maximal run of a-z; every other byte separates.
  const n = text.length;
  let start = -1;
  for (let i = 0; i <= n; i++) {
    const c = i < n ? text.charCodeAt(i) : 32;
    if (c >= 97 && c <= 122) {
      if (start < 0) start = i;
    } else if (start >= 0) {
      const w = text.slice(start, i);
      counts.set(w, (counts.get(w) || 0) + 1);
      start = -1;
    }
  }
  const top = [];
  for (const [w, c] of counts) {
    if (top.length === 10) {
      const last = top[9];
      if (c < last[1] || (c === last[1] && w > last[0])) continue;
    }
    let pos = top.length;
    while (pos > 0) {
      const p = top[pos - 1];
      if (p[1] > c || (p[1] === c && p[0] < w)) break;
      pos--;
    }
    top.splice(pos, 0, [w, c]);
    if (top.length > 10) top.length = 10;
  }
  let out = '';
  for (const [w, c] of top) out += w + ' ' + c + '\n';
  writeFileSync(outDir + '/' + name.slice(0, -3) + '.out', out);
}
