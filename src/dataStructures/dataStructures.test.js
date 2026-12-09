import { describe, it, expect } from 'vitest';
import { createInitialStack, push, pop, peek, STACK_CAPACITY } from './stack.js';
import { createInitialQueue, enqueue, dequeue, QUEUE_CAPACITY } from './queue.js';
import {
  fromArray,
  toArray,
  getInsertHeadSteps,
  getInsertTailSteps,
  getInsertAtSteps,
  getDeleteValueSteps,
  getDeleteAtSteps,
  getTraverseSteps,
} from './linkedList.js';

describe('stack', () => {
  it('pops in last-in, first-out order', () => {
    let s = createInitialStack([]);
    for (const v of [1, 2, 3]) s = push(s, v);
    expect(s.items).toEqual([1, 2, 3]);
    s = pop(s);
    expect(s.items).toEqual([1, 2]);
  });

  it('reports underflow and overflow without changing items', () => {
    const empty = pop(createInitialStack([]));
    expect(empty.error).toBe(true);
    expect(empty.items).toEqual([]);

    let full = createInitialStack([]);
    for (let i = 0; i < STACK_CAPACITY; i++) full = push(full, i);
    const over = push(full, 99);
    expect(over.error).toBe(true);
    expect(over.items).toHaveLength(STACK_CAPACITY);
  });

  it('never mutates the previous state', () => {
    const a = createInitialStack([1, 2]);
    push(a, 3);
    pop(a);
    peek(a);
    expect(a.items).toEqual([1, 2]);
  });
});

describe('queue', () => {
  it('dequeues in first-in, first-out order', () => {
    let q = createInitialQueue([]);
    for (const v of [1, 2, 3]) q = enqueue(q, v);
    q = dequeue(q);
    expect(q.items).toEqual([2, 3]);
  });

  it('reports underflow and overflow', () => {
    expect(dequeue(createInitialQueue([])).error).toBe(true);
    let full = createInitialQueue([]);
    for (let i = 0; i < QUEUE_CAPACITY; i++) full = enqueue(full, i);
    expect(enqueue(full, 99).error).toBe(true);
  });
});

describe('linked list', () => {
  const list = () => fromArray([10, 25, 37]);
  const result = (steps) => toArray(steps.at(-1).head);

  it('inserts at head, tail and index', () => {
    expect(result(getInsertHeadSteps(list(), 5))).toEqual([5, 10, 25, 37]);
    expect(result(getInsertTailSteps(list(), 5))).toEqual([10, 25, 37, 5]);
    expect(result(getInsertAtSteps(list(), 1, 5))).toEqual([10, 5, 25, 37]);
  });

  it('rejects an out-of-range index', () => {
    expect(getInsertAtSteps(list(), 9, 5).at(-1).error).toBe(true);
  });

  it('deletes by value and by index', () => {
    expect(result(getDeleteValueSteps(list(), 37))).toEqual([10, 25]);
    expect(result(getDeleteValueSteps(list(), 10))).toEqual([25, 37]);
    expect(result(getDeleteAtSteps(list(), 1))).toEqual([10, 37]);
  });

  it('reports a missing value and an empty list', () => {
    expect(getDeleteValueSteps(list(), 99).at(-1).error).toBe(true);
    expect(getDeleteAtSteps(null, 0).at(-1).error).toBe(true);
  });

  it('does not mutate the original list', () => {
    const head = list();
    getInsertTailSteps(head, 5);
    getDeleteValueSteps(head, 25);
    expect(toArray(head)).toEqual([10, 25, 37]);
  });

  it('traverses every node', () => {
    expect(getTraverseSteps(list()).length).toBeGreaterThan(3);
  });
});
