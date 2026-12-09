import { runBenchmark, getEnvironment } from './benchmark.js';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Runs benchmark jobs in a Web Worker. Falls back to running inline (with a
 * yield between jobs) where Workers do not exist, such as the test runner.
 *
 * options: { onResult(result, index, total), signal }
 * resolves: { results, environment }; rejects with name 'AbortError' on cancel.
 */
export function runBenchmarkJobs(jobs, { onResult, signal } = {}) {
  const abortError = () => Object.assign(new Error('Benchmark cancelled'), { name: 'AbortError' });

  if (signal?.aborted) return Promise.reject(abortError());

  if (typeof Worker === 'undefined') {
    return (async () => {
      const results = [];
      for (let i = 0; i < jobs.length; i++) {
        if (signal?.aborted) throw abortError();
        const result = runBenchmark(jobs[i]);
        results.push(result);
        onResult?.(result, i, jobs.length);
        await tick();
      }
      return { results, environment: getEnvironment() };
    })();
  }

  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../workers/benchmark.worker.js', import.meta.url), {
      type: 'module',
    });
    const results = [];

    const finish = (fn) => {
      signal?.removeEventListener('abort', onAbort);
      worker.terminate();
      fn();
    };
    const onAbort = () => finish(() => reject(abortError()));
    signal?.addEventListener('abort', onAbort);

    worker.onmessage = (event) => {
      const msg = event.data;
      if (msg.type === 'result') {
        results.push(msg.result);
        onResult?.(msg.result, msg.index, msg.total);
      } else if (msg.type === 'done') {
        finish(() => resolve({ results, environment: msg.environment }));
      } else if (msg.type === 'error') {
        finish(() => reject(new Error(msg.message)));
      }
    };
    worker.onerror = (event) => finish(() => reject(new Error(event.message || 'Worker failed')));

    worker.postMessage({ jobs });
  });
}

export function resultsToCsv(results) {
  const header = [
    'algorithm', 'pattern', 'size', 'repetitions', 'seed', 'inner_loops',
    'median_ms', 'mean_ms', 'stddev_ms', 'min_ms', 'max_ms',
    'comparisons', 'swaps', 'writes', 'correct',
  ];
  const rows = results.map((r) =>
    [
      r.name, r.pattern, r.size, r.repetitions, r.seed, r.innerLoops,
      r.medianMs.toFixed(4), r.meanMs.toFixed(4), r.stddevMs.toFixed(4),
      r.minMs.toFixed(4), r.maxMs.toFixed(4),
      r.comparisons, r.swaps, r.writes, r.correct,
    ].join(',')
  );
  return [header.join(','), ...rows].join('\n');
}
