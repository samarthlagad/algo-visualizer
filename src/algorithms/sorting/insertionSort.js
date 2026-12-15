import { LINES } from '../../data/pseudocode.js';

const L = LINES.insertion;

export function getInsertionSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const n = arr.length;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: n > 0 ? [0] : [],
    line: L.start,
  });

  for (let i = 1; i < n; i++) {
    const currentSorted = Array.from({ length: i }, (_, idx) => idx);

    for (let j = i; j > 0; j--) {
      steps.push({
        array: [...arr],
        comparing: [j - 1, j],
        swapped: [],
        sorted: [...currentSorted],
        line: L.compare,
      });

      if (arr[j - 1] > arr[j]) {
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];

        steps.push({
          array: [...arr],
          comparing: [],
          swapped: [j - 1, j],
          sorted: [...currentSorted],
          line: L.swap,
        });
      } else {
        break;
      }
    }

    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      line: L.outer,
    });
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    line: L.done,
  });

  return steps;
}
