import { generateInput } from '../benchmarking/inputPatterns.js';
import { INPUT_LIMITS } from './parseArrayInput.js';

/** Shown first, and restored by "Reset to default". */
export const DEFAULT_ARRAY = Object.freeze([45, 12, 89, 3, 67, 21, 5]);
export const DEFAULT_TARGET = 67;

export const PRESETS = {
  random: 'Random',
  sorted: 'Sorted',
  reversed: 'Reversed',
  nearlySorted: 'Nearly sorted',
  fewUnique: 'Many duplicates',
};

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * Builds a preset with the SAME generator the Performance Lab uses, so the
 * shapes mean the same thing in both places. For "many duplicates" the number
 * of distinct values shrinks with the array so repeats are easy to see.
 */
export function generatePreset(pattern, size, seed = randomSeed()) {
  const uniqueValues = Math.max(2, Math.round(size / 3));
  return generateInput(pattern, size, seed, { uniqueValues });
}

/** A whole number that is NOT in the array, for demonstrating an unsuccessful search. */
export function pickMissingValue(values, rng = Math.random) {
  const present = new Set(values);
  const lo = Math.max(INPUT_LIMITS.min, Math.min(...values, 0));
  const hi = Math.min(INPUT_LIMITS.max, Math.max(...values, 0) + 10);

  const candidates = [];
  for (let v = lo; v <= hi; v++) if (!present.has(v)) candidates.push(v);

  if (candidates.length === 0) return Math.min(INPUT_LIMITS.max, hi + 1);
  return candidates[Math.floor(rng() * candidates.length)];
}
