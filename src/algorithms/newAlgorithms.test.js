import { describe, it, expect } from 'vitest';
import { getCountingSortSteps } from './sorting/countingSort.js';
import { getRadixSortSteps } from './sorting/radixSort.js';
import { getShellSortSteps } from './sorting/shellSort.js';
import { getInsertionSortSteps } from './sorting/insertionSort.js';
import { getJumpSearchSteps } from './searching/jumpSearch.js';
import { getInterpolationSearchSteps } from './searching/interpolationSearch.js';
import { getBinarySearchRecursiveSteps } from './searching/binarySearchRecursive.js';
import { getBinarySearchSteps } from './searching/binarySearch.js';
import { LINES } from '../data/pseudocode.js';
import { countsFromSteps } from '../engine/benchmarking/stepCounts.js';

const ascending = (a) => [...a].sort((x, y) => x - y);
const probes = (steps) => steps.filter((s) => s.current !== null);

function randomSorted(seed, maxLen = 25, range = 40) {
  let x = seed;
  const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const len = Math.floor(rand() * maxLen);
  return Array.from({ length: len }, () => Math.floor(rand() * range) - Math.floor(range / 3)).sort((a, b) => a - b);
}

describe('counting sort', () => {
  const steps = getCountingSortSteps([4, 2, 2, 8, 3, 3, 1]);
  const L = LINES.counting;

  it('never compares two elements and writes each element back once', () => {
    expect(countsFromSteps(steps)).toEqual({ comparisons: 0, swaps: 0, writes: 7 });
  });

  it('sorts, including negatives, duplicates, one element and an empty array', () => {
    for (const input of [[3, -2, 0, -2, 5], [7, 7, 7], [9], [], [5, 4, 3, 2, 1]]) {
      expect(getCountingSortSteps(input).at(-1).array).toEqual(ascending(input));
    }
  });

  it('counts add up to n, then the running totals end at n', () => {
    const afterCounting = steps.filter((s) => s.line === L.count).at(-1);
    const sum = afterCounting.aux[0].cells.reduce((t, c) => t + c.value, 0);
    expect(sum).toBe(7);

    const afterPrefix = steps.filter((s) => s.line === L.prefix).at(-1);
    expect(afterPrefix.aux[0].cells.at(-1).value).toBe(7);
  });

  it('places items from right to left so equal values keep their order', () => {
    const placeIndexes = steps.filter((s) => s.line === L.placeBody).map((s) => s.comparing[0]);
    expect(placeIndexes).toEqual([6, 5, 4, 3, 2, 1, 0]);
  });

  it('builds the output array before touching A, then copies it back in order', () => {
    const place = steps.filter((s) => s.line === L.placeBody);
    expect(place.every((s) => s.array.join() === '4,2,2,8,3,3,1')).toBe(true); // A unchanged while placing
    const writes = steps.filter((s) => s.line === L.write).map((s) => s.swapped[0]);
    expect(writes).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(steps.filter((s) => s.line === L.write).at(-1).array).toEqual([1, 2, 2, 3, 3, 4, 8]);
  });

  it('explains every step in words', () => {
    for (const s of steps) if (s.line !== L.start) expect(typeof s.note).toBe('string');
  });

  it('only draws buckets for values that are present', () => {
    const firstCount = steps.find((s) => s.line === L.count);
    expect(firstCount.aux[0].cells.map((c) => c.label)).toEqual(['1', '2', '3', '4', '8']);
  });
});

