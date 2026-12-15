const KIND_CLASS = {
  compare: 'border-compare bg-compare/25 ring-2 ring-compare/40',
  good: 'border-good bg-good/25 ring-2 ring-good/40',
  range: 'border-range bg-range/15',
  dim: 'opacity-35',
  write: 'border-good bg-good/25 ring-2 ring-good/40',
  remove: 'border-swap bg-swap/20 ring-2 ring-swap/40',
  visit: 'border-compare bg-compare/25 ring-2 ring-compare/40',
  check: 'border-compare ring-2 ring-compare/40',
  from: 'border-range bg-range/20',
  to: 'border-good bg-good/20',
};

/**
 * The memory block of a fixed-size array. `highlights` maps an index to a kind
 * from KIND_CLASS, so insert/delete steps and search steps can share this view.
 */
export default function ArrayCellsView({ cells, length, highlights = {}, caption }) {
  return (
    <div className="stage p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{caption ?? 'Array in memory (fixed capacity)'}</span>
        <span className="font-mono">
          length {length} of capacity {cells.length}
        </span>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Array cells">
        {cells.map((value, i) => {
          const used = i < length;
          const kind = highlights[i];
          return (
            <div key={i} className="flex w-14 shrink-0 flex-col items-center gap-1">
              <span className="h-4 font-mono text-[10px] font-bold text-faint">
                {kind === 'from' ? 'from' : kind === 'to' ? 'to' : ''}
              </span>
              <div
                data-cell={i}
                className={`flex h-12 w-14 items-center justify-center rounded-md border font-mono text-sm font-semibold transition-colors ${
                  value === null
                    ? 'border-dashed border-line-strong text-faint'
                    : used
                      ? 'border-line-strong bg-sunken text-ink'
                      : 'border-dashed border-line-strong text-faint'
                } ${kind ? KIND_CLASS[kind] : ''}`}
              >
                {value ?? ''}
              </div>
              <span className="font-mono text-[11px] text-faint">{i}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
