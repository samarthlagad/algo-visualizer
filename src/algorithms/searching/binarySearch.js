import { LINES } from '../../data/pseudocode.js';

const L = LINES.binary;

export function getBinarySearchSteps(input, target) {
  const arr = [...input];
  const steps = [];
  const eliminated = new Set();
  const n = arr.length;

  let low = 0;
  let high = n - 1;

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

  record(L.start, { low: n > 0 ? low : null, high: n > 0 ? high : null });

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);

    record(L.mid, { current: mid, low, high, mid });

    if (arr[mid] === target) {
      record(L.found, { found: mid, low, high, mid });
      return steps;
    }

    let decisionLine;
    if (arr[mid] < target) {
      for (let i = low; i <= mid; i++) eliminated.add(i);
      low = mid + 1;
      decisionLine = L.goRight;
    } else {
      for (let i = mid; i <= high; i++) eliminated.add(i);
      high = mid - 1;
      decisionLine = L.goLeft;
    }

    record(decisionLine, {
      low: low <= high ? low : null,
      high: low <= high ? high : null,
    });
  }

  record(L.notFound);

  return steps;
}