describe('radix sort', () => {
  const input = [170, 45, 75, 90, 802, 24, 2, 66];
  const steps = getRadixSortSteps(input);
  const L = LINES.radix;

  it('makes one pass per digit of the largest number', () => {
    expect(steps.filter((s) => s.line === L.pass)).toHaveLength(3);
    expect(getRadixSortSteps([9, 3, 7]).filter((s) => s.line === L.pass)).toHaveLength(1);
    expect(getRadixSortSteps([1000, 5]).filter((s) => s.line === L.pass)).toHaveLength(4);
  });

  it('after each pass the array is ordered by that digit (the classic example)', () => {
    const endsOfPass = [];
    steps.forEach((s, i) => {
      if (s.line === L.write && (steps[i + 1]?.line !== L.write)) endsOfPass.push(s.array);
    });
    expect(endsOfPass).toEqual([
      [170, 90, 802, 2, 24, 45, 75, 66],
      [802, 2, 24, 45, 66, 170, 75, 90],
      [2, 24, 45, 66, 75, 90, 170, 802],
    ]);
  });

  it('writes n elements per pass and never compares elements', () => {
    expect(countsFromSteps(steps)).toEqual({ comparisons: 0, swaps: 0, writes: 24 });
  });

  it('always shows the ten digit buckets 0 to 9', () => {
    const counting = steps.find((s) => s.line === L.count);
    expect(counting.aux[0].cells.map((c) => c.label)).toEqual('0123456789'.split(''));
  });

  it('sorts negatives by shifting the keys, and equal values', () => {
    for (const arr of [[5, -3, 0, -8], [3, 3, 3], [-1, -1], [0], [], [999, -999, 0]]) {
      expect(getRadixSortSteps(arr).at(-1).array).toEqual(ascending(arr));
    }
    expect(getRadixSortSteps([5, -3]).find((s) => s.line === L.range).note).toMatch(/value - -3/);
  });

  it('only marks elements sorted during the last pass', () => {
    const lastPassStart = steps.map((s) => s.line).lastIndexOf(L.pass);
    steps.slice(0, lastPassStart).forEach((s) => expect(s.sorted).toEqual([]));
    expect(steps.at(-2).sorted.length).toBeGreaterThan(0);
  });
});

describe('shell sort', () => {
  it('uses the gaps n/2, n/4, ..., 1', () => {
    const gaps = getShellSortSteps([8, 3, 7, 1, 9, 2, 6, 4])
      .filter((s) => s.line === LINES.shell.gap || s.line === LINES.shell.shrink)
      .map((s) => s.aux[0].text);
    expect(gaps).toEqual(['gap = 4', 'gap = 2', 'gap = 1']);
  });

  it('compares elements exactly one gap apart', () => {
    const steps = getShellSortSteps([8, 3, 7, 1, 9, 2, 6, 4]);
    for (const s of steps) {
      if (s.comparing.length === 2) {
        const gap = Number(s.aux[0].text.replace('gap = ', ''));
        expect(s.comparing[1] - s.comparing[0]).toBe(gap);
      }
    }
  });

  it('does no swaps on a sorted array and sorts a reversed one', () => {
    expect(countsFromSteps(getShellSortSteps([1, 2, 3, 4, 5, 6, 7, 8])).swaps).toBe(0);
    expect(getShellSortSteps([5, 4, 3, 2, 1]).at(-1).array).toEqual([1, 2, 3, 4, 5]);
  });

  it('needs far fewer swaps than insertion sort on a reversed array', () => {
    const reversed = Array.from({ length: 32 }, (_, i) => 32 - i);
    const shell = countsFromSteps(getShellSortSteps(reversed)).swaps;
    const insertion = countsFromSteps(getInsertionSortSteps(reversed)).swaps;
    expect(insertion).toBe((32 * 31) / 2);
    expect(shell).toBeLessThan(insertion);
  });

  it('has no gap steps for a single element', () => {
    expect(getShellSortSteps([4]).filter((s) => s.line === LINES.shell.gap)).toHaveLength(0);
  });
});

