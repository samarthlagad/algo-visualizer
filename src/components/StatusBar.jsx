const DOT = {
  Ready: 'bg-idle',
  Running: 'bg-good',
  Paused: 'bg-compare',
  Finished: 'bg-brand',
};

/**
 * One compact line of execution information: state, position and counters.
 * stats: [{ label, value, tone }]  where tone is a text colour class such as 'text-compare'.
 */
export default function StatusBar({ status, step, total, stats = [] }) {
  return (
    <div
      aria-label="Execution status"
      className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-md border border-line bg-surface px-3 py-2 text-xs"
    >
      <span className="flex items-center gap-2 font-medium text-ink">
        <span className={`h-2 w-2 rounded-full ${DOT[status] ?? 'bg-idle'}`} aria-hidden="true" />
        {status}
      </span>

      <span className="font-mono tabular-nums text-muted">
        Step <strong className="font-semibold text-ink">{step}</strong> of {total}
      </span>

      {stats.length > 0 && <span className="hidden h-3.5 w-px bg-line-strong sm:block" aria-hidden="true" />}

      {stats.map(({ label, value, tone = 'text-ink' }) => (
        <span key={label} className="text-muted">
          {label} <strong className={`font-mono font-semibold tabular-nums ${tone}`}>{value}</strong>
        </span>
      ))}
    </div>
  );
}
