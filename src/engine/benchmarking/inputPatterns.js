export const PATTERNS = {
  random: 'Random',
  sorted: 'Already sorted',
  reversed: 'Reversed',
  nearlySorted: 'Nearly sorted (5% swapped)',
  fewUnique: 'Many duplicates (10 values)',
};

/** Small seeded PRNG (mulberry32) so every algorithm can get the exact same input. */
export function createRng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * options.uniqueValues: how many distinct values the 'fewUnique' pattern draws from (default 10).
 * The visualizer lowers it for small arrays so duplicates are obvious.
 */
export function generateInput(pattern, size, seed = 1, options = {}) {
  if (!(pattern in PATTERNS)) throw new Error(`Unknown input pattern: ${pattern}`);
  if (!Number.isInteger(size) || size < 0) throw new Error('Size must be a non-negative integer');

  const rng = createRng(seed);
  const range = Math.max(10, size * 10);
  const randomValues = () => Array.from({ length: size }, () => Math.floor(rng() * range));

  switch (pattern) {
    case 'random':
      return randomValues();
    case 'sorted':
      return randomValues().sort((a, b) => a - b);
    case 'reversed':
      return randomValues().sort((a, b) => b - a);
    case 'nearlySorted': {
      const arr = randomValues().sort((a, b) => a - b);
      const swaps = Math.max(1, Math.floor(size * 0.05));
      for (let k = 0; k < swaps && size > 1; k++) {
        // Pick two positions holding different values so every swap really changes the array
        for (let attempt = 0; attempt < 20; attempt++) {
          const i = Math.floor(rng() * size);
          const j = Math.floor(rng() * size);
          if (arr[i] !== arr[j]) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            break;
          }
        }
      }
      return arr;
    }
    case 'fewUnique': {
      const unique = Math.max(1, options.uniqueValues ?? 10);
      return Array.from({ length: size }, () => Math.floor(rng() * unique));
    }
    default:
      throw new Error(`Unknown input pattern: ${pattern}`);
  }
}
