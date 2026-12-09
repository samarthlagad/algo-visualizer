import { describe, it, expect } from 'vitest';
import { getLinearSearchSteps } from './linearSearch.js';
import { getBinarySearchSteps } from './binarySearch.js';

const sorted = [2, 5, 8, 12, 16, 23, 38];

describe('linear search', () => {
  it('finds the first matching index', () => {
    const last = getLinearSearchSteps([7, 3, 9, 3, 5], 3).at(-1);
    expect(last.found).toBe(1);
  });

  it('reports not found for a missing value and for an empty array', () => {
    expect(getLinearSearchSteps([7, 3, 9], 99).at(-1).found).toBeNull();
    expect(getLinearSearchSteps([], 1).at(-1).found).toBeNull();
  });
});

describe('binary search', () => {
  it('finds every value in a sorted array', () => {
    sorted.forEach((value, i) => {
      expect(getBinarySearchSteps(sorted, value).at(-1).found).toBe(i);
    });
  });

  it('reports not found for values that are absent', () => {
    for (const t of [0, 6, 99]) {
      expect(getBinarySearchSteps(sorted, t).at(-1).found).toBeNull();
    }
  });

  it('agrees with includes() on 300 random sorted arrays', () => {
    for (let k = 0; k < 300; k++) {
      const arr = Array.from({ length: Math.floor(Math.random() * 20) }, () =>
        Math.floor(Math.random() * 50)
      ).sort((a, b) => a - b);
      const target = Math.floor(Math.random() * 50);
      const found = getBinarySearchSteps(arr, target).at(-1).found;
      expect(found !== null).toBe(arr.includes(target));
      if (found !== null) expect(arr[found]).toBe(target);
    }
  });

  it('probes at most ceil(log2(n + 1)) positions', () => {
    const probes = getBinarySearchSteps(sorted, 99).filter((s) => s.current !== null);
    expect(probes.length).toBeLessThanOrEqual(3);
  });
});
