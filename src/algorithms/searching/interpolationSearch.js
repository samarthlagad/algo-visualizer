import { LINES } from '../../data/pseudocode.js';

const L = LINES.interpolation;

/** Interpolation search on a sorted array: guess where the target should be from the values at both ends. */
export function getInterpolationSearchSteps(input, target) {
  const arr = [...input];
  const steps = [];
  const eliminated = new Set();
  const n = arr.length;

  let low = 0;
  let high = n - 1;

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
      ...extra,
    });

  record(L.start, {
    note:
      n === 0
        ? 'The array is empty, so there is nothing to search.'
        : `Search for ${target}. Instead of always checking the middle, interpolation search estimates where ${target} should sit from the values at both ends of the range.`,
  });

  if (n === 0) {
    record(L.notFound, { note: `${target} is not in the array.` });
    return steps;
  }

  record(L.init, { low, high, note: `Start with the whole array: low = 0 and high = ${n - 1}.` });

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    let pos;
    let formula;
    if (arr[high] === arr[low]) {
      pos = low;
      formula = `Every value in the range is ${arr[low]}, so the estimate is simply index ${low}.`;
    } else {
      pos = low + Math.floor(((target - arr[low]) * (high - low)) / (arr[high] - arr[low]));
      formula = `Estimate: ${low} + floor((${target} - ${arr[low]}) * (${high} - ${low}) / (${arr[high]} - ${arr[low]})) = index ${pos}.`;
    }

    record(L.mid, {
      current: pos,
      mid: pos,
      low,
      high,
      note: `${target} lies between ${arr[low]} and ${arr[high]}. ${formula} Is ${arr[pos]} equal to ${target}?`,
    });

    if (arr[pos] === target) {
      record(L.found, { found: pos, low, high, mid: pos, note: `Found ${target} at index ${pos}.` });
      return steps;
    }

    if (arr[pos] < target) {
      for (let i = low; i <= pos; i++) eliminated.add(i);
      low = pos + 1;
      record(L.goRight, {
        low: low <= high ? low : null,
        high: low <= high ? high : null,
        note: `${arr[pos]} is smaller than ${target}, so ${target} can only be to the right. Set low to ${low}.`,
      });
    } else {
      for (let i = pos; i <= high; i++) eliminated.add(i);
      high = pos - 1;
      record(L.goLeft, {
        low: low <= high ? low : null,
        high: low <= high ? high : null,
        note: `${arr[pos]} is larger than ${target}, so ${target} can only be to the left. Set high to ${high}.`,
      });
    }
  }

  let reason;
  if (low > high) reason = 'The range is empty.';
  else if (target < arr[low]) reason = `${target} is smaller than ${arr[low]}, the smallest value left in the range.`;
  else reason = `${target} is larger than ${arr[high]}, the largest value left in the range.`;
  for (let i = 0; i < n; i++) eliminated.add(i);
  record(L.notFound, { note: `${reason} So ${target} cannot be in the array.` });

  return steps;
}
