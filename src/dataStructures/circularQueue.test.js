import { describe, it, expect } from 'vitest';
import {
  createCircularQueue,
  getEnqueueSteps,
  getDequeueSteps,
  getPeekSteps,
  stateFromStep,
  toArray,
  assertInvariants,
  isFull,
  isEmpty,
  CQ_MIN_CAPACITY,
  CQ_MAX_CAPACITY,
} from './circularQueue.js';

const run = (q, steps) => stateFromStep(steps.at(-1));
const enq = (q, v) => run(q, getEnqueueSteps(q, v));
const deq = (q) => run(q, getDequeueSteps(q));

describe('circular queue basics', () => {
  it('starts empty with rear just behind front', () => {
    const q = createCircularQueue(5);
    expect(isEmpty(q)).toBe(true);
    expect(q.front).toBe(0);
    expect(q.rear).toBe(4);
    assertInvariants(q);
  });

  it('enqueue stores at the next slot and dequeue returns first-in first-out', () => {
    let q = createCircularQueue(4);
    for (const v of [10, 20, 30]) q = enq(q, v);
    expect(toArray(q)).toEqual([10, 20, 30]);
    expect(q.rear).toBe(2);

    const steps = getDequeueSteps(q);
    expect(steps.at(-1).removed).toBe(10);
    q = stateFromStep(steps.at(-1));
    expect(toArray(q)).toEqual([20, 30]);
    expect(q.front).toBe(1);
  });

  it('reports full and rejects an enqueue without changing anything', () => {
    let q = createCircularQueue(3);
    for (const v of [1, 2, 3]) q = enq(q, v);
    expect(isFull(q)).toBe(true);
    const steps = getEnqueueSteps(q, 4);
    expect(steps.at(-1).error).toBe(true);
    expect(steps.at(-1).message).toMatch(/full/i);
    expect(stateFromStep(steps.at(-1))).toEqual(q);
  });

  it('reports empty and rejects a dequeue or peek', () => {
    const q = createCircularQueue(3);
    expect(getDequeueSteps(q).at(-1).error).toBe(true);
    expect(getDequeueSteps(q).at(-1).message).toMatch(/empty/i);
    expect(getPeekSteps(q)[0].error).toBe(true);
  });

  it('peek does not change the queue', () => {
    const q = enq(createCircularQueue(4), 7);
    const steps = getPeekSteps(q);
    expect(steps[0].error).toBe(false);
    expect(stateFromStep(steps[0])).toEqual(q);
  });

  it('wraps the rear pointer around the end of the array and reuses freed slots', () => {
    let q = createCircularQueue(3);
    for (const v of [1, 2, 3]) q = enq(q, v);
    q = deq(q);
    q = deq(q);
    q = enq(q, 4); // goes into slot 0
    q = enq(q, 5); // goes into slot 1
    expect(q.rear).toBe(1);
    expect(q.slots).toEqual([4, 5, 3]);
    expect(toArray(q)).toEqual([3, 4, 5]);
    expect(isFull(q)).toBe(true);
    assertInvariants(q);

    const wrapStep = getEnqueueSteps(deq(deq(deq(q))), 9);
    expect(wrapStep.some((s) => s.moving === 'rear')).toBe(true);
  });

  it('mentions the wrap-around in the explanation', () => {
    let q = createCircularQueue(3);
    for (const v of [1, 2, 3]) q = enq(q, v);
    q = deq(q);
    const steps = getEnqueueSteps(q, 4);
    expect(steps.map((s) => s.message).join(' ')).toMatch(/wrapped around/);
  });

  it('does not claim a wrap-around on the very first enqueue', () => {
    const steps = getEnqueueSteps(createCircularQueue(5), 1);
    expect(steps.map((s) => s.message).join(' ')).not.toMatch(/wrapped/);
    expect(steps.at(-1).rear).toBe(0);
  });

  it('shows a plain array queue would be full while the circular one still has space', () => {
    let q = createCircularQueue(3);
    for (const v of [1, 2, 3]) q = enq(q, v);
    q = deq(q);
    expect(q.totalEnqueued).toBe(3); // a queue that never wraps has used every slot
    expect(q.size).toBeLessThan(q.capacity); // but this one has room
  });

  it('does not mutate the previous state', () => {
    const q = enq(createCircularQueue(4), 1);
    const before = JSON.stringify(q);
    getEnqueueSteps(q, 2);
    getDequeueSteps(q);
    expect(JSON.stringify(q)).toBe(before);
  });

  it('each step records the pointers as they were at that moment', () => {
    const q = enq(createCircularQueue(4), 1);
    const steps = getEnqueueSteps(q, 2);
    expect(steps[0].rear).toBe(0); // before the move
    expect(steps.at(-1).rear).toBe(1); // after
  });

  it('rejects invalid capacity', () => {
    expect(() => createCircularQueue(CQ_MIN_CAPACITY - 1)).toThrow();
    expect(() => createCircularQueue(CQ_MAX_CAPACITY + 1)).toThrow();
    expect(() => createCircularQueue(3, [1, 2, 3, 4])).toThrow();
  });
});

describe('circular queue against a reference model', () => {
  it('matches a plain array queue over 300 random operation sequences', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const capacity = 3 + (seed % 6);
      let q = createCircularQueue(capacity);
      const model = [];
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

      for (let i = 0; i < 60; i++) {
        if (rand() < 0.55) {
          const v = Math.floor(rand() * 100);
          const steps = getEnqueueSteps(q, v);
          if (model.length < capacity) model.push(v);
          else expect(steps.at(-1).error).toBe(true);
          q = stateFromStep(steps.at(-1));
        } else {
          const steps = getDequeueSteps(q);
          if (model.length > 0) {
            expect(steps.at(-1).removed).toBe(model.shift());
          } else {
            expect(steps.at(-1).error).toBe(true);
          }
          q = stateFromStep(steps.at(-1));
        }
        expect(toArray(q)).toEqual(model);
        assertInvariants(q);
      }
    }
  });
});
