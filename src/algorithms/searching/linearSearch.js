import { LINES } from '../../data/pseudocode.js';

const L = LINES.linear;

export function getLinearSearchSteps(input, target) {
  const arr = [...input];
  const steps = [];
  const eliminated = [];
  const n = arr.length;

  const record = (line, extra = {}) =>
    steps.push({
      array: [...arr],
      current: null,
      found: null,
      low: null,
      high: null,
      mid: null,
      eliminated: [...eliminated],
      line,
      ...extra,
    });

  record(L.start);

  for (let i = 0; i < n; i++) {
    record(L.compare, { current: i });

    if (arr[i] === target) {
      record(L.found, { found: i });
      return steps;
    }

    eliminated.push(i);
  }

  record(L.notFound);

  return steps;
}
