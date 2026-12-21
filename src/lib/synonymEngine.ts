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
  flapjack: ['pancake', 'waffle', 'crepe'],
  pancake: ['waffle', 'flapjack', 'crepe'],
  waffle: ['pancake', 'crepe', 'toast'],
  donut: ['pastry', 'bagel', 'muffin'],
  doughnut: ['pastry', 'bagel', 'muffin'],
  bagel: ['muffin', 'croissant', 'roll'],
  muffin: ['cupcake', 'scone', 'pastry'],
  cookie: ['biscuit', 'brownie', 'pastry'],
  brownie: ['fudge', 'cookie', 'cake'],
  sandwich: ['sub', 'panini', 'wrap'],
  taco: ['burrito', 'quesadilla', 'nachos'],
  pasta: ['spaghetti', 'noodles', 'macaroni'],
  steak: ['beef', 'filet', 'ribeye'],
  salad: ['greens', 'lettuce', 'coleslaw'],
  soup: ['broth', 'stew', 'chowder'],
  popcorn: ['snack', 'kernels', 'chips'],
  pretzel: ['cracker', 'snack', 'breadstick'],
  soda: ['cola', 'pop', 'sparkling'],
  juice: ['cider', 'nectar', 'lemonade'],
  // Everyday Objects & Tech (noun/object senses prioritized)
  remote: ['controller', 'clicker', 'transmitter'],
  controller: ['remote', 'gamepad', 'joystick'],
  light: ['lamp', 'lantern', 'bulb'],
  fan: ['blower', 'ventilator', 'turbine'],
  bat: ['club', 'racket', 'mammal'],
  bowl: ['dish', 'basin', 'tureen'],
  brush: ['comb', 'bristle', 'broom'],
  nail: ['bolt', 'screw', 'spike'],
  saw: ['blade', 'handsaw', 'cutter'],
  iron: ['steel', 'press', 'skillet'],
  match: ['lighter', 'tinder', 'spark'],
  stamp: ['postage', 'seal', 'emblem'],
  ruler: ['yardstick', 'measure', 'straightedge'],
  scale: ['balance', 'weight', 'gauge'],
  tie: ['necktie', 'cravat', 'bowtie'],
  mug: ['cup', 'tumbler', 'stein'],
  can: ['tin', 'canister', 'container'],
  sink: ['basin', 'faucet', 'drain'],
  jam: ['jelly', 'marmalade', 'preserves'],
  toast: ['bread', 'crouton', 'bagel'],
  chips: ['crisps', 'fries', 'pretzels'],
  gum: ['mint', 'taffy', 'candy'],
  clip: ['clasp', 'fastener', 'pin'],
  tape: ['adhesive', 'ribbon', 'strip'],
  glue: ['adhesive', 'paste', 'cement'],
  box: ['carton', 'crate', 'container'],
  cord: ['cable', 'wire', 'rope'],
  charger: ['adapter', 'cable', 'plug'],
  speaker: ['stereo', 'amplifier', 'woofer'],
  headphones: ['earbuds', 'earphones', 'headset'],
  earbuds: ['headphones', 'earphones', 'airpods'],
  screen: ['monitor', 'display', 'panel'],
  keyboard: ['keypad', 'typewriter', 'keys'],
  bottle: ['flask', 'canteen', 'jug'],
  spoon: ['ladle', 'utensil', 'scoop'],
  fork: ['utensil', 'prong', 'cutlery'],
  knife: ['blade', 'dagger', 'cleaver'],
  plate: ['platter', 'dish', 'saucer'],
  pan: ['skillet', 'pot', 'wok'],
  pot: ['kettle', 'cauldron', 'saucepan'],
  bucket: ['pail', 'tub', 'barrel'],
  broom: ['sweeper', 'mop', 'brush'],
  mop: ['sponge', 'broom', 'swab'],
  rug: ['carpet', 'mat', 'tapestry'],
  curtain: ['drape', 'blind', 'shade'],
  shelf: ['rack', 'ledge', 'bookcase'],
  drawer: ['cabinet', 'chest', 'dresser'],
  candle: ['taper', 'lantern', 'wax'],
  battery: ['cell', 'charger', 'power'],
  magnet: ['compass', 'lodestone', 'iron'],
  coin: ['quarter', 'token', 'penny'],
  umbrella: ['parasol', 'canopy', 'raincoat'],
  backpack: ['knapsack', 'satchel', 'rucksack'],
  suitcase: ['luggage', 'trunk', 'briefcase'],
  purse: ['handbag', 'clutch', 'satchel'],
  belt: ['strap', 'buckle', 'sash'],
  sock: ['stocking', 'hosiery', 'footwear'],
  glove: ['mitten', 'gauntlet', 'mitt'],
  scarf: ['shawl', 'wrap', 'muffler'],
  pants: ['trousers', 'jeans', 'slacks'],
  jeans: ['denim', 'trousers', 'pants'],
  dress: ['gown', 'frock', 'garment'],
  coat: ['jacket', 'overcoat', 'parka'],
  ball: ['sphere', 'orb', 'globe'],
  dice: ['cube', 'domino', 'die'],
  violin: ['fiddle', 'cello', 'viola'],
  drum: ['percussion', 'snare', 'timpani'],
  flute: ['piccolo', 'woodwind', 'recorder'],
  trumpet: ['horn', 'cornet', 'bugle'],
  saxophone: ['horn', 'woodwind', 'clarinet'],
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
  'uh', 'um', 'umm', 'er', 'ah', 'oh', 'wow', 'whoa', 'woah', 'yeah', 'yes', 'yep', 'no',
  'ok', 'okay', 'alright', 'cool', 'nice', 'great', 'right', 'well', 'so', 'really',
  'like', 'a', 'an', 'the', 'my', 'your', 'our', 'that', 'this', 'very',
  'word', 'is', 'was', 'its', 'it', 'of', 'maybe', 'probably', 'just', 'actually',
  'think', 'thinking', 'about', 'say', 'saying', 'said', 'choose', 'chose', 'picked',
]);

