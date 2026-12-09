import { describe, it, expect } from 'vitest';
import {
  parseArrayInput,
  parseTargetInput,
  isSortedAscending,
  sortedCopy,
  INPUT_LIMITS,
  SORTING_MAX_LENGTH,
  SEARCH_MAX_LENGTH,
} from './parseArrayInput.js';
import { DEFAULT_ARRAY, PRESETS, generatePreset, pickMissingValue } from './presets.js';
import { explainSearchResult } from './explainSearch.js';
import { getLinearSearchSteps } from '../../algorithms/searching/linearSearch.js';
import { getBinarySearchSteps } from '../../algorithms/searching/binarySearch.js';
import { getBarScale, barHeightPercent } from '../../utils/barHeight.js';
import { generateInput } from '../benchmarking/inputPatterns.js';

describe('parseArrayInput: accepts', () => {
  it.each([
    ['45, 12, 89, 3, 67, 21, 5', [45, 12, 89, 3, 67, 21, 5]],
    ['1,2,3', [1, 2, 3]],
    ['  7 ,  8  ', [7, 8]],
    ['[45, 12, 89]', [45, 12, 89]],
    ['-5, 0, +7', [-5, 0, 7]],
    ['007, 3', [7, 3]],
    ['5', [5]],
    ['3, 3, 3', [3, 3, 3]],
    ['-999, 999', [-999, 999]],
  ])('%s', (text, expected) => {
    const result = parseArrayInput(text);
    expect(result.ok).toBe(true);
    expect(result.values).toEqual(expected);
    expect(result.count).toBe(expected.length);
  });

  it('turns -0 into 0', () => {
    expect(Object.is(parseArrayInput('-0').values[0], 0)).toBe(true);
  });

  it('accepts exactly the maximum length', () => {
    const text = Array.from({ length: SORTING_MAX_LENGTH }, (_, i) => i).join(',');
    expect(parseArrayInput(text).ok).toBe(true);
  });
});

describe('parseArrayInput: rejects with a helpful message', () => {
  it.each([
    ['', /at least one number/i],
    ['   ', /at least one number/i],
    ['[]', /at least one number/i],
    ['1,,2', /Value 2 is empty/],
    ['1,2,', /Value 3 is empty/],
    [',1', /Value 1 is empty/],
    ['1, ,2', /Value 2 is empty/],
    ['1, abc, 3', /Value 2: "abc" is not a whole number/],
    ['1.5, 2', /whole numbers/i],
    ['.5', /whole numbers/i],
    ['1 2, 3', /Separate numbers with commas/],
    ['1e3', /not a whole number/],
    ['0x10', /not a whole number/],
    ['--5', /not a whole number/],
    ['5-', /not a whole number/],
    ['Infinity', /not a whole number/],
    ['NaN', /not a whole number/],
    ['1000', /out of range/],
    ['-1000', /out of range/],
    ['99999999999999999999', /out of range/],
    ['4, 5; 6', /not a whole number|Separate/],
  ])('%j', (text, pattern) => {
    const result = parseArrayInput(text);
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(pattern);
    expect(result.values).toBeUndefined();
  });

  it('rejects more values than the limit, naming both numbers', () => {
    const text = Array.from({ length: SORTING_MAX_LENGTH + 1 }, () => 1).join(',');
    const result = parseArrayInput(text);
    expect(result.ok).toBe(false);
    expect(result.error).toContain(String(SORTING_MAX_LENGTH + 1));
    expect(result.error).toContain(String(SORTING_MAX_LENGTH));
  });

  it('respects a custom maximum length', () => {
    expect(parseArrayInput('1,2,3', { maxLength: 2 }).ok).toBe(false);
    expect(parseArrayInput('1,2', { maxLength: 2 }).ok).toBe(true);
  });

  it('copes with non-string input', () => {
    expect(parseArrayInput(undefined).ok).toBe(false);
    expect(parseArrayInput(null).ok).toBe(false);
  });
});

describe('parseTargetInput', () => {
  it('accepts whole numbers in range', () => {
    expect(parseTargetInput(' 67 ')).toEqual({ ok: true, value: 67 });
    expect(parseTargetInput('-4')).toEqual({ ok: true, value: -4 });
  });

  it('rejects empty, decimals, text and out-of-range values', () => {
    for (const bad of ['', '  ', '3.5', 'abc', '1000', '1,2']) {
      expect(parseTargetInput(bad).ok).toBe(false);
    }
  });
});

describe('sorted helpers', () => {
  it('detect order and sort a copy without touching the original', () => {
    expect(isSortedAscending([1, 2, 2, 3])).toBe(true);
    expect(isSortedAscending([2, 1])).toBe(false);
    expect(isSortedAscending([])).toBe(true);
    const original = [3, 1, 2];
    expect(sortedCopy(original)).toEqual([1, 2, 3]);
    expect(original).toEqual([3, 1, 2]);
  });
});

