import rawSynonyms from '@/data/synonyms.json';

const SYNONYM_MAP = rawSynonyms as Record<string, string[]>;

/**
 * High-value overrides for everyday words where thesaurus frequency
 * might surface an idiom or secondary sense instead of the cleanest match.
 */
const CURATED_OVERRIDES: Record<string, string[]> = {
  dog: ['canine', 'hound', 'puppy'],
  cat: ['feline', 'kitty', 'tabby'],
  music: ['melody', 'tune', 'song'],
  coffee: ['espresso', 'java', 'latte'],
  tree: ['oak', 'pine', 'timber'],
  happy: ['joyful', 'cheerful', 'glad'],
  sad: ['sorrowful', 'unhappy', 'gloomy'],
  phone: ['mobile', 'smartphone', 'telephone'],
  book: ['novel', 'volume', 'paperback'],
  friend: ['companion', 'pal', 'ally'],
  water: ['liquid', 'aqua', 'stream'],
  fire: ['flame', 'blaze', 'inferno'],
  sun: ['sunshine', 'daylight', 'star'],
  moon: ['lunar', 'crescent', 'satellite'],
  love: ['affection', 'passion', 'devotion'],
  fear: ['dread', 'terror', 'panic'],
  king: ['monarch', 'ruler', 'sovereign'],
  queen: ['monarch', 'empress', 'royalty'],
  food: ['cuisine', 'meal', 'nourishment'],
  sleep: ['slumber', 'nap', 'rest'],
  time: ['hour', 'moment', 'era'],
  red: ['crimson', 'scarlet', 'ruby'],
  blue: ['azure', 'cobalt', 'navy'],
  green: ['emerald', 'jade', 'olive'],
  yellow: ['golden', 'amber', 'lemon'],
  black: ['ebony', 'obsidian', 'onyx'],
  white: ['ivory', 'pearl', 'snow'],
};

function cleanWord(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .trim();
}

function lookupLocal(word: string): string[] | null {
  if (CURATED_OVERRIDES[word]) return CURATED_OVERRIDES[word];
  if (SYNONYM_MAP[word]) return SYNONYM_MAP[word];

  // Basic inflection stripping fallback
  const stems: string[] = [];
  if (word.endsWith('ies') && word.length > 4) stems.push(word.slice(0, -3) + 'y');
  if (word.endsWith('es') && word.length > 3) stems.push(word.slice(0, -2));
  if (word.endsWith('s') && word.length > 3) stems.push(word.slice(0, -1));
  if (word.endsWith('ing') && word.length > 5) {
    stems.push(word.slice(0, -3));
    stems.push(word.slice(0, -3) + 'e');
  }
  if (word.endsWith('ed') && word.length > 4) {
    stems.push(word.slice(0, -2));
    stems.push(word.slice(0, -1));
  }
  if (word.endsWith('ly') && word.length > 4) stems.push(word.slice(0, -2));

  for (const stem of stems) {
    if (CURATED_OVERRIDES[stem]) return CURATED_OVERRIDES[stem];
    if (SYNONYM_MAP[stem]) return SYNONYM_MAP[stem];
  }
  return null;
}

/**
 * Finds the most natural synonym for a spoken word or short phrase.
 * Checks our bundled 10,400+ word curated dictionary first (0 ms),
 * and optionally falls back to Datamuse if the word is uncommon.
 */
export async function findNaturalSynonym(rawTarget: string): Promise<{
  original: string;
  synonym: string;
  candidates: string[];
  source: 'local' | 'datamuse' | 'fallback';
}> {
  const cleaned = cleanWord(rawTarget);
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  // If multiple words were captured between triggers, use the last meaningful word
  const target = tokens[tokens.length - 1] || cleaned;

  if (!target) {
    return { original: rawTarget, synonym: rawTarget, candidates: [], source: 'fallback' };
  }

  const local = lookupLocal(target);
  if (local && local.length > 0) {
    return {
      original: target,
      synonym: local[0],
      candidates: local,
      source: 'local',
    };
  }

  // Fast online fallback (650ms timeout) for rare/proper words
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 650);
    const res = await fetch(
      `https://api.datamuse.com/words?rel_syn=${encodeURIComponent(target)}&max=5`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Array<{ word: string }>;
      const valid = data
        .map((d) => d.word.toLowerCase().trim())
        .filter((w) => w !== target && /^[a-z]+$/.test(w));
      if (valid.length > 0) {
        return {
          original: target,
          synonym: valid[0],
          candidates: valid,
          source: 'datamuse',
        };
      }
    }
  } catch {
    // Ignore network/timeout errors and fall through
  }

  return {
    original: target,
    synonym: target,
    candidates: [],
    source: 'fallback',
  };
}

/**
 * Watches a live transcript for `<startWord> <captured...> <endWord>`.
 * Returns the captured text between the two trigger words, or null if not yet complete.
 */
export function extractBetweenTriggers(
  transcript: string,
  startWord: string,
  endWord: string
): string | null {
  const normTranscript = cleanWord(transcript);
  const normStart = cleanWord(startWord).split(/\s+/)[0];
  const normEnd = cleanWord(endWord).split(/\s+/)[0];

  if (!normTranscript || !normStart || !normEnd) return null;

  const words = normTranscript.split(/\s+/).filter(Boolean);
  if (words.length < 3) return null;

  // Scan from the latest startWord forward to the first matching endWord after it
  let startIdx = -1;
  for (let i = words.length - 1; i >= 0; i--) {
    if (words[i] === normStart) {
      // Make sure there's an endWord after this startWord
      const endIdx = words.indexOf(normEnd, i + 2);
      if (endIdx !== -1) {
        startIdx = i;
        const captured = words.slice(startIdx + 1, endIdx).join(' ').trim();
        if (captured) return captured;
      }
    }
  }

  return null;
}

/**
 * Checks if the start trigger word has been heard without an end trigger yet
 * (useful for subtle performer status feedback).
 */
export function hasPendingStartTrigger(
  transcript: string,
  startWord: string,
  endWord: string
): boolean {
  const words = cleanWord(transcript).split(/\s+/).filter(Boolean);
  const normStart = cleanWord(startWord).split(/\s+/)[0];
  const normEnd = cleanWord(endWord).split(/\s+/)[0];
  if (!normStart || !normEnd) return false;

  const lastStart = words.lastIndexOf(normStart);
  if (lastStart === -1) return false;
  const endAfter = words.indexOf(normEnd, lastStart + 1);
  return endAfter === -1;
}

export const DICTIONARY_WORD_COUNT = Object.keys(SYNONYM_MAP).length;
