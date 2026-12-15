/**
 * Pseudocode shown next to each visualization.
 *
 * Each row is [key, indent, text]. The step generators look lines up BY KEY
 * through LINES, so a step's `line` can never drift out of sync with the text:
 *
 *   import { LINES } from '../../data/pseudocode.js';
 *   const L = LINES.bubble;      // L.compare, L.swap, ...
 *   steps.push({ ..., line: L.compare });
 */
export const PSEUDOCODE = {
  bubble: [
    ['start', 0, 'bubbleSort(A):'],
    ['outer', 1, 'for i from 0 to n - 2:'],
    ['reset', 2, 'swapped = false'],
    ['inner', 2, 'for j from 0 to n - 2 - i:'],
    ['compare', 3, 'if A[j] > A[j + 1]:'],
    ['swap', 4, 'swap A[j] and A[j + 1]'],
    ['mark', 4, 'swapped = true'],
    ['early', 2, 'if not swapped: stop'],
    ['done', 1, 'A is sorted'],
  ],
  selection: [
    ['start', 0, 'selectionSort(A):'],
    ['outer', 1, 'for i from 0 to n - 2:'],
    ['setMin', 2, 'min = i'],
    ['inner', 2, 'for j from i + 1 to n - 1:'],
    ['compare', 3, 'if A[j] < A[min]:'],
    ['newMin', 4, 'min = j'],
    ['swap', 2, 'swap A[i] and A[min]  (if min != i)'],
    ['done', 1, 'A is sorted'],
  ],
  insertion: [
    ['start', 0, 'insertionSort(A):'],
    ['outer', 1, 'for i from 1 to n - 1:'],
    ['init', 2, 'j = i'],
    ['loop', 2, 'while j > 0:'],
    ['compare', 3, 'if A[j - 1] > A[j]:'],
    ['swap', 4, 'swap A[j - 1] and A[j]'],
    ['move', 4, 'j = j - 1'],
    ['stop', 3, 'else: stop, A[0..i] is in order'],
    ['done', 1, 'A is sorted'],
  ],
  merge: [
    ['start', 0, 'mergeSort(A, left, right):'],
    ['base', 1, 'if left >= right: return'],
    ['mid', 1, 'mid = (left + right) / 2'],
    ['recurseL', 1, 'mergeSort(A, left, mid)'],
    ['recurseR', 1, 'mergeSort(A, mid + 1, right)'],
    ['merge', 1, 'merge(A, left, mid, right)'],
    ['mergeHead', 0, 'merge(A, left, mid, right):'],
    ['copy', 1, 'L = copy of A[left..mid]'],
    ['copyR', 1, 'R = copy of A[mid + 1..right]'],
    ['loop', 1, 'while L and R both have items:'],
    ['compare', 2, 'compare the front items L[i] and R[j]'],
    ['write', 2, 'write the smaller one to A[k]'],
    ['leftover', 1, 'copy any items left in L or R to A'],
    ['done', 0, 'A is sorted'],
  ],
  quick: [
    ['start', 0, 'quickSort(A, low, high):'],
    ['base', 1, 'if low >= high: return'],
    ['partitionCall', 1, 'p = partition(A, low, high)'],
    ['recurseL', 1, 'quickSort(A, low, p - 1)'],
    ['recurseR', 1, 'quickSort(A, p + 1, high)'],
    ['partitionHead', 0, 'partition(A, low, high):'],
    ['pivot', 1, 'pivot = A[high];  i = low - 1'],
    ['loop', 1, 'for j from low to high - 1:'],
    ['compare', 2, 'if A[j] < pivot:'],
    ['swap', 3, 'i = i + 1;  swap A[i] and A[j]'],
    ['place', 1, 'swap A[i + 1] and A[high]'],
    ['ret', 1, 'return i + 1'],
    ['done', 0, 'A is sorted'],
  ],
  linear: [
    ['start', 0, 'linearSearch(A, target):'],
    ['loop', 1, 'for i from 0 to n - 1:'],
    ['compare', 2, 'if A[i] == target:'],
    ['found', 3, 'return i'],
    ['notFound', 1, 'return -1   (not found)'],
  ],
  binary: [
    ['start', 0, 'binarySearch(A, target):'],
    ['init', 1, 'low = 0;  high = n - 1'],
    ['loop', 1, 'while low <= high:'],
    ['mid', 2, 'mid = (low + high) / 2'],
    ['found', 2, 'if A[mid] == target: return mid'],
    ['goRight', 2, 'else if A[mid] < target: low = mid + 1'],
    ['goLeft', 2, 'else: high = mid - 1'],
    ['notFound', 1, 'return -1   (not found)'],
  ],
};

/** LINES.bubble.compare -> index of that row. Throws on a duplicate key. */
export const LINES = Object.fromEntries(
  Object.entries(PSEUDOCODE).map(([algo, rows]) => {
    const map = {};
    rows.forEach(([key], index) => {
      if (key in map) throw new Error(`Duplicate pseudocode key "${key}" in ${algo}`);
      map[key] = index;
    });
    return [algo, map];
  })
);
