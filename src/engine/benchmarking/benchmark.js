import { PLAIN_SORTS } from './plainSorts.js';
import { generateInput } from './inputPatterns.js';
import { median, mean, stddev } from './stats.js';

const defaultNow = () => performance.now();

export function getEnvironment() {
  const nav = typeof navigator !== 'undefined' ? navigator : {};
  return {
    userAgent: nav.userAgent ?? 'unknown',
    cores: nav.hardwareConcurrency ?? null,
    timerSource: 'performance.now()',
  };
}

function isSortedAscending(arr) {
  for (let i = 1; i < arr.length; i++) if (arr[i - 1] > arr[i]) return false;
  return true;
}

function sameElements(sortedResult, original) {
  const expected = [...original].sort((a, b) => a - b);
  return expected.length === sortedResult.length && expected.every((v, i) => v === sortedResult[i]);
}

/**
 * Measures one algorithm on one input.
 *
 * What is timed: only the sort call. Input generation, array copies and the
 * correctness check all happen outside the clock.
 *
 * Why batching: browsers coarsen performance.now(), and a 100-element sort can
 * finish faster than the timer can resolve. If one run is shorter than
 * minSampleMs, each sample times several runs on fresh copies and divides.
 *
 * config: { algorithm, size, pattern, repetitions, warmup, seed, minSampleMs }
 */
export function runBenchmark(config, { now = defaultNow } = {}) {
  const {
    algorithm,
    size,
    pattern = 'random',
    repetitions = 5,
    warmup = 2,
    seed = 1,
    minSampleMs = 5,
  } = config;

  const entry = PLAIN_SORTS[algorithm];
  if (!entry) throw new Error(`Unknown algorithm: ${algorithm}`);
  if (!Number.isInteger(repetitions) || repetitions < 1) {
    throw new Error('repetitions must be a positive integer');
  }

  // ---- Setup (not timed) ----
  const setupStart = now();
  const input = generateInput(pattern, size, seed);
  const setupMs = now() - setupStart;

  // ---- Verification run (not timed): correctness and operation counts ----
  const checkCopy = input.slice();
  const counts = entry.sort(checkCopy);
  const correct = isSortedAscending(checkCopy) && sameElements(checkCopy, input);

  // ---- Warm-up so the JIT has compiled the function (not recorded) ----
  for (let w = 0; w < warmup; w++) entry.sort(input.slice());

  // ---- Calibrate how many runs one sample needs ----
  // Take the fastest of three probes so one garbage-collection pause cannot fool us.
  let probeMs = Infinity;
  for (let p = 0; p < 3; p++) {
    const probe = input.slice();
    const probeStart = now();
    entry.sort(probe);
    probeMs = Math.min(probeMs, Math.max(now() - probeStart, 1e-6));
  }
  const innerLoops = Math.min(1000, Math.max(1, Math.ceil(minSampleMs / probeMs)));

  // ---- Timed samples ----
  const samplesMs = [];
  for (let r = 0; r < repetitions; r++) {
    const copies = Array.from({ length: innerLoops }, () => input.slice());
    const start = now();
    for (let c = 0; c < innerLoops; c++) entry.sort(copies[c]);
    const end = now();
    samplesMs.push((end - start) / innerLoops);
  }

  return {
    algorithm,
    name: entry.name,
    size,
    pattern,
    seed,
    repetitions,
    warmup,
    innerLoops,
    samplesMs,
    medianMs: median(samplesMs),
    meanMs: mean(samplesMs),
    stddevMs: stddev(samplesMs),
    minMs: Math.min(...samplesMs),
    maxMs: Math.max(...samplesMs),
    setupMs,
    ...counts,
    correct,
  };
}