function cleanWord(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\ball\s+right\b/g, 'alright')
    .replace(/\bokay\b/g, 'ok')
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
  // Use the FIRST meaningful word after the start trigger (ignoring fillers like "a", "uh", "wow")
  const target = meaningful[0] || tokens[0] || cleaned;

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

  // Fast online fallback (650ms timeout): prefer common everyday noun synonyms (md=pf)
  for (const param of ['rel_syn', 'ml'] as const) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 650);
      const res = await fetch(
        `https://api.datamuse.com/words?${param}=${encodeURIComponent(target)}&md=pf&max=15`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as Array<{ word: string; tags?: string[] }>;
        const getFreq = (tags?: string[]) => {
          const fTag = tags?.find((t) => t.startsWith('f:'));
          return fTag ? parseFloat(fTag.slice(2)) || 0 : 0;
        };
        const cleanEntries = data.filter((d) => {
          const w = d.word.toLowerCase().trim();
          return (
            w !== target &&
            /^[a-z]{3,14}$/.test(w) &&
            !w.includes(target) &&
            !target.includes(w)
          );
        });
        // Sort by noun first, then highest spoken/written frequency (kills obscure words like "battercake")
        cleanEntries.sort((a, b) => {
          const aNoun = a.tags?.includes('n') ? 1 : 0;
          const bNoun = b.tags?.includes('n') ? 1 : 0;
          if (aNoun !== bNoun) return bNoun - aNoun;
          return getFreq(b.tags) - getFreq(a.tags);
        });
        const valid = Array.from(
          new Set(cleanEntries.map((d) => d.word.toLowerCase().trim()))
        ).slice(0, 5);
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

function findSubsequenceIndex(
  haystack: string[],
  needle: string[],
  fromIndex = 0
): number {
  if (needle.length === 0 || haystack.length < needle.length) return -1;
  outer: for (let i = fromIndex; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return i;
  }
  return -1;
}

/**
 * Single-trigger mode: watches for `<objectWord> <triggerPhrase>` and grabs the
 * meaningful object word immediately BEFORE the trigger word (skipping filler words).
 */
export function extractBeforeTrigger(
  transcript: string,
  endWord: string
): string | null {
  const words = cleanWord(transcript).split(/\s+/).filter(Boolean);
  const endTokens = cleanWord(endWord).split(/\s+/).filter(Boolean);
  if (!words.length || !endTokens.length) return null;

  // Find the latest occurrence of endTokens that has at least 1 word before it
  for (let i = words.length - endTokens.length; i >= 1; i--) {
    let matchesEnd = true;
    for (let j = 0; j < endTokens.length; j++) {
      if (words[i + j] !== endTokens[j]) {
        matchesEnd = false;
        break;
      }
    }
    if (!matchesEnd) continue;

    // Walk backwards from right before the trigger to grab the object word
    for (let k = i - 1; k >= 0; k--) {
      const candidate = words[k];
      if (!FILLER_WORDS.has(candidate) && candidate.length >= 2) {
        return candidate;
      }
    }
  }
  return null;
}

/**
 * Watches a live transcript for `<startPhrase> <captured...> <endPhrase>`.
 * Supports both single-word and multi-word start/end triggers.
 */
export function extractBetweenTriggers(
  transcript: string,
  startWord: string,
  endWord: string
): string | null {
  const words = cleanWord(transcript).split(/\s+/).filter(Boolean);
  const startTokens = cleanWord(startWord).split(/\s+/).filter(Boolean);
  const endTokens = cleanWord(endWord).split(/\s+/).filter(Boolean);

  if (!words.length || !startTokens.length || !endTokens.length) return null;

  // Scan from the latest startTokens occurrence forward to the first matching endTokens after it
  for (let i = words.length - startTokens.length; i >= 0; i--) {
    let matchesStart = true;
    for (let j = 0; j < startTokens.length; j++) {
      if (words[i + j] !== startTokens[j]) {
        matchesStart = false;
        break;
      }
    }
    if (!matchesStart) continue;

    const afterStart = i + startTokens.length;
    // Require at least 1 word between start and end
    const endIdx = findSubsequenceIndex(words, endTokens, afterStart + 1);
    if (endIdx !== -1) {
      const captured = words.slice(afterStart, endIdx).join(' ').trim();
      if (captured) return captured;
    }
  }

  return null;
}

/**
 * Checks if the start trigger phrase has been heard without an end trigger yet.
 */
export function hasPendingStartTrigger(
  transcript: string,
  startWord: string,
  endWord: string
): boolean {
  const words = cleanWord(transcript).split(/\s+/).filter(Boolean);
  const startTokens = cleanWord(startWord).split(/\s+/).filter(Boolean);
  const endTokens = cleanWord(endWord).split(/\s+/).filter(Boolean);
  if (!words.length || !startTokens.length || !endTokens.length) return false;

  for (let i = words.length - startTokens.length; i >= 0; i--) {
    let matchesStart = true;
    for (let j = 0; j < startTokens.length; j++) {
      if (words[i + j] !== startTokens[j]) {
        matchesStart = false;
        break;
      }
    }
    if (matchesStart) {
      const endIdx = findSubsequenceIndex(words, endTokens, i + startTokens.length);
      return endIdx === -1;
    }
  }
  return false;
}

export const DICTIONARY_WORD_COUNT =
  Object.keys(SYNONYM_MAP).length + Object.keys(CURATED_OVERRIDES).length;
