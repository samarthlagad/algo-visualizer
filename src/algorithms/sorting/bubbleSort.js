import { LINES } from '../../data/pseudocode.js';

const L = LINES.bubble;

export function getBubbleSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const sorted = [];
  const n = arr.length;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [],
    line: L.start,
  });

  let exitLine = L.done;

  for (let i = 0; i < n - 1; i++) {
    let didSwap = false;

    for (let j = 0; j < n - 1 - i; j++) {
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapped: [],
        sorted: [...sorted],
        line: L.compare,
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        didSwap = true;

        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [j, j + 1],
          sorted: [...sorted],
          line: L.swap,
        });
      }
    }

    sorted.push(n - 1 - i);

    if (!didSwap) {
      exitLine = L.early;
      break;
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    line: exitLine,
  });

  return steps;
}
