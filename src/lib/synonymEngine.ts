import rawSynonyms from '@/data/synonyms.json';

const SYNONYM_MAP = rawSynonyms as Record<string, string[]>;

/**
 * Curated high-frequency overrides for common spectator words (concrete nouns,
 * animals, nature, food, objects, colors, emotions, places, professions) so
 * every classic mentalism choice hits a natural, unmistakable synonym.
 */
const CURATED_OVERRIDES: Record<string, string[]> = {
  // Animals
  dog: ['canine', 'hound', 'puppy'],
  cat: ['feline', 'kitty', 'tabby'],
  bird: ['avian', 'sparrow', 'songbird'],
  horse: ['stallion', 'steed', 'equine'],
  tiger: ['panther', 'feline', 'bengal'],
  lion: ['panther', 'feline', 'mane'],
  elephant: ['mammoth', 'pachyderm', 'tusk'],
  monkey: ['primate', 'chimp', 'ape'],
  shark: ['predator', 'jaws', 'fin'],
  eagle: ['hawk', 'falcon', 'raptor'],
  bear: ['grizzly', 'bruin', 'cub'],
  wolf: ['coyote', 'hound', 'canine'],
  fish: ['trout', 'salmon', 'aquatic'],
  snake: ['serpent', 'viper', 'cobra'],
  rabbit: ['bunny', 'hare', 'cottontail'],
  mouse: ['rodent', 'hamster', 'rat'],
  cow: ['cattle', 'bovine', 'calf'],
  pig: ['hog', 'boar', 'swine'],
  duck: ['mallard', 'waterfowl', 'drake'],
  chicken: ['poultry', 'hen', 'rooster'],
  whale: ['orca', 'cetacean', 'leviathan'],
  dolphin: ['porpoise', 'orca', 'cetacean'],
  butterfly: ['monarch', 'moth', 'caterpillar'],
  spider: ['arachnid', 'tarantula', 'web'],
  // Nature & Weather
  ocean: ['sea', 'pacific', 'marine'],
  river: ['stream', 'creek', 'brook'],
  lake: ['pond', 'lagoon', 'reservoir'],
  mountain: ['summit', 'peak', 'ridge'],
  tree: ['oak', 'timber', 'pine'],
  flower: ['blossom', 'bloom', 'petal'],
  rose: ['blossom', 'petal', 'tulip'],
  grass: ['lawn', 'turf', 'meadow'],
  forest: ['woods', 'woodland', 'jungle'],
  beach: ['shore', 'coastline', 'sand'],
  island: ['isle', 'atoll', 'archipelago'],
  desert: ['dunes', 'sahara', 'oasis'],
  sun: ['sunshine', 'daylight', 'solar'],
  moon: ['lunar', 'crescent', 'eclipse'],
  star: ['constellation', 'cosmos', 'comet'],
  sky: ['heavens', 'atmosphere', 'horizon'],
  cloud: ['mist', 'fog', 'vapor'],
  rain: ['downpour', 'drizzle', 'shower'],
  snow: ['blizzard', 'frost', 'snowfall'],
  storm: ['tempest', 'thunderstorm', 'gale'],
  wind: ['breeze', 'gust', 'gale'],
  fire: ['flame', 'blaze', 'ember'],
  water: ['aqua', 'liquid', 'stream'],
  ice: ['frost', 'glacier', 'frozen'],
  rock: ['boulder', 'stone', 'pebble'],
  // Food & Drink
  apple: ['orchard', 'pear', 'cider'],
  banana: ['plantain', 'tropical', 'fruit'],
  orange: ['citrus', 'tangerine', 'mandarin'],
  pizza: ['flatbread', 'pepperoni', 'marinara'],
  burger: ['cheeseburger', 'patty', 'sandwich'],
  coffee: ['espresso', 'java', 'latte'],
  tea: ['chai', 'herbal', 'matcha'],
  chocolate: ['cocoa', 'fudge', 'truffle'],
  cake: ['pastry', 'cupcake', 'dessert'],
  bread: ['loaf', 'baguette', 'sourdough'],
  cheese: ['cheddar', 'brie', 'dairy'],
  milk: ['dairy', 'cream', 'latte'],
  wine: ['vintage', 'merlot', 'cabernet'],
  beer: ['ale', 'lager', 'brew'],
  food: ['cuisine', 'meal', 'feast'],
  candy: ['sweets', 'confection', 'caramel'],
  // Everyday Objects & Tech
  car: ['automobile', 'vehicle', 'sedan'],
  truck: ['pickup', 'freight', 'vehicle'],
  bike: ['bicycle', 'cycling', 'pedal'],
  plane: ['aircraft', 'jet', 'airplane'],
  train: ['railway', 'locomotive', 'express'],
  boat: ['vessel', 'yacht', 'sailboat'],
  ship: ['vessel', 'cruiser', 'liner'],
  phone: ['smartphone', 'mobile', 'telephone'],
  computer: ['laptop', 'desktop', 'workstation'],
  laptop: ['notebook', 'computer', 'macbook'],
  watch: ['timepiece', 'wristwatch', 'chronograph'],
  clock: ['timepiece', 'chronometer', 'dial'],
  chair: ['seat', 'armchair', 'stool'],
  table: ['desk', 'counter', 'dining'],
  fridge: ['refrigerator', 'freezer', 'cooler'],
  refrigerator: ['fridge', 'freezer', 'cooler'],
  oven: ['stove', 'furnace', 'range'],
  microwave: ['oven', 'appliance', 'toaster'],
  lamp: ['lantern', 'light', 'sconce'],
  pillow: ['cushion', 'bolster', 'headrest'],
  blanket: ['quilt', 'comforter', 'duvet'],
  towel: ['washcloth', 'linen', 'bath'],
  soap: ['shampoo', 'lather', 'cleanser'],
  bed: ['mattress', 'cot', 'bunk'],
  couch: ['sofa', 'loveseat', 'sectional'],
  door: ['entrance', 'doorway', 'gate'],
  window: ['pane', 'casement', 'skylight'],
  glass: ['crystal', 'tumbler', 'goblet'],
  cup: ['mug', 'tumbler', 'chalice'],
  mirror: ['reflection', 'lookingglass', 'vanity'],
  book: ['novel', 'volume', 'paperback'],
  pen: ['fountain', 'ballpoint', 'marker'],
  pencil: ['graphite', 'sketch', 'crayon'],
  key: ['keychain', 'latch', 'lock'],
  ring: ['band', 'jewel', 'signet'],
  diamond: ['gemstone', 'jewel', 'crystal'],
  gold: ['bullion', 'gilded', 'karat'],
  silver: ['sterling', 'metallic', 'platinum'],
  money: ['currency', 'wealth', 'cash'],
  wallet: ['billfold', 'purse', 'pouch'],
  bag: ['tote', 'satchel', 'backpack'],
  shoe: ['sneaker', 'footwear', 'boot'],
  hat: ['cap', 'fedora', 'beanie'],
  shirt: ['blouse', 'tee', 'pullover'],
  jacket: ['coat', 'parka', 'blazer'],
  glasses: ['spectacles', 'eyewear', 'frames'],
  camera: ['lens', 'shutter', 'photograph'],
  guitar: ['acoustic', 'strings', 'chord'],
  piano: ['keyboard', 'grand', 'ivory'],
  music: ['melody', 'tune', 'harmony'],
  song: ['melody', 'ballad', 'anthem'],
  movie: ['film', 'cinema', 'picture'],
  game: ['match', 'contest', 'pastime'],
  card: ['ace', 'deck', 'playing'],
  // Places & Buildings
  house: ['home', 'residence', 'cottage'],
  home: ['residence', 'dwelling', 'household'],
  city: ['metropolis', 'downtown', 'urban'],
  town: ['village', 'borough', 'municipality'],
  school: ['academy', 'campus', 'classroom'],
  castle: ['palace', 'fortress', 'citadel'],
  bridge: ['overpass', 'viaduct', 'archway'],
  park: ['garden', 'meadow', 'plaza'],
  store: ['shop', 'boutique', 'market'],
  hotel: ['resort', 'inn', 'lodge'],
  church: ['chapel', 'cathedral', 'sanctuary'],
  hospital: ['clinic', 'infirmary', 'medical'],
  office: ['workplace', 'studio', 'bureau'],
  room: ['chamber', 'suite', 'quarters'],
  kitchen: ['pantry', 'galley', 'culinary'],
  // People & Roles
  friend: ['companion', 'pal', 'ally'],
  family: ['relatives', 'kin', 'household'],
  mother: ['mom', 'mama', 'matriarch'],
  father: ['dad', 'papa', 'patriarch'],
  doctor: ['physician', 'medic', 'surgeon'],
  teacher: ['instructor', 'educator', 'mentor'],
  king: ['monarch', 'sovereign', 'ruler'],
  queen: ['empress', 'monarch', 'royalty'],
  baby: ['infant', 'newborn', 'toddler'],
  child: ['kid', 'youth', 'youngster'],
  // Emotions, Concepts & Adjectives
  happy: ['joyful', 'cheerful', 'glad'],
  sad: ['sorrowful', 'unhappy', 'gloomy'],
  angry: ['furious', 'irate', 'livid'],
  love: ['affection', 'devotion', 'passion'],
  fear: ['dread', 'terror', 'panic'],
  hope: ['optimism', 'aspiration', 'faith'],
  dream: ['vision', 'fantasy', 'imagination'],
  peace: ['serenity', 'harmony', 'tranquility'],
  power: ['strength', 'might', 'authority'],
  magic: ['illusion', 'sorcery', 'enchantment'],
  mind: ['intellect', 'psyche', 'thought'],
  heart: ['soul', 'pulse', 'spirit'],
  time: ['moment', 'hour', 'era'],
  sleep: ['slumber', 'nap', 'rest'],
  fast: ['quick', 'swift', 'rapid'],
  slow: ['gradual', 'leisurely', 'unhurried'],
  big: ['large', 'massive', 'enormous'],
  small: ['tiny', 'petite', 'miniature'],
  bright: ['radiant', 'luminous', 'brilliant'],
  dark: ['dim', 'shadowy', 'gloomy'],
  cold: ['chilly', 'frigid', 'icy'],
  hot: ['warm', 'scorching', 'fiery'],
  // Seasons & Colors
  winter: ['frost', 'december', 'snowfall'],
  summer: ['sunshine', 'solstice', 'august'],
  spring: ['blossom', 'vernal', 'april'],
  autumn: ['fall', 'harvest', 'october'],
  red: ['crimson', 'scarlet', 'ruby'],
  blue: ['azure', 'cobalt', 'navy'],
  green: ['emerald', 'jade', 'olive'],
  yellow: ['golden', 'amber', 'lemon'],
  purple: ['violet', 'lavender', 'plum'],
  pink: ['rose', 'magenta', 'blush'],
  black: ['ebony', 'obsidian', 'onyx'],
  white: ['ivory', 'pearl', 'alabaster'],
  brown: ['chestnut', 'mahogany', 'amber'],
  gray: ['slate', 'charcoal', 'ash'],
  grey: ['slate', 'charcoal', 'ash'],
};

