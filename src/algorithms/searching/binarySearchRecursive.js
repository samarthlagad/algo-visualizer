import { LINES } from '../../data/pseudocode.js';

const L = LINES.binaryRecursive;

/**
 * Binary search written recursively. Besides the usual probe and discard steps
 * it records each call being made (pushed onto the call stack) and each call
 * returning its result to the call that made it (popped off).
 */
export function getBinarySearchRecursiveSteps(input, target) {
  const arr = [...input];
  const steps = [];
  const eliminated = new Set();
  const frames = [];
  const n = arr.length;

  const stackPanel = () => [
    { kind: 'stack', title: 'Call stack', frames: frames.map((f) => `binarySearch(low=${f.low}, high=${f.high})`) },
  ];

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
      aux: stackPanel(),
      ...extra,
    });

  const returnToCaller = (result) => {
    const frame = frames.pop();
    record(L.returnUp, {
      found: result >= 0 ? result : null,
      note:
        frames.length === 0
          ? `The first call returns ${result} as the final answer.`
          : `binarySearch(low=${frame.low}, high=${frame.high}) returns ${result} to the call that made it.`,
    });
  };

  function search(low, high) {
    frames.push({ low, high });

    if (low > high) {
      for (let i = 0; i < n; i++) eliminated.add(i);
      record(L.notFound, {
        note: `low (${low}) is greater than high (${high}), so the range is empty. Base case: return -1.`,
      });
      returnToCaller(-1);
      return -1;
    }

    const mid = low + Math.floor((high - low) / 2);
    record(L.mid, {
      current: mid,
      mid,
      low,
      high,
      note: `Call number ${frames.length}: range is indexes ${low} to ${high}, so the middle is ${mid}. Is ${arr[mid]} equal to ${target}?`,
    });

    if (arr[mid] === target) {
      record(L.found, { found: mid, low, high, mid, note: `${arr[mid]} equals ${target}. Base case: return ${mid}.` });
      returnToCaller(mid);
      return mid;
    }

    let result;
    if (arr[mid] < target) {
      for (let i = low; i <= mid; i++) eliminated.add(i);
      record(L.goRight, {
        low: mid + 1 <= high ? mid + 1 : null,
        high: mid + 1 <= high ? high : null,
        note: `${arr[mid]} is smaller than ${target}, so make a new call on the right half: binarySearch(low=${mid + 1}, high=${high}).`,
      });
      result = search(mid + 1, high);
    } else {
      for (let i = mid; i <= high; i++) eliminated.add(i);
      record(L.goLeft, {
        low: low <= mid - 1 ? low : null,
        high: low <= mid - 1 ? mid - 1 : null,
        note: `${arr[mid]} is larger than ${target}, so make a new call on the left half: binarySearch(low=${low}, high=${mid - 1}).`,
      });
      result = search(low, mid - 1);
    }

    returnToCaller(result);
    return result;
  }

  record(L.start, {
    note:
      n === 0
        ? 'The array is empty, so there is nothing to search.'
        : `Search for ${target}. Each call looks at the middle, then calls itself on one half.`,
  });
  search(0, n - 1);

  return steps;
}
