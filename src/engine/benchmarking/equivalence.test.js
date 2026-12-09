import { describe, it, expect } from 'vitest';
import { ALGORITHMS } from '../../algorithms/sorting/index.js';
import { PLAIN_SORTS } from './plainSorts.js';
import { countsFromSteps } from './stepCounts.js';
import { generateInput, PATTERNS } from './inputPatterns.js';

const ascending = (a) => [...a].sort((x, y) => x - y);

const FIXED = [[], [1], [2, 1], [5, 3, 8, 1], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [3, 1, 3, 2, 1], [7, 7, 7, 7]];

describe('visualizer and benchmark engines cover the same algorithms', () => {
  it('have identical algorithm keys', () => {
    expect(Object.keys(PLAIN_SORTS).sort()).toEqual(Object.keys(ALGORITHMS).sort());
  });
});

describe.each(Object.keys(PLAIN_SORTS))('%s: plain vs visualizer', (key) => {
  const plain = PLAIN_SORTS[key].sort;
  const visual = ALGORITHMS[key];

  function check(input) {
    const work = [...input];
    const plainCounts = plain(work);
    const steps = visual(input);

    // 1. Output equivalence (independent of counters)
    expect(work).toEqual(ascending(input));
    expect(steps.at(-1).array).toEqual(ascending(input));

    // 2. Counter equivalence under the shared counting convention
    expect(plainCounts).toEqual(countsFromSteps(steps));
  }

  it('agree on fixed edge cases', () => {
    FIXED.forEach(check);
  });

  it.each(Object.keys(PATTERNS))('agree on the %s input pattern', (pattern) => {
    for (const size of [0, 1, 2, 3, 10, 37]) check(generateInput(pattern, size, 7));
  });

  it('agree on 150 random arrays', () => {
    for (let seed = 1; seed <= 150; seed++) {
      check(generateInput('random', 1 + (seed % 40), seed));
    }
  });

  it('does not touch anything but the array it was given', () => {
    const original = [4, 2, 9, 1];
    const copy = [...original];
    plain(copy);
    expect(original).toEqual([4, 2, 9, 1]);
  });
});

describe('operation counts match the textbook formulas', () => {
  const run = (key, input) => PLAIN_SORTS[key].sort([...input]);
  const n = 8;
  const sorted = Array.from({ length: n }, (_, i) => i);
  const reversed = [...sorted].reverse();
  const pairs = (n * (n - 1)) / 2;

  it('bubble: n-1 comparisons and no swaps when sorted, n(n-1)/2 of each when reversed', () => {
    expect(run('bubble', sorted)).toEqual({ comparisons: n - 1, swaps: 0, writes: 0 });
    expect(run('bubble', reversed)).toEqual({ comparisons: pairs, swaps: pairs, writes: 2 * pairs });
  });

  it('selection: always n(n-1)/2 comparisons, at most n-1 swaps', () => {
    expect(run('selection', sorted).comparisons).toBe(pairs);
    expect(run('selection', reversed).comparisons).toBe(pairs);
    expect(run('selection', reversed).swaps).toBeLessThanOrEqual(n - 1);
  });

  it('insertion: n-1 comparisons when sorted, n(n-1)/2 swaps when reversed', () => {
    expect(run('insertion', sorted)).toEqual({ comparisons: n - 1, swaps: 0, writes: 0 });
    expect(run('insertion', reversed).swaps).toBe(pairs);
  });

  it('merge: comparisons stay within n * ceil(log2 n), and writes equal n per level', () => {
    const result = run('merge', reversed);
    expect(result.comparisons).toBeLessThanOrEqual(n * Math.ceil(Math.log2(n)));
    expect(result.writes).toBe(n * Math.log2(n)); // 24 for n = 8
    expect(result.swaps).toBe(0);
  });

  it('quick: sorted input is the worst case with a last-element pivot', () => {
    expect(run('quick', sorted).comparisons).toBe(pairs);
  });
});

describe('robustness', () => {
  it('quick sort handles a sorted 10,000-element input without overflowing the call stack', () => {
    const arr = Array.from({ length: 10000 }, (_, i) => i);
    expect(() => PLAIN_SORTS.quick.sort(arr)).not.toThrow();
    expect(arr[0]).toBe(0);
    expect(arr[9999]).toBe(9999);
  });
});
