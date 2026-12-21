const X = 70; // horizontal grid unit
const Y = 74; // vertical grid unit
const PAD_X = 40;
const PAD_Y = 28;
const W = 62; // node width
const H = 32; // node height

function styleFor(node, isCurrent) {
  if (node.status === 'memo') return { fill: 'color-mix(in srgb, var(--color-pivot) 30%, var(--color-surface))', stroke: 'var(--color-pivot)' };
  if (node.status === 'base') return { fill: 'color-mix(in srgb, var(--color-good) 30%, var(--color-surface))', stroke: 'var(--color-good)' };
  if (node.status === 'returned') return { fill: 'color-mix(in srgb, var(--color-good) 15%, var(--color-surface))', stroke: 'var(--color-good)' };
  if (isCurrent) return { fill: 'color-mix(in srgb, var(--color-compare) 35%, var(--color-surface))', stroke: 'var(--color-compare)' };
  return { fill: 'var(--color-surface)', stroke: 'var(--color-range)' }; // open and waiting
}

/** The tree of calls made so far. Positions come from the finished tree, so nothing moves while it grows. */
export default function CallTreeView({ step }) {
  const { nodes, layout, current } = step;
  const positions = Object.values(layout);
  const maxX = positions.length ? Math.max(...positions.map((p) => p.x)) : 0;
  const maxY = positions.length ? Math.max(...positions.map((p) => p.y)) : 0;

  const width = PAD_X * 2 + maxX * X + W;
  const height = PAD_Y * 2 + maxY * Y + H + 16;
  const cx = (id) => PAD_X + W / 2 + layout[id].x * X;
  const cy = (id) => PAD_Y + layout[id].y * Y;

  return (
    <div className="stage space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>Call tree: each box is one call, drawn when it is made</span>
        <span className="font-mono">
          {nodes.length} call{nodes.length === 1 ? '' : 's'} so far
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-sunken">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          style={{ minWidth: width }}
          role="img"
          aria-label={`Call tree with ${nodes.length} call${nodes.length === 1 ? '' : 's'}`}
        >
          {nodes.map((node) =>
            node.parent === null ? null : (
              <line
                key={`e${node.id}`}
                x1={cx(node.parent)}
                y1={cy(node.parent) + H}
                x2={cx(node.id)}
                y2={cy(node.id)}
                stroke="var(--color-line-strong)"
                strokeWidth="2"
              />
            )
          )}

          {nodes.map((node) => {
            const isCurrent = current === node.id;
            const style = styleFor(node, isCurrent);
            const done = node.status !== 'open';
            return (
              <g key={node.id} data-call-node={node.id} data-status={node.status}>
                <rect
                  x={cx(node.id) - W / 2}
                  y={cy(node.id)}
                  width={W}
                  height={H}
                  rx="8"
                  fill={style.fill}
                  stroke={isCurrent ? 'var(--color-ink)' : style.stroke}
                  strokeWidth={isCurrent ? 3.5 : 2}
                />
                <text
                  x={cx(node.id)}
                  y={cy(node.id) + H / 2 + 4}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="700"
                  fill="var(--color-ink)"
                  fontFamily="var(--font-mono)"
                >
                  {node.label}
                </text>
                {done && (
                  <text
                    x={cx(node.id)}
                    y={cy(node.id) + H + 14}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="600"
                    fill={node.status === 'memo' ? 'var(--color-pivot)' : 'var(--color-good)'}
                    fontFamily="var(--font-mono)"
                  >
                    = {node.result}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <ul className="flex flex-wrap gap-4 text-xs text-muted">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border-2 border-compare" /> Running now</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border-2 border-range" /> Waiting for a deeper call</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-good" /> Returned (= result)</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-pivot" /> Answered from the memo table</li>
      </ul>
    </div>
  );
}
