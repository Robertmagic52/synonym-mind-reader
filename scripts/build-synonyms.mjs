import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const subtlex = require('subtlex-word-frequencies');
const thesaurus = require('thesaurus');
const moby = require('moby');

// Build frequency rank map (higher count = more common/natural spoken word)
const freqMap = new Map();
for (const entry of subtlex) {
  const w = String(entry.word || '').toLowerCase().trim();
  const count = Number(entry.count || 0);
  if (/^[a-z]{3,16}$/.test(w) && count > 0) {
    const prev = freqMap.get(w) || 0;
    if (count > prev) freqMap.set(w, count);
  }
}

// Sort words by spoken frequency descending
const rankedWords = Array.from(freqMap.entries())
  .sort((a, b) => b[1] - a[1])
  .map(([w]) => w);

// Keep top 15,000 common English words as candidate targets & synonyms
const topWords = rankedWords.slice(0, 15000);
const commonSet = new Set(rankedWords.slice(0, 10000));

// Exclude slang, profanity, and ultra-generic words that produce awkward mentalism reveals
const BLOCKED_SYNONYMS = new Set([
  'coke', 'blow', 'crank', 'dope', 'weed', 'meth', 'shit', 'fuck', 'damn', 'hell', 'ass',
  'bitch', 'bastard', 'crap', 'dick', 'cock', 'pussy', 'slut', 'whore', 'dame', 'chick',
  'skirt', 'doll', 'boo', 'frank', 'heel', 'potter', 'rascal', 'trash', 'cheat', 'person',
  'someone', 'somebody', 'human', 'individual', 'thing', 'stuff', 'lots', 'tons', 'dozens',
  'scores', 'loads', 'much', 'many', 'very', 'good', 'bad', 'make', 'made', 'take', 'took',
  'give', 'gave', 'have', 'been', 'being', 'this', 'that', 'with', 'from', 'into', 'over',
  'under', 'down', 'back', 'just', 'only', 'even', 'also', 'well', 'more', 'most', 'some',
  'such', 'each', 'both', 'here', 'there', 'when', 'where', 'what', 'which', 'while',
  'dough', 'scratch', 'bread', 'sugar', 'medicine', 'punishment', 'penalty', 'fiddle',
  'sully', 'corrupt', 'spend', 'pass', 'don', 'lid', 'fix', 'hot', 'word', 'hold', 'run',
  'fall', 'move', 'land', 'earth', 'ground', 'bank', 'field', 'plate', 'case', 'scale',
  'part', 'office', 'position', 'place', 'state', 'county', 'ward', 'period', 'check',
  'follow', 'see', 'take', 'prepare', 'develop', 'train', 'school', 'act', 'actor', 'player',
]);

// Helper to get clean single-word candidates from thesaurus and moby
function getRawSynonyms(word) {
  const thList = thesaurus.find(word) || [];
  const thClean = [];
  for (const raw of thList) {
    const w = raw.toLowerCase().trim();
    if (
      w !== word &&
      !BLOCKED_SYNONYMS.has(w) &&
      /^[a-z]{3,14}$/.test(w) &&
      !w.includes(word) &&
      !word.includes(w)
    ) {
      thClean.push(w);
    }
  }

  // Only use moby if thesaurus has fewer than 3 natural candidates
  const mobyClean = [];
  if (thClean.length < 3) {
    const mList = moby.search(word) || [];
    for (const raw of mList) {
      const w = raw.toLowerCase().trim();
      if (
        w !== word &&
        !BLOCKED_SYNONYMS.has(w) &&
        /^[a-z]{3,14}$/.test(w) &&
        !w.includes(word) &&
        !word.includes(w)
      ) {
        mobyClean.push(w);
      }
    }
  }

  return { thClean, mobyClean };
}

// Precompute thesaurus sets for mutual-synonym scoring
const thCache = new Map();
function getThSet(word) {
  if (thCache.has(word)) return thCache.get(word);
  const s = new Set((thesaurus.find(word) || []).map((x) => x.toLowerCase().trim()));
  thCache.set(word, s);
  return s;
}

const dict = {};
let count = 0;

for (const word of topWords) {
  const { thClean, mobyClean } = getRawSynonyms(word);
  const wordThSet = getThSet(word);

  const scored = new Map();

  const scoreCandidate = (cand, sourceWeight) => {
    if (!commonSet.has(cand)) return;
    const freq = freqMap.get(cand) || 1;
    const candThSet = getThSet(cand);
    const mutual = candThSet.has(word) ? 5.0 : 1.0;

    // Count how many synonyms word and cand share (true synonyms cluster tightly)
    let overlap = 0;
    for (const s of wordThSet) {
      if (candThSet.has(s)) overlap++;
    }
    const clusterBoost = 1 + Math.min(overlap, 10) * 0.45;

    // Avoid ultra-generic top-300 stop-like words dominating over descriptive synonyms
    const freqScore = Math.min(Math.log10(freq + 10), 4.2);
    const rankScore = freqScore * mutual * clusterBoost * sourceWeight;
    const prev = scored.get(cand) || 0;
    if (rankScore > prev) scored.set(cand, rankScore);
  };

  // Thesaurus entries get higher weight than Moby
  thClean.forEach((c, idx) => {
    // Earlier thesaurus entries are closer in sense
    const posBoost = Math.max(0.5, 1.5 - idx * 0.04);
    scoreCandidate(c, 3.0 * posBoost);
  });

  mobyClean.forEach((c) => {
    scoreCandidate(c, 0.8);
  });

  if (scored.size > 0) {
    const best = Array.from(scored.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([w]) => w);

    if (best.length > 0) {
      dict[word] = best;
      count++;
    }
  }
}

const outDir = path.join(process.cwd(), 'src', 'data');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'synonyms.json');
fs.writeFileSync(outPath, JSON.stringify(dict));

const sizeKB = Math.round(fs.statSync(outPath).size / 1024);
console.log(`Built ${count} words into src/data/synonyms.json (${sizeKB} KB)`);

const samples = ['happy', 'car', 'dog', 'house', 'ocean', 'money', 'phone', 'music', 'dream', 'coffee', 'book', 'tree', 'sad', 'fast', 'bright', 'friend'];
for (const s of samples) {
  console.log(`  ${s} -> ${(dict[s] || []).join(', ')}`);
}
