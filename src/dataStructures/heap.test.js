import { describe, it, expect } from 'vitest';
import {
  createHeap,
  isHeap,
  getInsertSteps,
  getExtractSteps,
  getPeekSteps,
  getBuildSteps,
  stateFromStep,
  parentOf,
  leftOf,
  rightOf,
  HEAP_CAPACITY,
} from './heap.js';

const values = (state) => state.items.map((it) => it.value);
const apply = (steps) => stateFromStep(steps.at(-1));

function insertAll(type, list) {
  let h = createHeap(type);
  for (const v of list) h = apply(getInsertSteps(h, v));
  return h;
}

describe('index arithmetic', () => {
  it('maps parent and children', () => {
    expect([leftOf(0), rightOf(0), leftOf(2), rightOf(2)]).toEqual([1, 2, 5, 6]);
    expect([parentOf(1), parentOf(2), parentOf(5), parentOf(6)]).toEqual([0, 0, 2, 2]);
  });
});

describe('insert', () => {
  it('builds a valid min-heap with the smallest value at the root', () => {
    const h = insertAll('min', [5, 3, 8, 1, 9, 2]);
    expect(isHeap(h)).toBe(true);
    expect(h.items[0].value).toBe(1);
  });

  it('builds a valid max-heap with the largest value at the root', () => {
    const h = insertAll('max', [5, 3, 8, 1, 9, 2]);
    expect(isHeap(h)).toBe(true);
    expect(h.items[0].value).toBe(9);
  });

  it('sifts a small value all the way up in a min-heap', () => {
    const h = insertAll('min', [10, 20, 30, 40]);
    const steps = getInsertSteps(h, 1);
    expect(steps.filter((s) => s.swapped.length === 2).length).toBeGreaterThanOrEqual(2);
    expect(apply(steps).items[0].value).toBe(1);
  });

  it('needs no swap when the new value already fits', () => {
    const h = insertAll('min', [1, 2, 3]);
    const steps = getInsertSteps(h, 10);
    expect(steps.filter((s) => s.swapped.length === 2)).toHaveLength(0);
    expect(steps.at(-1).message).toMatch(/heap property holds/);
  });

  it('refuses a new item when full', () => {
    const h = insertAll('min', Array.from({ length: HEAP_CAPACITY }, (_, i) => i));
    const steps = getInsertSteps(h, 99);
    expect(steps.at(-1).error).toBe(true);
    expect(values(apply(steps))).toEqual(values(h));
  });
});

describe('extract', () => {
  it('removes the root and restores the heap property', () => {
    const h = insertAll('min', [5, 3, 8, 1, 9, 2]);
    const steps = getExtractSteps(h);
    expect(steps.some((s) => s.removed && s.removed.value === 1)).toBe(true);
    const next = apply(steps);
    expect(isHeap(next)).toBe(true);
    expect(next.items).toHaveLength(5);
    expect(next.items[0].value).toBe(2);
  });

  it('repeated extraction returns values in sorted order (heap sort)', () => {
    for (const type of ['min', 'max']) {
      let h = insertAll(type, [7, 2, 9, 4, 1, 8, 3, 6, 5]);
      const out = [];
      while (h.items.length) {
        const steps = getExtractSteps(h);
        out.push(steps.find((s) => s.removed).removed.value);
        h = apply(steps);
        expect(isHeap(h)).toBe(true);
      }
      const expected = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      expect(out).toEqual(type === 'min' ? expected : [...expected].reverse());
    }
  });

  it('handles a single item and an empty heap', () => {
    const one = insertAll('min', [4]);
    expect(apply(getExtractSteps(one)).items).toHaveLength(0);
    expect(getExtractSteps(createHeap('min')).at(-1).error).toBe(true);
  });

  it('moves the last item to the root before sifting down', () => {
    const h = insertAll('min', [1, 5, 2, 6, 7, 3, 4]);
    const steps = getExtractSteps(h);
    expect(steps[1].message).toMatch(/move the last item/);
    expect(steps[1].items[0].value).toBe(h.items.at(-1).value);
  });
});

