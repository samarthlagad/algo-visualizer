import { describe, it, expect } from 'vitest';
import {
  fromArray,
  toArray,
  toArrayBackward,
  assertConsistent,
  countNodes,
  getInsertHeadSteps,
  getInsertTailSteps,
  getInsertAtSteps,
  getDeleteAtSteps,
  getDeleteValueSteps,
  getTraverseSteps,
  stateFromStep,
  DLL_CAPACITY,
} from './doublyLinkedList.js';

const result = (steps) => stateFromStep(steps.at(-1));
const check = (list, expected) => {
  assertConsistent(list);
  expect(toArray(list)).toEqual(expected);
  expect(toArrayBackward(list)).toEqual([...expected].reverse());
};

describe('doubly linked list operations', () => {
  const base = () => fromArray([10, 20, 30]);

  it('builds a consistent list from an array', () => {
    check(base(), [10, 20, 30]);
    check(fromArray([]), []);
  });

  it('inserts at the head, the tail and a position', () => {
    check(result(getInsertHeadSteps(base(), 5)), [5, 10, 20, 30]);
    check(result(getInsertTailSteps(base(), 40)), [10, 20, 30, 40]);
    check(result(getInsertAtSteps(base(), 1, 15)), [10, 15, 20, 30]);
    check(result(getInsertAtSteps(base(), 2, 25)), [10, 20, 25, 30]);
  });

  it('insert at position 0 and at the end behave like head and tail insert', () => {
    check(result(getInsertAtSteps(base(), 0, 1)), [1, 10, 20, 30]);
    check(result(getInsertAtSteps(base(), 3, 99)), [10, 20, 30, 99]);
  });

  it('inserts into an empty list', () => {
    for (const fn of [getInsertHeadSteps, getInsertTailSteps]) {
      const l = result(fn(fromArray([]), 7));
      check(l, [7]);
      expect(l.head).toBe(l.tail);
    }
  });

  it('deletes by position', () => {
    check(result(getDeleteAtSteps(base(), 0)), [20, 30]);
    check(result(getDeleteAtSteps(base(), 1)), [10, 30]);
    check(result(getDeleteAtSteps(base(), 2)), [10, 20]);
    check(result(getDeleteAtSteps(fromArray([5]), 0)), []);
  });

  it('deletes by value (first match only)', () => {
    check(result(getDeleteValueSteps(base(), 20)), [10, 30]);
    check(result(getDeleteValueSteps(fromArray([4, 9, 4]), 4)), [9, 4]);
  });

  it('reports errors without changing the list', () => {
    const cases = [
      getInsertAtSteps(base(), 9, 1),
      getInsertAtSteps(base(), -1, 1),
      getInsertAtSteps(base(), 1.5, 1),
      getDeleteAtSteps(base(), 3),
      getDeleteAtSteps(fromArray([]), 0),
      getDeleteValueSteps(base(), 99),
      getDeleteValueSteps(fromArray([]), 1),
      getTraverseSteps(fromArray([])),
    ];
    for (const steps of cases) {
      expect(steps.at(-1).error).toBe(true);
    }
    check(result(getDeleteValueSteps(base(), 99)), [10, 20, 30]);
  });

  it('refuses to grow beyond the capacity', () => {
    const full = fromArray(Array.from({ length: DLL_CAPACITY }, (_, i) => i));
    for (const steps of [getInsertHeadSteps(full, 1), getInsertTailSteps(full, 1), getInsertAtSteps(full, 2, 1)]) {
      expect(steps.at(-1).error).toBe(true);
      expect(steps.at(-1).message).toMatch(/full/);
    }
  });

  it('traverses forward and backward, naming the visited values', () => {
    const fwd = getTraverseSteps(base(), 'forward');
    expect(fwd.at(-1).message).toMatch(/forward traversal visited 3 nodes \(10, 20, 30\)/);
    const bwd = getTraverseSteps(base(), 'backward');
    expect(bwd.at(-1).message).toMatch(/backward traversal visited 3 nodes \(30, 20, 10\)/);
  });

  it('starts from the nearer end when walking to a position', () => {
    const list = fromArray([1, 2, 3, 4, 5, 6]);
    expect(getDeleteAtSteps(list, 1)[0].message).toMatch(/head/);
    expect(getDeleteAtSteps(list, 4)[0].message).toMatch(/tail/);
  });

  it('shows pointers being rewired one at a time', () => {
    const steps = getInsertAtSteps(fromArray([1, 2, 3]), 1, 9);
    const hot = steps.filter((s) => s.hot.length > 0).map((s) => `${s.hot[0].field}`);
    expect(hot).toEqual(['prev', 'next', 'next', 'prev']);

    // half-finished state: the new node points at both neighbours but they do not point back yet
    const half = steps.find((s) => s.hot[0]?.field === 'next' && s.created !== null && s.unlinked.length > 0);
    const created = half.nodes[half.created];
    expect(created.prev).not.toBeNull();
    expect(created.next).not.toBeNull();
    expect(half.nodes[created.prev].next).not.toBe(half.created);
  });

  it('does not mutate the list it was given', () => {
    const list = base();
    const before = JSON.stringify(list);
    getInsertHeadSteps(list, 1);
    getInsertTailSteps(list, 1);
    getInsertAtSteps(list, 1, 1);
    getDeleteAtSteps(list, 1);
    getDeleteValueSteps(list, 20);
    getTraverseSteps(list, 'backward');
    expect(JSON.stringify(list)).toBe(before);
  });

  it('never reuses a node id', () => {
    let list = fromArray([1, 2]);
    const ids = new Set(Object.keys(list.nodes));
    list = result(getDeleteAtSteps(list, 0));
    list = result(getInsertHeadSteps(list, 3));
    const fresh = Object.keys(list.nodes).filter((id) => !ids.has(id));
    expect(fresh).toHaveLength(1);
  });
});

describe('doubly linked list against a reference array', () => {
  it('stays consistent over 300 random operation sequences', () => {
    for (let seed = 1; seed <= 300; seed++) {
      let list = fromArray([]);
      const model = [];
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

      for (let i = 0; i < 40; i++) {
        const r = rand();
        const value = Math.floor(rand() * 20);
        const n = model.length;
        let steps;

        if (r < 0.2) {
          steps = getInsertHeadSteps(list, value);
          if (n < DLL_CAPACITY) model.unshift(value);
        } else if (r < 0.4) {
          steps = getInsertTailSteps(list, value);
          if (n < DLL_CAPACITY) model.push(value);
        } else if (r < 0.6) {
          const pos = Math.floor(rand() * (n + 1));
          steps = getInsertAtSteps(list, pos, value);
          if (n < DLL_CAPACITY) model.splice(pos, 0, value);
        } else if (r < 0.8) {
          const pos = Math.floor(rand() * (n + 1));
          steps = getDeleteAtSteps(list, pos);
          if (pos < n) model.splice(pos, 1);
        } else {
          steps = getDeleteValueSteps(list, value);
          const at = model.indexOf(value);
          if (at !== -1) model.splice(at, 1);
        }

        // every intermediate step must be internally a valid snapshot of the same nodes
        for (const s of steps) expect(s.order.every((id) => s.nodes[id])).toBe(true);

        list = stateFromStep(steps.at(-1));
        check(list, model);
        expect(countNodes(list)).toBe(model.length);
      }
    }
  });
});
