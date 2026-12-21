import { describe, it, expect } from 'vitest';
import { getFibonacciSteps, getFibonacciMemoSteps, FIB_MAX_NAIVE, FIB_MAX_MEMO } from './fibonacci.js';
import { getFactorialSteps, FACTORIAL_MAX } from './factorial.js';
import { getHanoiSteps, hanoiMoveCount, HANOI_MAX_DISCS } from './hanoi.js';
import { layoutCallTree, fibValue, fibCallCount, fibMemoCallCount } from './callTree.js';
import { PSEUDOCODE, LINES } from '../../data/pseudocode.js';

const last = (steps) => steps[steps.length - 1];
const finalNodes = (steps) => last(steps).nodes;
const maxDepth = (steps) => Math.max(...steps.map((s) => s.stack.length));
const factIter = (n) => (n <= 1 ? 1 : Array.from({ length: n }, (_, i) => i + 1).reduce((a, b) => a * b));

describe('helpers', () => {
  it('fibValue and the call-count formulas', () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(fibValue)).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
    expect([0, 1, 2, 3, 4, 5].map(fibCallCount)).toEqual([1, 1, 3, 5, 9, 15]);
    expect([0, 1, 2, 3, 4, 5].map(fibMemoCallCount)).toEqual([1, 1, 3, 5, 7, 9]);
  });
});

describe('naive Fibonacci', () => {
  it.each(Array.from({ length: FIB_MAX_NAIVE + 1 }, (_, n) => n))('fib(%i) is correct and makes the predicted number of calls', (n) => {
    const steps = getFibonacciSteps(n);
    expect(last(steps).result).toBe(fibValue(n));
    expect(finalNodes(steps)).toHaveLength(fibCallCount(n));
    expect(last(steps).calls).toBe(fibCallCount(n));
    expect(last(steps).memoHits).toBe(0);
  });

  it('every call returns, and the stack ends empty', () => {
    const steps = getFibonacciSteps(6);
    expect(last(steps).stack).toEqual([]);
    expect(finalNodes(steps).every((node) => node.status === 'returned' || node.status === 'base')).toBe(true);
    expect(finalNodes(steps).every((node) => node.result !== null)).toBe(true);
  });

  it('the stack never gets deeper than n calls (one path from the root to fib(1))', () => {
    for (let n = 0; n <= FIB_MAX_NAIVE; n++) expect(maxDepth(getFibonacciSteps(n))).toBe(Math.max(1, n));
  });

  it('the first call is the root and children are the two smaller values', () => {
    const nodes = finalNodes(getFibonacciSteps(4));
    expect(nodes[0].label).toBe('fib(4)');
    expect(nodes[0].children.map((id) => nodes[id].label)).toEqual(['fib(3)', 'fib(2)']);
    expect(nodes[0].parent).toBeNull();
  });

  it('counts repeated work: fib(2) is calculated several times for n = 5', () => {
    const cells = last(getFibonacciSteps(5)).aux[1].cells;
    expect(cells.find((c) => c.label === 'fib(2)').value).toBe(3);
    expect(cells.find((c) => c.label === 'fib(1)').value).toBe(5);
    expect(cells.find((c) => c.label === 'fib(5)').value).toBe(1);
  });

  it('a result is only recorded when the call returns', () => {
    const steps = getFibonacciSteps(3);
    expect(steps[0].nodes[0].result).toBeNull();
    expect(steps[0].nodes[0].status).toBe('open');
  });

  it('rejects n outside the supported range', () => {
    expect(() => getFibonacciSteps(-1)).toThrow();
    expect(() => getFibonacciSteps(FIB_MAX_NAIVE + 1)).toThrow();
    expect(() => getFibonacciSteps(2.5)).toThrow();
  });
});

describe('memoized Fibonacci', () => {
  it.each(Array.from({ length: FIB_MAX_MEMO + 1 }, (_, n) => n))('fib(%i) is correct with about 2n - 1 calls', (n) => {
    const steps = getFibonacciMemoSteps(n);
    expect(last(steps).result).toBe(fibValue(n));
    expect(last(steps).calls).toBe(fibMemoCallCount(n));
    expect(last(steps).memoHits).toBe(Math.max(0, n - 2));
  });

  it('answers from the table without making further calls', () => {
    const nodes = finalNodes(getFibonacciMemoSteps(5));
    const hits = nodes.filter((node) => node.status === 'memo');
    expect(hits.length).toBe(3);
    hits.forEach((node) => expect(node.children).toEqual([]));
  });

  it('fills the memo table as values are stored', () => {
    const steps = getFibonacciMemoSteps(4);
    const memoCells = (s) => s.aux[1].cells.filter((c) => c.value !== null).length;
    expect(memoCells(steps[0])).toBe(0);
    expect(memoCells(last(steps))).toBe(5);
  });

  it('makes far fewer calls than plain recursion', () => {
    expect(getFibonacciMemoSteps(8).at(-1).calls).toBeLessThan(getFibonacciSteps(8).at(-1).calls / 4);
  });
});