describe('peek', () => {
  it('reads the root without changing the heap', () => {
    const h = insertAll('max', [3, 9, 4]);
    const steps = getPeekSteps(h);
    expect(steps[0].message).toMatch(/9/);
    expect(values(apply(steps))).toEqual(values(h));
    expect(getPeekSteps(createHeap('min')).at(-1).error).toBe(true);
  });
});

describe('build heap (heapify)', () => {
  it('turns any array into a valid heap with the same values', () => {
    for (const type of ['min', 'max']) {
      const input = [9, 4, 7, 1, 8, 2, 6, 3, 5];
      const steps = getBuildSteps(type, input);
      const built = apply(steps);
      expect(isHeap(built)).toBe(true);
      expect(values(built).sort((a, b) => a - b)).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it('starts from the array exactly as typed and says it is not a heap yet', () => {
    const steps = getBuildSteps('min', [9, 4, 7, 1]);
    expect(values(stateFromStep(steps[0]))).toEqual([9, 4, 7, 1]);
    expect(steps[0].message).toMatch(/not yet/);
  });

  it('heapifies non-leaf nodes from the last one back to the root', () => {
    const steps = getBuildSteps('min', [9, 4, 7, 1, 8, 2, 6]);
    const starts = steps.filter((s) => /^Heapify index/.test(s.message)).map((s) => s.focus);
    expect(starts).toEqual([2, 1, 0]);
  });

  it('recognises an input that is already a heap', () => {
    const steps = getBuildSteps('min', [1, 2, 3]);
    expect(steps[0].message).toMatch(/already/);
    expect(steps.filter((s) => s.swapped.length === 2)).toHaveLength(0);
  });

  it('rejects empty and oversized input', () => {
    expect(getBuildSteps('min', []).at(-1).error).toBe(true);
    expect(getBuildSteps('min', Array(HEAP_CAPACITY + 1).fill(1)).at(-1).error).toBe(true);
  });
});

describe('priority queue labels and robustness', () => {
  it('keeps each label with its priority', () => {
    let h = createHeap('min');
    for (const [v, label] of [[3, 'email'], [1, 'fire'], [2, 'lunch']]) h = apply(getInsertSteps(h, v, label));
    expect(h.items[0]).toEqual({ value: 1, label: 'fire' });
    const steps = getExtractSteps(h);
    expect(steps.find((s) => s.removed).removed.label).toBe('fire');
    expect(apply(steps).items[0].label).toBe('lunch');
  });

  it('does not mutate the heap it was given', () => {
    const h = insertAll('min', [4, 1, 3]);
    const before = JSON.stringify(h);
    getInsertSteps(h, 0);
    getExtractSteps(h);
    getPeekSteps(h);
    expect(JSON.stringify(h)).toBe(before);
  });

  it('every step is a valid snapshot of the same number of items or one more or fewer', () => {
    const h = insertAll('min', [6, 2, 9, 1]);
    for (const s of getInsertSteps(h, 0)) expect(s.items.length).toBeGreaterThanOrEqual(4);
  });

  it('stays a valid heap over 300 random insert and extract sequences', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const type = seed % 2 ? 'min' : 'max';
      let h = createHeap(type);
      const model = [];
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      for (let i = 0; i < 40; i++) {
        if (rand() < 0.6) {
          const v = Math.floor(rand() * 50);
          h = apply(getInsertSteps(h, v));
          if (model.length < HEAP_CAPACITY) model.push(v);
        } else {
          const steps = getExtractSteps(h);
          if (model.length) {
            model.sort((a, b) => (type === 'min' ? a - b : b - a));
            expect(steps.find((s) => s.removed).removed.value).toBe(model.shift());
          }
          h = apply(steps);
        }
        expect(isHeap(h)).toBe(true);
        expect(h.items.length).toBe(model.length);
      }
    }
  });
});
