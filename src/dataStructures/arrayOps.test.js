import { describe, it, expect } from 'vitest';
import {
  createArrayState,
  getInsertSteps,
  getDeleteSteps,
  getUpdateSteps,
  getTraverseSteps,
  stateFromStep,
  ARRAY_CAPACITY,
} from './arrayOps.js';

const result = (steps) => stateFromStep(steps.at(-1)).values;

describe('array operations', () => {
  const base = () => createArrayState([10, 20, 30, 40]);

  it('inserts at the front, middle and end', () => {
    expect(result(getInsertSteps(base(), 0, 5))).toEqual([5, 10, 20, 30, 40]);
    expect(result(getInsertSteps(base(), 2, 25))).toEqual([10, 20, 25, 30, 40]);
    expect(result(getInsertSteps(base(), 4, 50))).toEqual([10, 20, 30, 40, 50]);
  });

  it('shifts exactly the elements after the insertion point, last one first', () => {
    const steps = getInsertSteps(base(), 1, 99);
    const shifts = steps.filter((s) => s.from !== null);
    expect(shifts.map((s) => [s.from, s.to])).toEqual([[3, 4], [2, 3], [1, 2]]);
    expect(steps.at(-1).shifts).toBe(3);
  });

  it('needs no shifting at the end', () => {
    const steps = getInsertSteps(base(), 4, 50);
    expect(steps.filter((s) => s.from !== null)).toHaveLength(0);
    expect(steps.at(-1).message).toMatch(/0 shifts/);
  });

  it('shows the duplicated cell while an element is being copied', () => {
    const steps = getInsertSteps(base(), 0, 5);
    const first = steps.find((s) => s.from !== null);
    expect(first.cells[3]).toBe(40);
    expect(first.cells[4]).toBe(40); // copied, the original is overwritten later
  });

  it('deletes at the front, middle and end', () => {
    expect(result(getDeleteSteps(base(), 0))).toEqual([20, 30, 40]);
    expect(result(getDeleteSteps(base(), 1))).toEqual([10, 30, 40]);
    expect(result(getDeleteSteps(base(), 3))).toEqual([10, 20, 30]);
  });

  it('shifts left in order and clears the freed slot', () => {
    const steps = getDeleteSteps(base(), 1);
    expect(steps.filter((s) => s.from !== null).map((s) => [s.from, s.to])).toEqual([[2, 1], [3, 2]]);
    const last = steps.at(-1);
    expect(last.cells[3]).toBeNull();
    expect(last.length).toBe(3);
  });

  it('updates in place with no shifting', () => {
    const steps = getUpdateSteps(base(), 2, 99);
    expect(result(steps)).toEqual([10, 20, 99, 40]);
    expect(steps.at(-1).shifts).toBe(0);
  });

  it('traverses every element in order', () => {
    const steps = getTraverseSteps(base());
    expect(steps.filter((s) => s.active?.kind === 'visit').map((s) => s.active.index)).toEqual([0, 1, 2, 3]);
    expect(steps.at(-1).message).toMatch(/10, 20, 30, 40/);
  });

  it('rejects bad indexes, empty and full arrays without changing anything', () => {
    const full = createArrayState(Array.from({ length: ARRAY_CAPACITY }, (_, i) => i));
    const cases = [
      getInsertSteps(base(), 9, 1),
      getInsertSteps(base(), -1, 1),
      getInsertSteps(base(), 1.5, 1),
      getInsertSteps(full, 0, 1),
      getDeleteSteps(base(), 4),
      getDeleteSteps(createArrayState([]), 0),
      getUpdateSteps(base(), 4, 1),
      getUpdateSteps(createArrayState([]), 0, 1),
      getTraverseSteps(createArrayState([])),
    ];
    for (const steps of cases) expect(steps.at(-1).error).toBe(true);
    expect(result(getInsertSteps(full, 0, 1))).toEqual(full.values);
  });

  it('does not mutate the state it was given', () => {
    const s = base();
    const before = JSON.stringify(s);
    getInsertSteps(s, 1, 9);
    getDeleteSteps(s, 1);
    getUpdateSteps(s, 1, 9);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('matches Array.splice over 300 random operation sequences', () => {
    for (let seed = 1; seed <= 300; seed++) {
      let state = createArrayState([]);
      const model = [];
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      for (let i = 0; i < 40; i++) {
        const r = rand();
        const n = model.length;
        const v = Math.floor(rand() * 50);
        let steps;
        if (r < 0.45) {
          const at = Math.floor(rand() * (n + 1));
          steps = getInsertSteps(state, at, v);
          if (n < ARRAY_CAPACITY) model.splice(at, 0, v);
        } else if (r < 0.85) {
          const at = Math.floor(rand() * (n + 1));
          steps = getDeleteSteps(state, at);
          if (at < n) model.splice(at, 1);
        } else {
          const at = Math.floor(rand() * (n + 1));
          steps = getUpdateSteps(state, at, v);
          if (at < n) model[at] = v;
        }
        state = stateFromStep(steps.at(-1));
        expect(state.values).toEqual(model);
      }
    }
  });
});
