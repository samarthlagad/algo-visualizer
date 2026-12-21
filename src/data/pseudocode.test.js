import { describe, it, expect } from 'vitest';
import { PSEUDOCODE, LINES } from './pseudocode.js';
import { ALGORITHMS } from '../algorithms/sorting/index.js';
import { SEARCH_ALGORITHMS } from '../algorithms/searching/index.js';
import { generateInput, PATTERNS } from '../engine/benchmarking/inputPatterns.js';

const sortingInputs = () => {
  const inputs = [[], [1], [2, 1], [5, 3, 8, 1], [1, 2, 3, 4, 5], [3, 1, 3, 2, 1]];
  for (const pattern of Object.keys(PATTERNS)) {
    for (const size of [3, 8, 21]) inputs.push(generateInput(pattern, size, 4));
  }
  return inputs;
};

describe('pseudocode data', () => {
  it('has pseudocode for every sorting and searching algorithm', () => {
    for (const key of [...Object.keys(ALGORITHMS), ...Object.keys(SEARCH_ALGORITHMS)]) {
      expect(PSEUDOCODE[key], key).toBeDefined();
      expect(PSEUDOCODE[key].length).toBeGreaterThan(3);
    }
  });

  it('every row is [key, indent, text] with a unique key', () => {
    for (const [algo, rows] of Object.entries(PSEUDOCODE)) {
      const keys = rows.map((r) => r[0]);
      expect(new Set(keys).size, algo).toBe(keys.length);
      for (const [key, indent, text] of rows) {
        expect(typeof key).toBe('string');
        expect(Number.isInteger(indent) && indent >= 0).toBe(true);
        expect(text.length).toBeGreaterThan(0);
      }
    }
  });

  it('LINES maps each key to its row index', () => {
    PSEUDOCODE.bubble.forEach(([key], i) => expect(LINES.bubble[key]).toBe(i));
  });
});

describe.each(Object.entries(ALGORITHMS))('%s sort: every step points at a real line', (key, getSteps) => {
  const rows = PSEUDOCODE[key];

  it('gives each step an integer line inside the pseudocode', () => {
    for (const input of sortingInputs()) {
      for (const step of getSteps(input)) {
        expect(Number.isInteger(step.line)).toBe(true);
        expect(step.line).toBeGreaterThanOrEqual(0);
        expect(step.line).toBeLessThan(rows.length);
      }
    }
  });

  it('starts on the header line and ends on a closing line', () => {
    const steps = getSteps([4, 2, 9, 1]);
    expect(steps[0].line).toBe(LINES[key].start);
    expect([LINES[key].done, LINES[key].early]).toContain(steps.at(-1).line);
  });

  it('highlights the compare line on comparisons and the swap or write line on changes', () => {
    for (const step of getSteps([6, 2, 9, 1, 7, 3])) {
      if (step.comparing.length === 2) expect(step.line).toBe(LINES[key].compare);
      if (step.swapped.length === 2) {
        expect([LINES[key].swap, LINES[key].place]).toContain(step.line);
      }
      if (step.swapped.length === 1) {
        expect([LINES[key].write, LINES[key].leftover]).toContain(step.line);
      }
    }
  });
});

describe('searching steps point at real lines', () => {
  const arrays = [[2, 5, 8, 12, 16, 23, 38], [7], [4, 9, 2, 9]];
  const targets = [23, 2, 38, 6, 99, 9, 7];

  it.each(Object.entries(SEARCH_ALGORITHMS))('%s', (key, getSteps) => {
    for (const arr of arrays) {
      const input = key === 'binary' ? [...arr].sort((a, b) => a - b) : arr;
      for (const target of targets) {
        const steps = getSteps(input, target);
        expect(steps[0].line).toBe(LINES[key].start);
        for (const s of steps) {
          expect(Number.isInteger(s.line)).toBe(true);
          expect(s.line).toBeLessThan(PSEUDOCODE[key].length);
        }
        const last = steps.at(-1);
        // A recursive search finishes by returning through its callers, so it ends on that line
        const closing = [last.found !== null ? LINES[key].found : LINES[key].notFound, LINES[key].returnUp];
        expect(closing).toContain(last.line);
      }
    }
  });

  it('binary search names the branch it took', () => {
    const steps = getSteps(getSteps_binary(), 6);
    const lines = new Set(steps.map((s) => s.line));
    expect(lines.has(LINES.binary.mid)).toBe(true);
    expect(lines.has(LINES.binary.goRight) || lines.has(LINES.binary.goLeft)).toBe(true);
  });
});

function getSteps(arr, target) {
  return SEARCH_ALGORITHMS.binary(arr, target);
}
function getSteps_binary() {
  return [2, 5, 8, 12, 16, 23, 38];
}