describe('jump search', () => {
  const J = LINES.jump;
  const arr = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31]; // n = 16, blocks of 4

  it('finds every value and reports absent ones', () => {
    arr.forEach((v, i) => expect(getJumpSearchSteps(arr, v).at(-1).found).toBe(i));
    for (const t of [0, 2, 30, 99]) expect(getJumpSearchSteps(arr, t).at(-1).found).toBeNull();
  });

  it('jumps by floor(sqrt(n)) and skips whole blocks', () => {
    const steps = getJumpSearchSteps(arr, 25);
    const jumps = steps.filter((s) => s.line === J.jump).map((s) => s.current);
    expect(jumps).toEqual([3, 7, 11, 15]); // block ends hold 7, 15, 23, 31: 25 must be in the last block
    expect(steps.find((s) => s.line === J.skip).note).toMatch(/Skip all 4 elements/);
  });

  it('a target in the first block needs one jump', () => {
    expect(getJumpSearchSteps(arr, 5).filter((s) => s.line === J.jump)).toHaveLength(1);
  });

  it('scans only inside the chosen block', () => {
    const scanned = getJumpSearchSteps(arr, 25)
      .filter((s) => s.line === J.scan && s.current !== null)
      .map((s) => s.current);
    expect(scanned).toEqual([12]); // 25 sits at index 12, the first element of the block 12..15
  });

  it('handles one element and an empty array', () => {
    expect(getJumpSearchSteps([7], 7).at(-1).found).toBe(0);
    expect(getJumpSearchSteps([7], 8).at(-1).found).toBeNull();
    expect(getJumpSearchSteps([], 1).at(-1).found).toBeNull();
  });

  it('agrees with includes() on 300 random sorted arrays', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const a = randomSorted(seed);
      for (const t of [-20, -3, 0, 5, 14, 40]) {
        const found = getJumpSearchSteps(a, t).at(-1).found;
        expect(found !== null).toBe(a.includes(t));
        if (found !== null) expect(a[found]).toBe(t);
      }
    }
  });

  it('never leaves its array alone out of bounds', () => {
    for (const s of getJumpSearchSteps(arr, 99)) {
      if (s.current !== null) expect(s.current).toBeLessThan(arr.length);
    }
  });
});

