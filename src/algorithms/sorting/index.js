import { getBubbleSortSteps } from './bubbleSort.js';
import { getSelectionSortSteps } from './selectionSort.js';
import { getInsertionSortSteps } from './insertionSort.js';
import { getMergeSortSteps } from './mergeSort.js';
import { getQuickSortSteps } from './quickSort.js';
import { getShellSortSteps } from './shellSort.js';
import { getCountingSortSteps } from './countingSort.js';
import { getRadixSortSteps } from './radixSort.js';

export const ALGORITHMS = {
  bubble: getBubbleSortSteps,
  selection: getSelectionSortSteps,
  insertion: getInsertionSortSteps,
  shell: getShellSortSteps,
  merge: getMergeSortSteps,
  quick: getQuickSortSteps,
  counting: getCountingSortSteps,
  radix: getRadixSortSteps,
};
