import { runBenchmark, getEnvironment } from '../benchmarking/benchmark.js';

/**
 * Runs benchmark jobs off the main thread so the page stays responsive.
 * in:  { jobs: [config, ...] }
 * out: { type: 'result', index, total, result } for each job,
 *      then { type: 'done', environment }, or { type: 'error', message }.
 */
self.onmessage = (event) => {
  const { jobs } = event.data;
  try {
    for (let i = 0; i < jobs.length; i++) {
      const result = runBenchmark(jobs[i]);
      self.postMessage({ type: 'result', index: i, total: jobs.length, result });
    }
    self.postMessage({ type: 'done', environment: getEnvironment() });
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err?.message ?? err) });
  }
};
