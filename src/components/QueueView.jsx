import { QUEUE_CAPACITY } from "../dataStructures/queue";

export default function QueueView({ state }) {
  const { items, highlight, action, removedValue, error } = state;

  return (
    <div className="flex flex-col items-center stage p-6">
      <div className="mb-3 flex w-full items-center justify-between text-xs text-muted">
        <span>FIFO — First In, First Out</span>
        <span className="font-mono">
          Size: {items.length} / {QUEUE_CAPACITY}
        </span>
      </div>

      {/* Removed ghost banner for dequeued item */}
      <div className="mb-3 h-7">
        {action === 'remove' && removedValue !== null && (
          <span className="inline-flex items-center gap-1.5 rounded border border-dashed border-swap/60 bg-swap/15 px-3 py-0.5 font-mono text-xs text-swap">
            ← Dequeued: {removedValue}
          </span>
        )}
      </div>

      {/* Direction labels */}
      <div className="mb-2 flex w-full items-center justify-between text-xs font-medium">
        <span className="text-swap">← Dequeue (Front)</span>
        <span className="text-good">Enqueue (Rear) ←</span>
      </div>

      {/* Horizontal queue channel */}
      <div className="flex min-h-[120px] w-full items-center justify-start gap-2.5 overflow-x-auto rounded-lg border-y-2 border-line-strong bg-sunken px-4 py-6">
        {items.length === 0 ? (
          <div className="mx-auto text-sm text-faint">Empty Queue</div>
        ) : (
          items.map((value, i) => {
            const isFront = i === 0;
            const isRear = i === items.length - 1;
            const isHighlighted = highlight === i;

            let boxStyle = 'border-line-strong bg-sunken text-ink';
            if (isHighlighted && error) {
              boxStyle = 'border-swap bg-swap/25 text-swap';
            } else if (isHighlighted && action === 'add') {
              boxStyle = 'border-good bg-good/25 text-good';
            } else if (isHighlighted && action === 'peek') {
              boxStyle = 'border-compare bg-compare/25 text-compare';
            }

            return (
              <div
                key={`${i}-${value}`}
                className={`relative flex h-14 min-w-[64px] flex-1 flex-col items-center justify-center rounded-md border font-mono text-sm font-semibold transition-all ${boxStyle}`}
              >
                {isFront && (
                  <span className="absolute -top-5 text-[10px] font-semibold text-range">
                    FRONT
                  </span>
                )}
                <span>{value}</span>
                {isRear && (
                  <span className="absolute -bottom-5 text-[10px] font-semibold text-pivot">
                    REAR
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}