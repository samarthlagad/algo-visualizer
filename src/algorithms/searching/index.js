import { getLinearSearchSteps } from './linearSearch.js';
import { getBinarySearchSteps } from './binarySearch.js';
import { getBinarySearchRecursiveSteps } from './binarySearchRecursive.js';
import { getJumpSearchSteps } from './jumpSearch.js';
import { getInterpolationSearchSteps } from './interpolationSearch.js';

export const SEARCH_ALGORITHMS = {
  linear: getLinearSearchSteps,
  binary: getBinarySearchSteps,
  binaryRecursive: getBinarySearchRecursiveSteps,
  jump: getJumpSearchSteps,
  interpolation: getInterpolationSearchSteps,
};

/** These skip over elements by reasoning about order, so they only work on an ascending array. */
export const REQUIRES_SORTED = new Set(['binary', 'binaryRecursive', 'jump', 'interpolation']);
