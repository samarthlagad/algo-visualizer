import { LINKED_LIST_CAPACITY } from "../dataStructures/linkedList";

export default function LinkedListView({ step }) {
  const { items = [], current = null, target = null, error = false } = step;

  return (
    <div className="stage p-6">
      <div className="mb-4 flex items-center justify-between text-xs text-muted">
        <span>Singly Linked List (Node: value + next pointer)</span>
        <span className="font-mono">
          Nodes: {items.length} / {LINKED_LIST_CAPACITY}
        </span>
      </div>

      <div className="flex min-h-[150px] items-center overflow-x-auto rounded-lg border border-line bg-sunken px-6 py-8">
        {items.length === 0 ? (
          <div className="mx-auto flex items-center gap-3 font-mono text-sm">
            <span className="rounded bg-range/20 px-2 py-0.5 text-xs font-bold text-range">
              HEAD
            </span>
            <span className="text-faint">→</span>
            <span className="rounded border border-dashed border-line-strong px-3 py-1 text-muted">
              NULL
            </span>
          </div>
        ) : (
          <div className="flex items-center">
            {items.map((value, idx) => {
              const isHead = idx === 0;
              const isVisiting = current === idx;
              const isTarget = target === idx;

              let borderClass = 'border-line-strong bg-sunken';
              if (isTarget && !error) {
                borderClass = 'border-good bg-good/20 ring-2 ring-good/30';
              } else if (isVisiting) {
                borderClass = 'border-compare bg-compare/20 ring-2 ring-compare/30';
              }

              return (
                <div key={`${idx}-${value}`} className="flex items-center">
                  {/* Node Box */}
                  <div className="relative flex flex-col items-center">
                    {isHead && (
                      <span className="absolute -top-6 rounded bg-range/20 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-range">
                        HEAD
                      </span>
                    )}

                    <div
                      className={`flex overflow-hidden rounded-md border font-mono text-sm transition-all ${borderClass}`}
                    >
                      {/* Data cell */}
                      <div className="flex h-12 w-14 items-center justify-center font-bold text-ink">
                        {value}
                      </div>
                      {/* Next pointer cell */}
                      <div className="flex h-12 w-10 items-center justify-center border-l border-line-strong bg-surface text-[10px] text-muted">
                        next
                      </div>
                    </div>

                    <span className="mt-1.5 font-mono text-[11px] text-faint">
                      [{idx}]
                    </span>
                  </div>

                  {/* Pointer Arrow */}
                  <div className="mx-2 flex items-center text-muted">
                    <div className="h-0.5 w-5 bg-line-strong" />
                    <span className="-ml-1 text-base leading-none text-muted">
                      →
                    </span>
                  </div>
                </div>
              );
            })}

            {/* NULL Terminator */}
            <div className="flex h-12 items-center rounded-md border border-dashed border-line-strong bg-surface px-3 font-mono text-xs font-semibold text-muted">
              NULL
            </div>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-compare bg-compare/30" />
          Visiting pointer
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-good bg-good/30" />
          Inserted / Found node
        </span>
      </div>
    </div>
  );
}