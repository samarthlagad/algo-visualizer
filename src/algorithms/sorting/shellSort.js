import { LINES } from '../../data/pseudocode.js';

const L = LINES.shell;

/** Shell sort with the gaps n/2, n/4, ..., 1, using swap-based insertion on each gapped sublist. */
export function getShellSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const n = arr.length;

  const gapPanel = (gap) => [{ kind: 'text', title: 'Current gap', text: `gap = ${gap}` }];

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: [], line: L.start });

  let first = true;
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      line: first ? L.gap : L.shrink,
      aux: gapPanel(gap),
      note:
        gap === 1
          ? 'The gap is 1, so this is an ordinary insertion sort. By now the array is nearly sorted, so it needs very few moves.'
          : `The gap is ${gap}. Elements ${gap} places apart are compared and swapped, which moves values long distances early on.`,
    });
    first = false;

    for (let i = gap; i < n; i++) {
      for (let j = i; j >= gap; j -= gap) {
        steps.push({
          array: [...arr],
          comparing: [j - gap, j],
          swapped: [],
          sorted: [],
          line: L.compare,
          aux: gapPanel(gap),
          note: `Compare ${arr[j - gap]} and ${arr[j]}, which are ${gap} places apart (indexes ${j - gap} and ${j}).`,
        });

        if (arr[j - gap] > arr[j]) {
          [arr[j - gap], arr[j]] = [arr[j], arr[j - gap]];
          steps.push({
            array: [...arr],
            comparing: [],
            swapped: [j - gap, j],
            sorted: [],
            line: L.swap,
            aux: gapPanel(gap),
            note: `${arr[j]} is larger than ${arr[j - gap]}, so swap them. Then check the element ${gap} places further back.`,
          });
        } else {
          break;
        }
      }
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    line: L.done,
    note: 'Sorted.',
  });

  return steps;
}
