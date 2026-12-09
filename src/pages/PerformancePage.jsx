import { useMemo, useRef, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import Narration from '../components/Narration';
import { PLAIN_SORTS } from '../engine/benchmarking/plainSorts';
import { PATTERNS } from '../engine/benchmarking/inputPatterns';
import { runBenchmarkJobs, resultsToCsv } from '../engine/benchmarking/runJobs';

const SIZES = [100, 1000, 5000, 10000];
const REPETITIONS = [3, 5, 9];

const fmtMs = (ms) => (ms < 0.01 ? ms.toFixed(4) : ms < 10 ? ms.toFixed(3) : ms.toFixed(1));
const fmtInt = (n) => n.toLocaleString('en-US');

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function PerformancePage() {
  const [algorithms, setAlgorithms] = useState(Object.keys(PLAIN_SORTS));
  const [sizes, setSizes] = useState(SIZES);
  const [pattern, setPattern] = useState('random');
  const [repetitions, setRepetitions] = useState(5);

  const [status, setStatus] = useState('idle'); // idle | running | done | cancelled | error
  const [results, setResults] = useState([]);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [environment, setEnvironment] = useState(null);
  const [error, setError] = useState('');
  const controllerRef = useRef(null);

  const isRunning = status === 'running';
  const canRun = algorithms.length > 0 && sizes.length > 0 && !isRunning;

  const handleRun = async () => {
    // Same seed for every job, so each algorithm sorts exactly the same input.
    const jobs = [...sizes]
      .sort((a, b) => a - b)
      .flatMap((size) =>
        algorithms.map((algorithm) => ({ algorithm, size, pattern, repetitions, seed: 1 }))
      );

    const controller = new AbortController();
    controllerRef.current = controller;
    setResults([]);
    setEnvironment(null);
    setError('');
    setProgress({ done: 0, total: jobs.length });
    setStatus('running');

    try {
      const { environment: env } = await runBenchmarkJobs(jobs, {
        signal: controller.signal,
        onResult: (result, index, total) => {
          setResults((prev) => [...prev, result]);
          setProgress({ done: index + 1, total });
        },
      });
      setEnvironment(env);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatus('cancelled');
      } else {
        setError(err.message);
        setStatus('error');
      }
    }
  };

  const handleCancel = () => controllerRef.current?.abort();

  const handleExport = () => {
    const blob = new Blob([resultsToCsv(results)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `benchmark-${pattern}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Fastest median per input size, to highlight in the table
  const fastest = useMemo(() => {
    const best = {};
    for (const r of results) {
      if (best[r.size] === undefined || r.medianMs < best[r.size]) best[r.size] = r.medianMs;
    }
    return best;
  }, [results]);

  const message = {
    idle: 'Choose algorithms and input sizes, then press Run. Every algorithm sorts the same input.',
    running: `Running job ${Math.min(progress.done + 1, progress.total)} of ${progress.total}. The page stays responsive because the work runs in a Web Worker.`,
    done: `Finished ${progress.total} runs.`,
    cancelled: `Cancelled after ${progress.done} of ${progress.total} runs. Partial results are shown.`,
    error: `Benchmark failed: ${error}`,
  }[status];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Performance lab"
        subtitle="Measure real running time and operation counts. This runs plain versions of the algorithms with no animation, so rendering never distorts the timings."
      />

      <section className="panel space-y-4 p-4" aria-label="Experiment setup">
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">Algorithms</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PLAIN_SORTS).map(([key, { name }]) => (
              <label key={key} className="chip cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={algorithms.includes(key)}
                  disabled={isRunning}
                  onChange={() => setAlgorithms((l) => toggle(l, key))}
                />
                {name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">Input sizes</legend>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <label key={size} className="chip cursor-pointer select-none font-mono">
                <input
                  type="checkbox"
                  checked={sizes.includes(size)}
                  disabled={isRunning}
                  onChange={() => setSizes((l) => toggle(l, size))}
                />
                {fmtInt(size)}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted">
            Input pattern
            <select
              className="field"
              value={pattern}
              disabled={isRunning}
              onChange={(e) => setPattern(e.target.value)}
            >
              {Object.entries(PATTERNS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm text-muted">
            Repetitions
            <select
              className="field"
              value={repetitions}
              disabled={isRunning}
              onChange={(e) => setRepetitions(Number(e.target.value))}
            >
              {REPETITIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <div className="ml-auto flex items-center gap-2">
            {isRunning ? (
              <Button onClick={handleCancel}>Cancel</Button>
            ) : (
              <Button variant="primary" onClick={handleRun} disabled={!canRun}>
                Run benchmark
              </Button>
            )}
            <Button onClick={handleExport} disabled={results.length === 0}>
              Export CSV
            </Button>
          </div>
        </div>
      </section>

      <Narration message={message} tone={status === 'error' ? 'error' : status === 'done' ? 'success' : 'info'} />

      {isRunning && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
          className="h-2 overflow-hidden rounded-full bg-sunken"
        >
          <div
            className="h-full bg-brand transition-[width]"
            style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }}
          />
        </div>
      )}

      {results.length > 0 && (
        <section className="panel overflow-x-auto" aria-label="Results">
          <table className="w-full min-w-[40rem] text-sm">
            <caption className="px-4 pb-1 pt-3 text-left text-sm font-semibold text-ink">
              Results ({PATTERNS[pattern]}). Time is the median of {repetitions} samples.
            </caption>
            <thead>
              <tr className="border-b border-line text-left text-xs text-muted">
                <th className="px-4 py-2 font-medium">Size</th>
                <th className="px-4 py-2 font-medium">Algorithm</th>
                <th className="px-4 py-2 text-right font-medium">Median (ms)</th>
                <th className="px-4 py-2 text-right font-medium">Spread (ms)</th>
                <th className="px-4 py-2 text-right font-medium">Comparisons</th>
                <th className="px-4 py-2 text-right font-medium">Swaps</th>
                <th className="px-4 py-2 text-right font-medium">Writes</th>
                <th className="px-4 py-2 text-center font-medium">Sorted</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => {
                const isFastest = r.medianMs === fastest[r.size];
                return (
                  <tr key={`${r.size}-${r.algorithm}`} className="border-b border-line last:border-0">
                    <td className="px-4 py-2 font-mono">{fmtInt(r.size)}</td>
                    <td className="px-4 py-2">{r.name}</td>
                    <td
                      className={`px-4 py-2 text-right font-mono ${
                        isFastest ? 'font-semibold text-good' : 'text-ink'
                      }`}
                    >
                      {fmtMs(r.medianMs)}
                      {isFastest && <span className="sr-only"> (fastest at this size)</span>}
                    </td>
                    <td className="px-4 py-2 text-right font-mono text-muted">
                      {fmtMs(r.minMs)} to {fmtMs(r.maxMs)}
                    </td>
                    <td className="px-4 py-2 text-right font-mono">{fmtInt(r.comparisons)}</td>
                    <td className="px-4 py-2 text-right font-mono">{fmtInt(r.swaps)}</td>
                    <td className="px-4 py-2 text-right font-mono">{fmtInt(r.writes)}</td>
                    <td className={`px-4 py-2 text-center ${r.correct ? 'text-good' : 'text-swap'}`}>
                      {r.correct ? 'Yes' : 'No'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {environment && (
        <p className="text-xs leading-relaxed text-faint">
          Measured with {environment.timerSource} on {environment.cores ?? 'unknown'} logical cores.
          Browser: {environment.userAgent}. Timings include a small, constant counting overhead per
          operation, identical for every algorithm. Times vary between machines, so compare algorithms
          within one run and report the environment with your results.
        </p>
      )}
    </div>
  );
}
