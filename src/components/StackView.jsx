import { STACK_CAPACITY } from "../dataStructures/stack";

export default function StackView({ state }) {
  const { items, highlight, action, removedValue, error } = state;

  return (
    <div className="flex flex-col items-center stage p-6">
      <div className="mb-3 flex w-full items-center justify-between text-xs text-muted">
        <span>LIFO — Last In, First Out</span>
        <span className="font-mono">
          Size: {items.length} / {STACK_CAPACITY}
        </span>
      </div>

      {/* Removed ghost banner so popped value is still visually clear */}
      <div className="mb-2 h-7">
        {action === 'remove' && removedValue !== null && (
          <span className="inline-flex items-center gap-1.5 rounded border border-dashed border-swap/60 bg-swap/15 px-3 py-0.5 font-mono text-xs text-swap">
            ↑ Popped: {removedValue}
          </span>
        )}
      </div>

      {/* Open-top stack bucket */}
      <div className="flex min-h-[290px] w-56 flex-col-reverse justify-start gap-2 rounded-b-xl border-x-2 border-b-2 border-line-strong bg-sunken p-3">
        {items.length === 0 ? (
          <div className="my-auto text-center text-sm text-faint">
            Empty Stack
          </div>
        ) : (
          items.map((value, i) => {
            const isTop = i === items.length - 1;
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
                className={`relative flex h-10 items-center justify-center rounded-md border font-mono text-sm font-semibold transition-all ${boxStyle}`}
              >
                <span>{value}</span>
                {isTop && (
                  <span className="absolute right-2 rounded bg-range/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-range">
                    TOP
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