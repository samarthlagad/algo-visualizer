import { LINES } from '../../data/pseudocode.js';

const L = LINES.quick;

export function getQuickSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const sorted = [];
  const n = arr.length;

  function record(line, extra = {}) {
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [...sorted],
      range: null,
      pivot: null,
      line,
      ...extra,
    });
  }

  record(L.start);

  function partition(low, high) {
    const pivotValue = arr[high];
    let i = low - 1;

    record(L.pivot, { range: [low, high], pivot: high });

    for (let j = low; j < high; j++) {
      record(L.compare, {
        range: [low, high],
        pivot: high,
        comparing: [j, high],
      });

      if (arr[j] < pivotValue) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          record(L.swap, {
            range: [low, high],
            pivot: high,
            swapped: [i, j],
          });
        }
      }
    }

    const pivotFinalIndex = i + 1;
    if (pivotFinalIndex !== high) {
      [arr[pivotFinalIndex], arr[high]] = [arr[high], arr[pivotFinalIndex]];
    }

    sorted.push(pivotFinalIndex);

    record(L.place, {
      range: [low, high],
      pivot: pivotFinalIndex,
      swapped: pivotFinalIndex !== high ? [pivotFinalIndex, high] : [],
    });

    return pivotFinalIndex;
  }

  function quickSort(low, high) {
    if (low < high) {
      const p = partition(low, high);
      quickSort(low, p - 1);
      quickSort(p + 1, high);
    } else if (low === high && low >= 0 && low < n) {
      // A single-element range is already in its final position
      sorted.push(low);
      record(L.base, { range: [low, high] });
    }
  }

  if (n > 0) {
    quickSort(0, n - 1);
  }

  record(L.done, {
    sorted: Array.from({ length: n }, (_, idx) => idx),
  });

  return steps;
}