const FILLER_WORDS = new Set([
  'uh', 'um', 'umm', 'er', 'ah', 'like', 'a', 'an', 'the', 'my', 'your', 'our',
  'word', 'is', 'its', 'it', 'of', 'maybe', 'probably', 'just', 'actually',
  'think', 'thinking', 'about', 'say', 'saying', 'choose', 'chose', 'picked',
]);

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
 * Checks curated overrides + bundled 10,397-word dictionary first (0 ms),
 * and falls back to Datamuse (rel_syn, then ml) for uncommon words.
 */
export async function findNaturalSynonym(rawTarget: string): Promise<{
  original: string;
  synonym: string;
  candidates: string[];
  source: 'local' | 'datamuse' | 'fallback';
}> {
  const cleaned = cleanWord(rawTarget);
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const meaningful = tokens.filter((t) => !FILLER_WORDS.has(t));
  // Use the last meaningful word if spectator spoke a short phrase ("uh an elephant")
  const target =
    meaningful[meaningful.length - 1] || tokens[tokens.length - 1] || cleaned;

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

  // Fast online fallback (650ms timeout): try strict synonyms first, then semantic "means like"
  for (const param of ['rel_syn', 'ml'] as const) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 650);
      const res = await fetch(
        `https://api.datamuse.com/words?${param}=${encodeURIComponent(target)}&max=6`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as Array<{ word: string }>;
        const valid = data
          .map((d) => d.word.toLowerCase().trim())
          .filter(
            (w) =>
              w !== target &&
              /^[a-z]{3,14}$/.test(w) &&
              !w.includes(target) &&
              !target.includes(w)
          );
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
  for (let i = words.length - 1; i >= 0; i--) {
    if (words[i] === normStart) {
      const endIdx = words.indexOf(normEnd, i + 2);
      if (endIdx !== -1) {
        const captured = words.slice(i + 1, endIdx).join(' ').trim();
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

export const DICTIONARY_WORD_COUNT =
  Object.keys(SYNONYM_MAP).length + Object.keys(CURATED_OVERRIDES).length;
