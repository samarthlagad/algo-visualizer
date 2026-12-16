import { HEAP_CAPACITY, parentOf, leftOf, rightOf } from '../dataStructures/heap';

const WIDTH = 680;
const TOP = 36;
const ROW = 70;
const R = 21;

const levelOf = (i) => Math.floor(Math.log2(i + 1));
const nodeX = (i) => {
  const level = levelOf(i);
  const position = i - (2 ** level - 1);
  return ((position + 0.5) / 2 ** level) * WIDTH;
};
const nodeY = (i) => TOP + levelOf(i) * ROW;

function kindOf(i, step) {
  if (step.swapped.includes(i)) return 'swap';
  if (step.compare.includes(i)) return 'compare';
  if (step.focus === i) return 'focus';
  return null;
}

const NODE_STYLE = {
  swap: { fill: 'var(--color-swap)', stroke: 'var(--color-swap)', text: 'var(--color-on-accent)' },
  compare: { fill: 'var(--color-compare)', stroke: 'var(--color-compare)', text: 'var(--color-on-accent)' },
  focus: { fill: 'var(--color-surface)', stroke: 'var(--color-compare)', text: 'var(--color-ink)', thick: true },
};

const CELL_CLASS = {
  swap: 'border-swap bg-swap/25 ring-2 ring-swap/40',
  compare: 'border-compare bg-compare/25 ring-2 ring-compare/40',
  focus: 'border-compare ring-2 ring-compare/40',
};

export default function HeapView({ step }) {
  const { items, type } = step;
  const n = items.length;
  const levels = n === 0 ? 1 : levelOf(n - 1) + 1;
  const height = TOP + (levels - 1) * ROW + 52;
  const focus = step.focus;

  return (
    <div className="stage space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {type === 'min' ? 'Min-heap: every parent is smaller than or equal to its children' : 'Max-heap: every parent is larger than or equal to its children'}
        </span>
        <span className="font-mono">
          {n} / {HEAP_CAPACITY} items
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-sunken">
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          role="img"
          aria-label={`${type}-heap tree with ${n} item${n === 1 ? '' : 's'}`}
          className="mx-auto w-full min-w-[34rem]"
        >
          {n === 0 && (
            <text x={WIDTH / 2} y={TOP + 10} textAnchor="middle" fontSize="14" fill="var(--color-muted)">
              Empty heap
            </text>
          )}

          {items.map((_, i) =>
            i === 0 ? null : (
              <line
                key={`e${i}`}
                x1={nodeX(parentOf(i))}
                y1={nodeY(parentOf(i))}
                x2={nodeX(i)}
                y2={nodeY(i)}
                stroke={step.swapped.includes(i) && step.swapped.includes(parentOf(i)) ? 'var(--color-swap)' : 'var(--color-line-strong)'}
                strokeWidth={step.swapped.includes(i) && step.swapped.includes(parentOf(i)) ? 3 : 2}
              />
            )
          )}

          {items.map((item, i) => {
            const kind = kindOf(i, step);
            const style = kind ? NODE_STYLE[kind] : { fill: 'var(--color-surface)', stroke: 'var(--color-line-strong)', text: 'var(--color-ink)' };
            return (
              <g key={i} data-heap-node={i}>
                <circle cx={nodeX(i)} cy={nodeY(i)} r={R} fill={style.fill} stroke={style.stroke} strokeWidth={style.thick || kind ? 3.5 : 2.5} />
                <text x={nodeX(i)} y={nodeY(i) + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={style.text} fontFamily="var(--font-mono)">
                  {item.value}
                </text>
                {item.label && (
                  <text x={nodeX(i)} y={nodeY(i) + R + 14} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
                    {item.label}
                  </text>
                )}
                <text x={nodeX(i) - R - 6} y={nodeY(i) - R + 4} textAnchor="end" fontSize="10" fill="var(--color-faint)" fontFamily="var(--font-mono)">
                  {i}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">The same heap as an array</p>
        <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Array view of the heap">
          {Array.from({ length: HEAP_CAPACITY }, (_, i) => {
            const item = items[i];
            const kind = item ? kindOf(i, step) : null;
            return (
              <div key={i} className="flex w-12 shrink-0 flex-col items-center gap-1">
                <div
                  data-heap-cell={i}
                  className={`flex h-11 w-12 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                    item ? 'border-line-strong bg-sunken text-ink' : 'border-dashed border-line-strong text-faint'
                  } ${kind ? CELL_CLASS[kind] : ''}`}
                >
                  {item?.value ?? ''}
                </div>
                <span className="font-mono text-[11px] text-faint">{i}</span>
              </div>
            );
          })}
        </div>
        <p className="font-mono text-xs text-muted">
          parent(i) = floor((i - 1) / 2) &nbsp; left(i) = 2i + 1 &nbsp; right(i) = 2i + 2
        </p>
        {focus !== null && items[focus] && (
          <p className="font-mono text-xs text-ink" aria-label="Index arithmetic for the current node">
            Index {focus}: {focus === 0 ? 'no parent' : `parent ${parentOf(focus)}`}, children{' '}
            {leftOf(focus) < n ? leftOf(focus) : 'none'}
            {rightOf(focus) < n ? ` and ${rightOf(focus)}` : ''}
          </p>
        )}
        {step.removed && (
          <p className="text-sm font-semibold text-swap">
            Removed: {step.removed.value}
            {step.removed.label ? ` (${step.removed.label})` : ''}
          </p>
        )}
      </div>

      <ul className="flex flex-wrap gap-4 text-xs text-muted">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border-2 border-compare" /> Node being moved</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-compare" /> Being compared</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-swap" /> Just swapped</li>
      </ul>
    </div>
  );
}