describe('interpolation search', () => {
  it('finds a perfectly uniform array in one probe', () => {
    const uniform = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    for (const v of uniform) {
      const steps = getInterpolationSearchSteps(uniform, v);
      expect(steps.at(-1).found).toBe(uniform.indexOf(v));
      expect(probes(steps)).toHaveLength(1);
    }
  });

  it('shows the estimate formula with the real numbers', () => {
    const steps = getInterpolationSearchSteps([10, 20, 30, 40, 50], 40);
    expect(steps.find((s) => s.line === LINES.interpolation.mid).note).toMatch(
      /0 \+ floor\(\(40 - 10\) \* \(4 - 0\) \/ \(50 - 10\)\) = index 3/
    );
  });

  it('needs more probes when the values are very uneven', () => {
    const skewed = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1000];
    expect(probes(getInterpolationSearchSteps(skewed, 9)).length).toBeGreaterThan(2);
  });

  it('rejects a target outside the range without probing', () => {
    const steps = getInterpolationSearchSteps([10, 20, 30], 5);
    expect(probes(steps)).toHaveLength(0);
    expect(steps.at(-1).note).toMatch(/smaller than 10/);
    expect(getInterpolationSearchSteps([10, 20, 30], 99).at(-1).note).toMatch(/larger than 30/);
  });

  it('does not divide by zero when every value is equal', () => {
    expect(getInterpolationSearchSteps([5, 5, 5], 5).at(-1).found).toBeGreaterThanOrEqual(0);
    expect(getInterpolationSearchSteps([5, 5, 5], 6).at(-1).found).toBeNull();
    for (const s of getInterpolationSearchSteps([5, 5, 5], 5)) {
      if (s.current !== null) expect(Number.isInteger(s.current)).toBe(true);
    }
  });

  it('handles one element and an empty array', () => {
    expect(getInterpolationSearchSteps([4], 4).at(-1).found).toBe(0);
    expect(getInterpolationSearchSteps([], 4).at(-1).found).toBeNull();
  });

  it('agrees with includes() on 300 random sorted arrays, with duplicates and negatives', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const a = randomSorted(seed);
      for (const t of [-20, -3, 0, 5, 14, 40]) {
        const steps = getInterpolationSearchSteps(a, t);
        const found = steps.at(-1).found;
        expect(found !== null).toBe(a.includes(t));
        if (found !== null) expect(a[found]).toBe(t);
        for (const s of steps) if (s.current !== null) expect(s.current).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('recursive binary search', () => {
  const arr = [2, 5, 8, 12, 16, 23, 38];

  it('finds every value and reports absent ones, like the iterative version', () => {
    arr.forEach((v, i) => expect(getBinarySearchRecursiveSteps(arr, v).at(-1).found).toBe(i));
    for (const t of [1, 6, 99]) expect(getBinarySearchRecursiveSteps(arr, t).at(-1).found).toBeNull();
  });

  it('agrees with iterative binary search on 300 random sorted arrays', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const a = randomSorted(seed);
      for (const t of [-20, -3, 0, 5, 14, 40]) {
        const recursive = getBinarySearchRecursiveSteps(a, t).at(-1).found;
        const iterative = getBinarySearchSteps(a, t).at(-1).found;
        expect(recursive === null).toBe(iterative === null);
        if (recursive !== null) expect(a[recursive]).toBe(t);
      }
    }
  });

  it('pushes and pops the same number of frames, ending with an empty stack', () => {
    for (const t of [23, 2, 6, 99]) {
      const steps = getBinarySearchRecursiveSteps(arr, t);
      const depths = steps.map((s) => s.aux[0].frames.length);
      expect(depths[0]).toBe(0);
      expect(depths.at(-1)).toBe(0);
      for (let i = 1; i < depths.length; i++) expect(Math.abs(depths[i] - depths[i - 1])).toBeLessThanOrEqual(1);
    }
  });

  it('the stack never grows deeper than about log2(n) + 2', () => {
    for (let n = 1; n <= 40; n++) {
      const a = Array.from({ length: n }, (_, i) => i * 2);
      for (const t of [-1, 0, n, n * 2 - 2, 7]) {
        const deepest = Math.max(...getBinarySearchRecursiveSteps(a, t).map((s) => s.aux[0].frames.length));
        expect(deepest).toBeLessThanOrEqual(Math.floor(Math.log2(n)) + 2);
      }
    }
  });

  it('shows frames with their low and high values', () => {
    const steps = getBinarySearchRecursiveSteps(arr, 38);
    const deepestFrames = steps.reduce((best, s) => (s.aux[0].frames.length > best.length ? s.aux[0].frames : best), []);
    expect(deepestFrames[0]).toBe('binarySearch(low=0, high=6)');
    expect(deepestFrames.at(-1)).toMatch(/^binarySearch\(low=\d+, high=\d+\)$/);
  });

  it('returns the answer up through every caller', () => {
    const steps = getBinarySearchRecursiveSteps(arr, 38);
    const returns = steps.filter((s) => s.line === LINES.binaryRecursive.returnUp);
    expect(returns.length).toBeGreaterThan(1);
    returns.forEach((s) => expect(s.found).toBe(6));
    expect(returns.at(-1).note).toMatch(/first call returns 6/);
  });

  it('makes a base-case call when the value is missing', () => {
    const steps = getBinarySearchRecursiveSteps(arr, 6);
    expect(steps.some((s) => s.line === LINES.binaryRecursive.notFound && /Base case: return -1/.test(s.note))).toBe(true);
    expect(steps.at(-1).found).toBeNull();
  });

  it('handles one element and an empty array', () => {
    expect(getBinarySearchRecursiveSteps([4], 4).at(-1).found).toBe(0);
    expect(getBinarySearchRecursiveSteps([], 4).at(-1).found).toBeNull();
  });
});
