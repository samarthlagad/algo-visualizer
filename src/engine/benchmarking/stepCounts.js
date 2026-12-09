/**
 * Derives operation counts from a visualizer step list, using the same
 * convention as plainSorts.js:
 *   a step with two compared indices        = 1 comparison
 *   a step with two swapped indices         = 1 swap (2 writes)
 *   a step with one written index (merge)   = 1 write
 */
export function countsFromSteps(steps) {
  let comparisons = 0;
  let swaps = 0;
  let singleWrites = 0;

  for (const step of steps) {
    if (step.comparing?.length === 2) comparisons++;
    if (step.swapped?.length === 2) swaps++;
    else if (step.swapped?.length === 1) singleWrites++;
  }
  return { comparisons, swaps, writes: 2 * swaps + singleWrites };
}
