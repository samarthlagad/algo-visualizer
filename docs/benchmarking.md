# Benchmark engine: design notes

These notes are written so they can be reused in the project report.

## Two independent engines

| | Visualization engine | Benchmark engine |
|---|---|---|
| Location | `src/algorithms/sorting/` | `src/engine/benchmarking/` |
| Output | A list of array snapshots per step | Final array plus operation counts |
| Cost | Copies the whole array at every step, O(n) memory per step | Sorts in place, O(1) extra memory (O(n) for merge sort) |
| Used for | Playback, narration, teaching | Timing and operation counts |

The visualizer cannot be benchmarked directly: at 10,000 elements bubble sort makes about 50 million
comparisons, which would mean tens of millions of array copies. The measured time would be dominated by
copying and garbage collection, not by the algorithm.

## Counting convention

Both engines use the same definitions, so their counts can be compared one-to-one.

- **Comparison:** one evaluation of `element <op> element` (or element against the pivot).
- **Swap:** one exchange of two array positions. A swap costs 2 writes.
- **Write:** one assignment into the array being sorted. Copies into temporary merge arrays are not counted.

The benchmark versions are the same algorithm variants the visualizer animates: swap-based insertion
sort, Lomuto quick sort with the last element as pivot, and top-down merge sort using `<=`.

## What the tests prove (`equivalence.test.js`)

1. Both engines produce the correct sorted output (checked separately from the counters).
2. Operation counts derived from the visualizer's steps equal the benchmark engine's counters, for every
   algorithm, on edge cases, every input pattern and 150 random arrays.
3. Counts match textbook formulas, for example selection sort always makes n(n-1)/2 comparisons.
4. Quick sort on a sorted 10,000-element input does not overflow the call stack (it is iterative).

## Timing method

- Only the sort call is inside the clock. Input generation, array copies and the correctness check
  happen outside it.
- Warm-up runs are discarded so the JavaScript engine has compiled the function.
- If one run is shorter than `minSampleMs` (5 ms), a sample times several runs on fresh copies and divides.
  This matters because browsers round `performance.now()`.
- Each experiment takes `repetitions` samples and reports the median, mean, standard deviation, min and max.
- Every algorithm in one experiment receives the same input (seeded generator).
- Work runs in a Web Worker, so the page stays responsive and can be cancelled.

## Known limitations (state these in the report)

- Each operation increments a counter, adding a small constant overhead that is the same for every algorithm.
- Timings depend on the machine, browser and what else is running. Compare algorithms within one run and
  record the environment, which the page shows under the table.
- Memory usage is not measured. Browsers do not expose a reliable per-algorithm figure.
- Benchmark algorithms are plain JavaScript on regular arrays, not typed arrays.
