import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates src/shared/data/wordFreq.json from a tab-separated word count file.
 * Each entry maps lowercase alphabetic word -> Math.round(log10(freq_per_5M) * 1000).
 * Usage: node scripts/build-freq-table.mjs [input_path] [limit]
 */
const inputPath =
  process.argv[2] ??
  '/Users/drew/.gemini/antigravity/brain/7252d374-c909-4537-a413-0d379c74deff/scratch/count_1w.txt';
const limit = Number(process.argv[3] ?? 40000);

const raw = fs.readFileSync(inputPath, 'utf8');
const lines = raw.trim().split('\n');

let totalTokens = 0;
const entries = [];

for (const line of lines) {
  const [word, countStr] = line.split('\t');
  const count = Number(countStr);
  if (!Number.isFinite(count) || count <= 0) continue;
  totalTokens += count;
  if (/^[a-z]{1,22}$/.test(word)) {
    entries.push([word, count]);
  }
}

const top = entries.slice(0, limit);
const table = {};
let minScaled = Infinity;

for (const [word, count] of top) {
  const per5M = (count / totalTokens) * 5_000_000;
  // Clamp floor at log10(0.05) = -1.301 so very rare tokens remain well-behaved
  const logFreq = Math.log10(Math.max(per5M, 0.05));
  const scaled = Math.round(logFreq * 1000);
  table[word] = scaled;
  if (scaled < minScaled) minScaled = scaled;
}

const outDir = path.resolve(process.cwd(), 'src/shared/data');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'wordFreq.json');
fs.writeFileSync(outPath, JSON.stringify({ totalTokens, limit: top.length, oovScaled: minScaled - 250, words: table }));

console.log(`Generated ${outPath}: ${top.length} words, oovScaled=${minScaled - 250} (log10=${((minScaled - 250) / 1000).toFixed(3)}), size=${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);
