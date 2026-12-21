/**
 * Plain (snapshot-free) sorting algorithms for benchmarking.
 *
 * COUNTING CONVENTION (shared with the visualizer, and checked by tests):
 *   comparison  one evaluation of "element <op> element" (or element <op> pivot).
 *   swap        one exchange of two positions in the array. Costs 2 writes.
 *   write       one assignment into the array being sorted. A swap is 2 writes,
 *               a merge step that places an element is 1 write.
 *               Copies into temporary merge arrays are NOT counted.
 *
 * Each function sorts the array IN PLACE and returns { comparisons, swaps, writes }.
 * Sorting in place lets the benchmark copy the input before the clock starts, so
 * copying is never part of the measured time.
 *
 * These are the SAME algorithm variants the visualizer animates (swap-based
 * insertion sort, Lomuto quick sort with the last element as pivot, top-down
 * merge sort using <=), so operation counts can be compared one-to-one.
 */

function bubbleSort(a) {
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let didSwap = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      if (a[j] > a[j + 1]) {
        const t = a[j];
        a[j] = a[j + 1];
        a[j + 1] = t;
        swaps++;
        didSwap = true;
      }
    }
    if (!didSwap) break;
  }
  return { comparisons, swaps, writes: 2 * swaps };
}

function selectionSort(a) {
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      const t = a[i];
      a[i] = a[min];
      a[min] = t;
      swaps++;
    }
  }
  return { comparisons, swaps, writes: 2 * swaps };
}

function insertionSort(a) {
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < n; i++) {
    for (let j = i; j > 0; j--) {
      comparisons++;
      if (a[j - 1] > a[j]) {
        const t = a[j - 1];
        a[j - 1] = a[j];
        a[j] = t;
        swaps++;
      } else {
        break;
      }
    }
  }
  return { comparisons, swaps, writes: 2 * swaps };
}

function mergeSort(a) {
  let comparisons = 0;
  let writes = 0;

  function sort(left, right) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    sort(left, mid);
    sort(mid + 1, right);

    const L = a.slice(left, mid + 1);
    const R = a.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    while (i < L.length && j < R.length) {
      comparisons++;
      if (L[i] <= R[j]) a[k++] = L[i++];
      else a[k++] = R[j++];
      writes++;
    }
    while (i < L.length) {
      a[k++] = L[i++];
      writes++;
    }
    while (j < R.length) {
      a[k++] = R[j++];
      writes++;
    }
  }

  if (a.length > 1) sort(0, a.length - 1);
  return { comparisons, swaps: 0, writes };
}

/**
 * Iterative (explicit stack) so a sorted or reversed input of 10,000 elements,
 * which is quick sort's worst case with a last-element pivot, cannot overflow
 * the JavaScript call stack. Operation counts do not depend on visit order.
 */
function quickSort(a) {
  let comparisons = 0;
  let swaps = 0;
  const stack = a.length > 1 ? [0, a.length - 1] : [];

  while (stack.length > 0) {
    const high = stack.pop();
    const low = stack.pop();
    if (low >= high) continue;

    const pivot = a[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      if (a[j] < pivot) {
        i++;
        if (i !== j) {
          const t = a[i];
          a[i] = a[j];
          a[j] = t;
          swaps++;
        }
      }
    }

    const p = i + 1;
    if (p !== high) {
      const t = a[p];
      a[p] = a[high];
      a[high] = t;
      swaps++;
    }

    stack.push(low, p - 1, p + 1, high);
  }
  return { comparisons, swaps, writes: 2 * swaps };
}

/**
 * Counting sort, stable. Finding the minimum and maximum is set-up and is not counted
 * as a comparison. No elements are compared with each other while sorting. The only
 * writes into the array are the n copies from the output back into A.
 */
function countingSort(a) {
  const n = a.length;
  if (n === 0) return { comparisons: 0, swaps: 0, writes: 0 };

  let min = a[0];
  let max = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < min) min = a[i];
    if (a[i] > max) max = a[i];
  }

  const count = new Array(max - min + 1).fill(0);
  for (let i = 0; i < n; i++) count[a[i] - min]++;
  for (let v = 1; v < count.length; v++) count[v] += count[v - 1];

  const output = new Array(n);
  for (let i = n - 1; i >= 0; i--) output[--count[a[i] - min]] = a[i];

  for (let i = 0; i < n; i++) a[i] = output[i];
  return { comparisons: 0, swaps: 0, writes: n };
}

/** LSD radix sort, base 10, using a stable counting pass per digit. n writes per pass. Only negatives are shifted. */
function radixSort(a) {
  const n = a.length;
  if (n === 0) return { comparisons: 0, swaps: 0, writes: 0 };

  let min = a[0];
  let max = a[0];
  for (let i = 1; i < n; i++) {
    if (a[i] < min) min = a[i];
    if (a[i] > max) max = a[i];
  }

  const shift = Math.min(0, min); // only negatives are shifted
  const maxKey = max - shift;
  const passes = Math.max(1, String(maxKey).length);
  const output = new Array(n);
  let writes = 0;

  for (let pass = 0, exp = 1; pass < passes; pass++, exp *= 10) {
    const count = new Array(10).fill(0);
    for (let i = 0; i < n; i++) count[Math.floor((a[i] - shift) / exp) % 10]++;
    for (let d = 1; d < 10; d++) count[d] += count[d - 1];
    for (let i = n - 1; i >= 0; i--) output[--count[Math.floor((a[i] - shift) / exp) % 10]] = a[i];
    for (let i = 0; i < n; i++) a[i] = output[i];
    writes += n;
  }
  return { comparisons: 0, swaps: 0, writes };
}

/** Shell sort with gaps n/2, n/4, ..., 1 and swap-based gapped insertion. */
function shellSort(a) {
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    for (let i = gap; i < n; i++) {
      for (let j = i; j >= gap; j -= gap) {
        comparisons++;
        if (a[j - gap] > a[j]) {
          const t = a[j - gap];
          a[j - gap] = a[j];
          a[j] = t;
          swaps++;
        } else {
          break;
        }
      }
    }
  }
  return { comparisons, swaps, writes: 2 * swaps };
}

export const PLAIN_SORTS = {
  bubble: { name: 'Bubble Sort', sort: bubbleSort },
  selection: { name: 'Selection Sort', sort: selectionSort },
  insertion: { name: 'Insertion Sort', sort: insertionSort },
  shell: { name: 'Shell Sort', sort: shellSort },
  merge: { name: 'Merge Sort', sort: mergeSort },
  quick: { name: 'Quick Sort', sort: quickSort },
  counting: { name: 'Counting Sort', sort: countingSort },
  radix: { name: 'Radix Sort', sort: radixSort },
};