describe('presets', () => {
  it('the default array is itself valid input', () => {
    expect(parseArrayInput(DEFAULT_ARRAY.join(', ')).values).toEqual([...DEFAULT_ARRAY]);
  });

  it('offers the five presets', () => {
    expect(Object.keys(PRESETS)).toEqual(['random', 'sorted', 'reversed', 'nearlySorted', 'fewUnique']);
  });

  it.each(Object.keys(PRESETS))('%s returns valid, in-range input of the requested size', (key) => {
    for (const size of [5, 7, 20, SORTING_MAX_LENGTH]) {
      const values = generatePreset(key, size, 11);
      expect(values).toHaveLength(size);
      expect(parseArrayInput(values.join(',')).ok).toBe(true);
    }
  });

  it('are reproducible for a given seed', () => {
    expect(generatePreset('random', 10, 5)).toEqual(generatePreset('random', 10, 5));
  });

  it('use the same generator as the Performance Lab', () => {
    expect(generatePreset('reversed', 12, 3)).toEqual(generateInput('reversed', 12, 3, { uniqueValues: 4 }));
    expect(generatePreset('sorted', 12, 3)).toEqual(generateInput('sorted', 12, 3, { uniqueValues: 4 }));
  });

  it('sorted is ascending and reversed is descending', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const up = generatePreset('sorted', 9, seed);
      const down = generatePreset('reversed', 9, seed);
      expect(up).toEqual([...up].sort((a, b) => a - b));
      expect(down).toEqual([...down].sort((a, b) => b - a));
    }
  });

  it('nearly sorted is never fully sorted, and is close to sorted', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const values = generatePreset('nearlySorted', 10, seed);
      expect(isSortedAscending(values)).toBe(false);
      let outOfOrder = 0;
      for (let i = 1; i < values.length; i++) if (values[i - 1] > values[i]) outOfOrder++;
      expect(outOfOrder).toBeLessThanOrEqual(2);
    }
  });

  it('many duplicates really repeats values, even in small arrays', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const values = generatePreset('fewUnique', 9, seed);
      expect(new Set(values).size).toBeLessThan(values.length);
    }
  });
});

describe('pickMissingValue', () => {
  it('never returns a value already in the array', () => {
    for (let i = 0; i < 200; i++) {
      const values = [3, 5, 12, 21, 45, 67, 89];
      const missing = pickMissingValue(values);
      expect(values).not.toContain(missing);
      expect(Number.isInteger(missing)).toBe(true);
      expect(missing).toBeGreaterThanOrEqual(INPUT_LIMITS.min);
      expect(missing).toBeLessThanOrEqual(INPUT_LIMITS.max);
    }
  });

  it('still finds one when the array is dense', () => {
    const dense = Array.from({ length: 11 }, (_, i) => i); // 0..10
    expect(dense).not.toContain(pickMissingValue(dense));
  });

  it('works with negative values and a single element', () => {
    expect([-4, -2]).not.toContain(pickMissingValue([-4, -2]));
    expect(pickMissingValue([7])).not.toBe(7);
  });
});

describe('explainSearchResult', () => {
  const run = (algo, array, target) => {
    const fn = algo === 'binary' ? getBinarySearchSteps : getLinearSearchSteps;
    return explainSearchResult({ algo, array, target, steps: fn(array, target) });
  };

  it('linear: found, naming the first match and the later duplicate', () => {
    const r = run('linear', [4, 9, 2, 9], 9);
    expect(r.found).toBe(true);
    expect(r.index).toBe(1);
    expect(r.summary).toMatch(/Found 9 at index 1 after 2 comparisons/);
    expect(r.why).toMatch(/first match/);
    expect(r.why).toMatch(/index 3/);
  });

  it('linear: not found says every position was checked', () => {
    const r = run('linear', [4, 9, 2], 7);
    expect(r.found).toBe(false);
    expect(r.comparisons).toBe(3);
    expect(r.summary).toMatch(/not in the array/);
    expect(r.why).toMatch(/all 3 positions/);
  });

  it('binary: found explains the halving', () => {
    const r = run('binary', [2, 5, 8, 12, 16, 23, 38], 23);
    expect(r.found).toBe(true);
    expect(r.why).toMatch(/half/);
  });

  it('binary: not found names where the value would belong', () => {
    expect(run('binary', [2, 5, 8, 12], 6).why).toMatch(/between 5 and 8/);
    expect(run('binary', [2, 5, 8, 12], 1).why).toMatch(/smaller than every element/);
    expect(run('binary', [2, 5, 8, 12], 99).why).toMatch(/larger than every element/);
  });

  it('binary on an unsorted array warns that the result cannot be trusted', () => {
    expect(run('binary', [9, 1, 5], 5).why).toMatch(/sorted array/);
  });

  it('singular wording for one comparison', () => {
    expect(run('linear', [7, 1], 7).summary).toMatch(/1 comparison\./);
  });
});

describe('bar heights', () => {
  it('matches value / max for non-negative arrays', () => {
    const scale = getBarScale([10, 50, 100]);
    expect(barHeightPercent(100, scale)).toBe(100);
    expect(barHeightPercent(50, scale)).toBe(50);
  });

  it('keeps zeros and negatives visible and in order', () => {
    const values = [-20, 0, 30];
    const scale = getBarScale(values);
    const heights = values.map((v) => barHeightPercent(v, scale));
    expect(heights[0]).toBeGreaterThanOrEqual(3);
    expect(heights[0]).toBeLessThan(heights[1]);
    expect(heights[1]).toBeLessThan(heights[2]);
    expect(heights[2]).toBe(100);
  });

  it('handles an all-zero array', () => {
    const scale = getBarScale([0, 0]);
    expect(barHeightPercent(0, scale)).toBeGreaterThanOrEqual(3);
  });
});

describe('limits are sensible', () => {
  it('search arrays are capped below sorting arrays', () => {
    expect(SEARCH_MAX_LENGTH).toBeLessThanOrEqual(SORTING_MAX_LENGTH);
  });
});
