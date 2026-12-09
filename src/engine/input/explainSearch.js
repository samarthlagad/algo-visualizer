import { isSortedAscending } from './parseArrayInput.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function neighbours(array, target) {
  let below = null;
  let above = null;
  for (const v of array) {
    if (v < target && (below === null || v > below)) below = v;
    if (v > target && (above === null || v < above)) above = v;
  }
  return { below, above };
}

/**
 * Describes the outcome of a finished search in plain language.
 * Returns { found, index, comparisons, summary, why }.
 */
export function explainSearchResult({ algo, array, target, steps }) {
  const last = steps[steps.length - 1];
  const comparisons = steps.filter((s) => s.current !== null).length;
  const found = last.found !== null;
  const n = array.length;

  const summary = found
    ? `Found ${target} at index ${last.found} after ${plural(comparisons, 'comparison')}.`
    : `${target} is not in the array. Checked after ${plural(comparisons, 'comparison')}.`;

  let why;

  if (n === 0) {
    why = 'The array is empty, so there is nothing to search.';
  } else if (algo === 'binary') {
    if (!isSortedAscending(array)) {
      why = 'Binary search only works on a sorted array, so this result cannot be trusted.';
    } else if (found) {
      why =
        `Binary search compares the target with the middle of the remaining range and throws away the half ` +
        `that cannot contain it. After ${plural(comparisons, 'check')}, the middle element (index ${last.found}) ` +
        `equals ${target}. Doubling the array size adds only one more check.`;
    } else {
      const { below, above } = neighbours(array, target);
      let place;
      if (below === null) place = `It is smaller than every element, so it would come first.`;
      else if (above === null) place = `It is larger than every element, so it would come last.`;
      else place = `It would belong between ${below} and ${above}, but no element equals it.`;
      why =
        `Each check discarded half of the range until nothing was left, after ${plural(comparisons, 'check')}. ` +
        `With no values left to look at, ${target} cannot be in the array. ${place}`;
    }
  } else if (found) {
    const later = array.indexOf(target, last.found + 1);
    why =
      `Linear search looks at each position from the left. At index ${last.found} the value ${array[last.found]} ` +
      `equals ${target}, so it stops there after ${plural(comparisons, 'comparison')}.` +
      (later !== -1 ? ` ${target} also appears at index ${later}, but linear search stops at the first match.` : '');
  } else {
    why =
      `Linear search checked all ${plural(n, 'position')} from left to right and none held ${target}. ` +
      `It can only be sure a value is missing after looking at every element, which is why a miss is its worst case.`;
  }

  return { found, index: last.found, comparisons, summary, why };
}
