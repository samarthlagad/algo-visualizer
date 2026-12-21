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
  counting: [
    ['start', 0, 'countingSort(A):'],
    ['range', 1, 'min = smallest in A;  max = largest in A'],
    ['count', 1, 'for each x in A:  count[x - min] = count[x - min] + 1'],
    ['prefix', 1, 'for v from 1 to max - min:  count[v] = count[v] + count[v - 1]'],
    ['place', 1, 'for i from n - 1 down to 0:'],
    ['placeBody', 2, 'count[A[i] - min] = count[A[i] - min] - 1;  output[count[A[i] - min]] = A[i]'],
    ['write', 1, 'copy output back into A'],
    ['done', 1, 'A is sorted'],
  ],
  radix: [
    ['start', 0, 'radixSort(A):'],
    ['range', 1, 'key(x) = x, or x - smallest if there are negatives'],
    ['pass', 1, 'for each digit place exp = 1, 10, 100, ... while max key / exp > 0:'],
    ['count', 2, 'count how many keys have each digit 0 to 9 at this place'],
    ['prefix', 2, 'turn the counts into end positions'],
    ['place', 2, 'for i from n - 1 down to 0:  put A[i] in output at its digit position (stable)'],
    ['write', 2, 'copy output back into A'],
    ['done', 1, 'A is sorted'],
  ],
  shell: [
    ['start', 0, 'shellSort(A):'],
    ['gap', 1, 'gap = floor(n / 2)'],
    ['loop', 1, 'while gap > 0:'],
    ['outer', 2, 'for i from gap to n - 1:'],
    ['init', 3, 'j = i'],
    ['compare', 3, 'while j >= gap and A[j - gap] > A[j]:'],
    ['swap', 4, 'swap A[j - gap] and A[j]'],
    ['move', 4, 'j = j - gap'],
    ['shrink', 2, 'gap = floor(gap / 2)'],
    ['done', 1, 'A is sorted'],
  ],
  jump: [
    ['start', 0, 'jumpSearch(A, target):   (A must be sorted)'],
    ['init', 1, 'm = floor(sqrt(n));  prev = 0'],
    ['jump', 1, 'while A[min(prev + m, n) - 1] < target:'],
    ['skip', 2, 'prev = prev + m;  if prev >= n: return -1'],
    ['scan', 1, 'for i from prev to min(prev + m, n) - 1:'],
    ['found', 2, 'if A[i] == target: return i'],
    ['notFound', 1, 'return -1   (not found)'],
  ],
  interpolation: [
    ['start', 0, 'interpolationSearch(A, target):   (A must be sorted)'],
    ['init', 1, 'low = 0;  high = n - 1'],
    ['loop', 1, 'while low <= high and A[low] <= target <= A[high]:'],
    ['mid', 2, 'pos = low + (target - A[low]) * (high - low) / (A[high] - A[low])'],
    ['found', 2, 'if A[pos] == target: return pos'],
    ['goRight', 2, 'else if A[pos] < target: low = pos + 1'],
    ['goLeft', 2, 'else: high = pos - 1'],
    ['notFound', 1, 'return -1   (not found)'],
  ],
  binaryRecursive: [
    ['start', 0, 'binarySearch(A, target, low, high):   (A must be sorted)'],
    ['notFound', 1, 'if low > high: return -1'],
    ['mid', 1, 'mid = (low + high) / 2'],
    ['found', 1, 'if A[mid] == target: return mid'],
    ['goRight', 1, 'else if A[mid] < target: return binarySearch(A, target, mid + 1, high)'],
    ['goLeft', 1, 'else: return binarySearch(A, target, low, mid - 1)'],
    ['returnUp', 1, '(each call hands its result back to the call that made it)'],
  ],
  factorial: [
    ['start', 0, 'fact(n):'],
    ['base', 1, 'if n <= 1: return 1'],
    ['call', 1, 'r = fact(n - 1)'],
    ['ret', 1, 'return n * r'],
  ],
  fibonacci: [
    ['start', 0, 'fib(n):'],
    ['base', 1, 'if n <= 1: return n'],
    ['left', 1, 'a = fib(n - 1)'],
    ['right', 1, 'b = fib(n - 2)'],
    ['ret', 1, 'return a + b'],
  ],
  fibonacciMemo: [
    ['start', 0, 'fib(n, memo):'],
    ['hit', 1, 'if n is in memo: return memo[n]'],
    ['base', 1, 'if n <= 1: result = n'],
    ['else', 1, 'else:'],
    ['left', 2, 'a = fib(n - 1, memo)'],
    ['right', 2, 'b = fib(n - 2, memo)'],
    ['combine', 2, 'result = a + b'],
    ['store', 1, 'memo[n] = result'],
    ['ret', 1, 'return result'],
  ],
  hanoi: [
    ['start', 0, 'hanoi(n, from, to, via):'],
    ['base', 1, 'if n == 1: move disc 1 from -> to; return'],
    ['first', 1, 'hanoi(n - 1, from, via, to)'],
    ['move', 1, 'move disc n from -> to'],
    ['second', 1, 'hanoi(n - 1, via, to, from)'],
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
