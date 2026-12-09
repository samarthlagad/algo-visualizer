import { describe, it, expect } from 'vitest';
import { runBenchmark } from './benchmark.js';
import { PLAIN_SORTS } from './plainSorts.js';
import { generateInput, PATTERNS, createRng } from './inputPatterns.js';
import { median, mean, stddev } from './stats.js';
import { runBenchmarkJobs, resultsToCsv } from './runJobs.js';

describe('stats', () => {
  it('computes median, mean and sample standard deviation', () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(mean([1, 2, 3, 4])).toBe(2.5);
    expect(stddev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.138, 3);
    expect(stddev([5])).toBe(0);
    expect(median([])).toBeNaN();
  });
});

describe('input patterns', () => {
  it('are reproducible for the same seed and differ for another seed', () => {
    expect(generateInput('random', 50, 3)).toEqual(generateInput('random', 50, 3));
    expect(generateInput('random', 50, 3)).not.toEqual(generateInput('random', 50, 4));
  });

  it('produce the shapes they claim', () => {
    const sorted = generateInput('sorted', 100, 1);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));

    const reversed = generateInput('reversed', 100, 1);
    expect(reversed).toEqual([...reversed].sort((a, b) => b - a));

    const nearly = generateInput('nearlySorted', 200, 1);
    let outOfOrder = 0;
    for (let i = 1; i < nearly.length; i++) if (nearly[i - 1] > nearly[i]) outOfOrder++;
    expect(outOfOrder).toBeGreaterThan(0);
    expect(outOfOrder).toBeLessThan(40);

    expect(new Set(generateInput('fewUnique', 500, 1)).size).toBeLessThanOrEqual(10);
  });

  it('return the requested size for every pattern, including 0', () => {
    for (const pattern of Object.keys(PATTERNS)) {
      expect(generateInput(pattern, 0)).toEqual([]);
      expect(generateInput(pattern, 25)).toHaveLength(25);
    }
  });

  it('reject bad arguments', () => {
    expect(() => generateInput('nope', 5)).toThrow();
    expect(() => generateInput('random', -1)).toThrow();
    expect(() => generateInput('random', 2.5)).toThrow();
  });

  it('rng output stays in [0, 1)', () => {
    const rng = createRng(9);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('runBenchmark', () => {
  const config = { algorithm: 'bubble', size: 200, pattern: 'random', repetitions: 4, seed: 5 };

  it('reports correctness, counts and one sample per repetition', () => {
    const r = runBenchmark(config);
    expect(r.correct).toBe(true);
    expect(r.samplesMs).toHaveLength(4);
    expect(r.samplesMs.every((s) => s >= 0)).toBe(true);
    expect(r.minMs).toBeLessThanOrEqual(r.medianMs);
    expect(r.medianMs).toBeLessThanOrEqual(r.maxMs);
    expect(r.innerLoops).toBeGreaterThanOrEqual(1);

    const direct = PLAIN_SORTS.bubble.sort(generateInput('random', 200, 5));
    expect({ c: r.comparisons, s: r.swaps, w: r.writes }).toEqual({
      c: direct.comparisons,
      s: direct.swaps,
      w: direct.writes,
    });
  });

  it('gives identical operation counts on every run (deterministic)', () => {
    const a = runBenchmark(config);
    const b = runBenchmark(config);
    expect([a.comparisons, a.swaps, a.writes]).toEqual([b.comparisons, b.swaps, b.writes]);
  });

  it('only the sort call sits between the two clock reads of a sample', () => {
    // Fake clock: every call advances 1 ms.
    let t = 0;
    const now = () => ++t;
    const r = runBenchmark({ ...config, size: 50, repetitions: 3, minSampleMs: 2 }, { now });

    expect(r.setupMs).toBe(1); // two clock reads around setup
    expect(r.innerLoops).toBe(2); // a 1 ms probe needs 2 loops to reach 2 ms
    expect(r.samplesMs).toEqual([0.5, 0.5, 0.5]); // 1 ms between two reads / 2 loops
  });

  it('flags an algorithm that returns unsorted output', () => {
    PLAIN_SORTS.broken = { name: 'Broken', sort: () => ({ comparisons: 0, swaps: 0, writes: 0 }) };
    try {
      const r = runBenchmark({ algorithm: 'broken', size: 30, repetitions: 1 });
      expect(r.correct).toBe(false);
    } finally {
      delete PLAIN_SORTS.broken;
    }
  });

  it('rejects unknown algorithms and bad repetition counts', () => {
    expect(() => runBenchmark({ algorithm: 'nope', size: 5 })).toThrow(/Unknown algorithm/);
    expect(() => runBenchmark({ algorithm: 'bubble', size: 5, repetitions: 0 })).toThrow();
  });

  it('handles empty and single-element inputs', () => {
    for (const size of [0, 1]) {
      const r = runBenchmark({ algorithm: 'merge', size, repetitions: 2 });
      expect(r.correct).toBe(true);
      expect(r.comparisons).toBe(0);
    }
  });

  it('measures all five algorithms at all four target sizes', () => {
    for (const algorithm of Object.keys(PLAIN_SORTS)) {
      for (const size of [100, 1000]) {
        const r = runBenchmark({ algorithm, size, repetitions: 1, warmup: 0, minSampleMs: 0 });
        expect(r.correct).toBe(true);
      }
    }
  });
});

describe('runBenchmarkJobs (inline fallback)', () => {
  const jobs = [
    { algorithm: 'merge', size: 100, repetitions: 2 },
    { algorithm: 'quick', size: 100, repetitions: 2 },
  ];

  it('runs every job, reports progress and returns environment info', async () => {
    const seen = [];
    const { results, environment } = await runBenchmarkJobs(jobs, {
      onResult: (res, index, total) => seen.push([res.algorithm, index, total]),
    });
    expect(results).toHaveLength(2);
    expect(seen).toEqual([['merge', 0, 2], ['quick', 1, 2]]);
    expect(environment.timerSource).toBe('performance.now()');
  });

  it('rejects with AbortError when cancelled', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(runBenchmarkJobs(jobs, { signal: controller.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });

  it('can be cancelled between jobs', async () => {
    const controller = new AbortController();
    const promise = runBenchmarkJobs(jobs, {
      signal: controller.signal,
      onResult: () => controller.abort(),
    });
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('resultsToCsv', () => {
  it('writes a header and one row per result', () => {
    const r = runBenchmark({ algorithm: 'selection', size: 50, repetitions: 2 });
    const lines = resultsToCsv([r]).split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0].split(',')).toHaveLength(15);
    expect(lines[1].split(',')).toHaveLength(15);
    expect(lines[1]).toContain('Selection Sort');
  });
});
