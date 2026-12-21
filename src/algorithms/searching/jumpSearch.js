import { LINES } from '../../data/pseudocode.js';

const L = LINES.jump;

/** Jump search on a sorted array: hop ahead in blocks of about sqrt(n), then scan one block. */
export function getJumpSearchSteps(input, target) {
  const arr = [...input];
  const steps = [];
  const eliminated = [];
  const n = arr.length;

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
        : `Search for ${target}. Jump search hops ahead one block at a time, then scans the one block that can hold the target.`,
  });

  if (n === 0) {
    record(L.notFound, { note: `${target} is not in the array.` });
    return steps;
  }

  const m = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0;

  record(L.init, { note: `The block size is floor(sqrt(${n})) = ${m}. That balances the number of jumps against the length of the final scan.` });

  for (;;) {
    const end = Math.min(prev + m, n) - 1;
    record(L.jump, {
      current: end,
      low: prev,
      high: end,
      note: `Check the last element of the block (indexes ${prev} to ${end}): ${arr[end]}. Is it still smaller than ${target}?`,
    });

    if (arr[end] >= target) break;

    for (let i = prev; i <= end; i++) eliminated.push(i);
    prev += m;

    if (prev >= n) {
      record(L.skip, {
        note: `${arr[end]} is smaller than ${target}, and there is no block after it, so ${target} is larger than everything in the array.`,
      });
      record(L.notFound, { note: `${target} is not in the array.` });
      return steps;
    }

    record(L.skip, {
      note: `${arr[end]} is smaller than ${target}, so ${target} cannot be in this block. Skip all ${end - (prev - m) + 1} elements and jump to the next block.`,
    });
  }

  const end = Math.min(prev + m, n) - 1;
  record(L.scan, {
    low: prev,
    high: end,
    note: `The last element of this block is not smaller than ${target}, so ${target} can only be inside it. Scan indexes ${prev} to ${end} from the left.`,
  });

  for (let i = prev; i <= end; i++) {
    record(L.scan, {
      current: i,
      low: prev,
      high: end,
      note: `Check index ${i}: is ${arr[i]} equal to ${target}?`,
    });
    if (arr[i] === target) {
      record(L.found, { found: i, low: prev, high: end, note: `Found ${target} at index ${i}.` });
      return steps;
    }
    if (arr[i] > target) break; // sorted, so it cannot appear later in the block
    eliminated.push(i);
  }

  record(L.notFound, { note: `${target} is not in the array.` });
  return steps;
}