describe('factorial', () => {
  it.each(Array.from({ length: FACTORIAL_MAX + 1 }, (_, n) => n))('%i! is correct, with a chain of calls', (n) => {
    const steps = getFactorialSteps(n);
    expect(last(steps).result).toBe(factIter(n));
    expect(last(steps).calls).toBe(Math.max(n, 1));
    expect(maxDepth(steps)).toBe(Math.max(n, 1));
    expect(last(steps).stack).toEqual([]);
  });

  it('each call has at most one child (a chain)', () => {
    finalNodes(getFactorialSteps(7)).forEach((node) => expect(node.children.length).toBeLessThanOrEqual(1));
  });

  it('the multiplication happens on the way back up', () => {
    const messages = getFactorialSteps(4).map((s) => s.message);
    expect(messages.join(' | ')).toMatch(/fact\(3\) returned 6\. Now fact\(4\) = 4 \* 6 = 24/);
  });

  it('rejects n outside the supported range', () => {
    expect(() => getFactorialSteps(-1)).toThrow();
    expect(() => getFactorialSteps(FACTORIAL_MAX + 1)).toThrow();
  });
});

describe('Tower of Hanoi', () => {
  it.each(Array.from({ length: HANOI_MAX_DISCS }, (_, i) => i + 1))('%i disc(s) take 2^n - 1 moves and end on peg C', (n) => {
    const steps = getHanoiSteps(n);
    const final = last(steps);
    expect(final.moves).toBe(hanoiMoveCount(n));
    expect(final.calls).toBe(hanoiMoveCount(n));
    expect(final.pegs.A).toEqual([]);
    expect(final.pegs.B).toEqual([]);
    expect(final.pegs.C).toEqual(Array.from({ length: n }, (_, i) => n - i));
    expect(maxDepth(steps.map((s) => ({ stack: s.aux[0].frames })))).toBe(n);
  });

  it('never puts a larger disc on a smaller one, and always moves a top disc', () => {
    for (const n of [3, 4, 5]) {
      for (const s of getHanoiSteps(n)) {
        for (const peg of ['A', 'B', 'C']) {
          const discs = s.pegs[peg];
          for (let i = 1; i < discs.length; i++) expect(discs[i]).toBeLessThan(discs[i - 1]);
        }
        const total = s.pegs.A.length + s.pegs.B.length + s.pegs.C.length;
        expect(total).toBe(n);
      }
    }
  });

  it('records each move with the disc and the pegs', () => {
    const moves = getHanoiSteps(2).filter((s) => s.moving).map((s) => `${s.moving.disc}:${s.moving.from}>${s.moving.to}`);
    expect(moves).toEqual(['1:A>B', '2:A>C', '1:B>C']);
  });

  it('the call stack empties at the end', () => {
    expect(last(getHanoiSteps(4)).aux[0].frames).toEqual([]);
  });

  it('rejects an unsupported number of discs', () => {
    expect(() => getHanoiSteps(0)).toThrow();
    expect(() => getHanoiSteps(HANOI_MAX_DISCS + 1)).toThrow();
  });
});

describe('call tree layout', () => {
  it('places leaves in distinct columns, parents above and centred over their children', () => {
    const nodes = finalNodes(getFibonacciSteps(6));
    const pos = layoutCallTree(nodes);
    expect(Object.keys(pos)).toHaveLength(nodes.length);

    const leafX = nodes.filter((n) => n.children.length === 0).map((n) => pos[n.id].x);
    expect(new Set(leafX).size).toBe(leafX.length);

    nodes.forEach((n) => {
      n.children.forEach((c) => expect(pos[c].y).toBe(pos[n.id].y + 1));
      if (n.children.length) {
        const xs = n.children.map((c) => pos[c].x);
        expect(pos[n.id].x).toBe((Math.min(...xs) + Math.max(...xs)) / 2);
      }
    });
  });

  it('no two nodes share a position', () => {
    const pos = layoutCallTree(finalNodes(getFibonacciSteps(8)));
    const keys = Object.values(pos).map((p) => `${p.x},${p.y}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('every step shares the same finished layout, so nothing jumps', () => {
    const steps = getFibonacciSteps(5);
    expect(steps.every((s) => s.layout === steps[0].layout)).toBe(true);
    expect(Object.keys(steps[0].layout)).toHaveLength(15);
  });

  it('handles a chain and an empty tree', () => {
    const chain = layoutCallTree(finalNodes(getFactorialSteps(5)));
    expect(new Set(Object.values(chain).map((p) => p.x)).size).toBe(1);
    expect(layoutCallTree([])).toEqual({});
  });
});

describe('pseudocode lines', () => {
  const cases = [
    ['fibonacci', getFibonacciSteps(5)],
    ['fibonacciMemo', getFibonacciMemoSteps(5)],
    ['factorial', getFactorialSteps(5)],
    ['hanoi', getHanoiSteps(3)],
  ];

  it.each(cases)('%s: every step points at a real line and starts on the header', (algo, steps) => {
    expect(steps[0].line).toBe(LINES[algo].start);
    for (const s of steps) {
      expect(Number.isInteger(s.line)).toBe(true);
      expect(s.line).toBeGreaterThanOrEqual(0);
      expect(s.line).toBeLessThan(PSEUDOCODE[algo].length);
    }
  });

  it('memoized steps use the hit, store and combine lines', () => {
    const used = new Set(getFibonacciMemoSteps(5).map((s) => s.line));
    for (const key of ['hit', 'base', 'left', 'right', 'combine', 'store', 'ret']) {
      expect(used.has(LINES.fibonacciMemo[key]), key).toBe(true);
    }
  });
});
