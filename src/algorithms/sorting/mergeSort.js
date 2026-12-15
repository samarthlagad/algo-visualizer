import { LINES } from '../../data/pseudocode.js';

const L = LINES.merge;

export function getMergeSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const n = arr.length;

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: [],
    range: null,
    line: L.start,
  });

  function recordWrite(k, left, right, line) {
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [k],
      sorted: [],
      range: [left, right],
      line,
    });
  }

  function merge(left, mid, right) {
    const Left = arr.slice(left, mid + 1);
    const Right = arr.slice(mid + 1, right + 1);

    let i = 0;
    let j = 0;
    let k = left;

    while (i < Left.length && j < Right.length) {
      steps.push({
        array: [...arr],
        comparing: [left + i, mid + 1 + j],
        swapped: [],
        sorted: [],
        range: [left, right],
        line: L.compare,
      });

      if (Left[i] <= Right[j]) {
        arr[k] = Left[i];
        i++;
      } else {
        arr[k] = Right[j];
        j++;
      }

      recordWrite(k, left, right, L.write);
      k++;
    }

    while (i < Left.length) {
      arr[k] = Left[i];
      recordWrite(k, left, right, L.leftover);
      i++;
      k++;
    }

    while (j < Right.length) {
      arr[k] = Right[j];
      recordWrite(k, left, right, L.leftover);
      j++;
      k++;
    }
  }

  function mergeSort(left, right) {
    if (left >= right) return;

    const mid = Math.floor((left + right) / 2);
    mergeSort(left, mid);
    mergeSort(mid + 1, right);
    merge(left, mid, right);
  }

  if (n > 0) {
    mergeSort(0, n - 1);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    range: null,
    line: L.done,
  });

  return steps;
}
