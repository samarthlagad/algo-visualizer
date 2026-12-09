import { describe, it, expect } from 'vitest';
import { ALGORITHMS } from './index.js';

const randomArray = (n) =>
  Array.from({ length: n }, () => Math.floor(Math.random() * 20));
const sortedCopy = (a) => [...a].sort((x, y) => x - y);

const FIXED = [[], [1], [2, 1], [5, 3, 8, 1], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [3, 1, 3, 2, 1]];

describe.each(Object.entries(ALGORITHMS))('%s sort', (_name, getSteps) => {
  it('ends with a sorted array on fixed edge cases', () => {
    for (const input of FIXED) {
      const steps = getSteps(input);
      expect(steps.at(-1).array).toEqual(sortedCopy(input));
    }
  });

  it('sorts 200 random arrays', () => {
    for (let t = 0; t < 200; t++) {
      const input = randomArray(1 + Math.floor(Math.random() * 30));
      expect(getSteps(input).at(-1).array).toEqual(sortedCopy(input));
    }
  });

  it('does not mutate the input', () => {
    const input = [5, 3, 8, 1];
    getSteps(input);
    expect(input).toEqual([5, 3, 8, 1]);
  });

  it('marks every index sorted on the last step', () => {
    const last = getSteps([4, 2, 9, 1, 7]).at(-1);
    expect([...last.sorted].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
  });

  it('gives every step the same array length and array-typed fields', () => {
    const steps = getSteps([5, 3, 8, 1, 9]);
    for (const s of steps) {
      expect(s.array).toHaveLength(5);
      expect(Array.isArray(s.comparing)).toBe(true);
      expect(Array.isArray(s.swapped)).toBe(true);
      expect(Array.isArray(s.sorted)).toBe(true);
    }
  });
});

describe('step counts that prove the complexity', () => {
  it('bubble and insertion finish a sorted array with no swaps', () => {
    for (const key of ['bubble', 'insertion']) {
      const steps = ALGORITHMS[key]([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(steps.filter((s) => s.swapped.length > 0)).toHaveLength(0);
    }
  });

  it('selection sort never swaps more than n - 1 times', () => {
    const steps = ALGORITHMS.selection([8, 7, 6, 5, 4, 3, 2, 1]);
    expect(steps.filter((s) => s.swapped.length > 0).length).toBeLessThanOrEqual(7);
  });
});
