import { DLL_CAPACITY } from '../dataStructures/doublyLinkedList';

const NODE_W = 124;
const NODE_H = 46;
const GAP = 40;
const PITCH = NODE_W + GAP;
const LEFT = 64;
const TOP = 70;
const NEXT_LANE = 14; // y offset (inside the node) where next arrows start
const PREV_LANE = 32;

const COLORS = {
  idle: 'var(--color-line-strong)',
  hot: 'var(--color-compare)',
};

function arrowPath(x1, y1, x2, y2, bend) {
  if (!bend) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} Q ${mx} ${y1 + bend} ${x2} ${y2}`;
}

export default function DoublyLinkedListView({ step }) {
  const { order, nodes, head, tail, current, visited, hot, created, unlinked, removing } = step;
  const position = Object.fromEntries(order.map((id, i) => [id, i]));
  const x0 = (id) => LEFT + position[id] * PITCH;
  const isHot = (id, field) => hot.some((h) => h.id === id && h.field === field);

  const width = Math.max(680, LEFT + order.length * PITCH + 20);
  const height = TOP + NODE_H + 70;
  const n = Object.keys(nodes).length;

  const arrows = [];
  order.forEach((id) => {
    const node = nodes[id];
    const y = TOP;
    if (node.next !== null && position[node.next] !== undefined) {
      const dest = node.next;
      const distance = position[dest] - position[id];
      const straight = distance === 1;
      arrows.push({
        key: `${id}-next`,
        d: arrowPath(x0(id) + NODE_W, y + NEXT_LANE, x0(dest), y + NEXT_LANE, straight ? 0 : -50 - 10 * Math.abs(distance)),
        hot: isHot(id, 'next'),
      });
    }
    if (node.prev !== null && position[node.prev] !== undefined) {
      const dest = node.prev;
      const distance = position[id] - position[dest];
      const straight = distance === 1;
      arrows.push({
        key: `${id}-prev`,
        d: arrowPath(x0(id), y + PREV_LANE, x0(dest) + NODE_W, y + PREV_LANE, straight ? 0 : 50 + 10 * Math.abs(distance)),
        hot: isHot(id, 'prev'),
      });
    }
  });

  return (
    <div className="stage p-4">
      <div className="mb-2 flex items-center justify-between text-xs text-muted">
        <span>Doubly linked list: each node holds prev, value and next</span>
        <span className="font-mono">
          Nodes {n} / {DLL_CAPACITY}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-sunken">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`Doubly linked list with ${n} node${n === 1 ? '' : 's'}`}
          style={{ minWidth: width }}
        >
          <defs>
            <marker id="dll-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={COLORS.idle} />
            </marker>
            <marker id="dll-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={COLORS.hot} />
            </marker>
          </defs>

          {order.length === 0 && (
            <text x={width / 2} y={TOP + 28} textAnchor="middle" fontSize="14" fill="var(--color-muted)">
              Empty list: head and tail are both null
            </text>
          )}

          {arrows.map((a) => (
            <path
              key={a.key}
              d={a.d}
              fill="none"
              stroke={a.hot ? COLORS.hot : COLORS.idle}
              strokeWidth={a.hot ? 3 : 2}
              markerEnd={a.hot ? 'url(#dll-arrow-hot)' : 'url(#dll-arrow)'}
            />
          ))}

          {order.map((id) => {
            const node = nodes[id];
            const x = x0(id);
            const isCurrent = current === id;
            const isNew = created === id;
            const isRemoving = removing === id;
            const isUnlinked = unlinked.includes(id);
            const wasVisited = visited.includes(id);

            let stroke = 'var(--color-line-strong)';
            let fill = 'var(--color-surface)';
            if (isNew) stroke = 'var(--color-good)';
            if (isRemoving) stroke = 'var(--color-swap)';
            if (isCurrent) stroke = 'var(--color-compare)';
            if (wasVisited && !isCurrent) fill = 'color-mix(in srgb, var(--color-good) 18%, var(--color-surface))';

            return (
              <g key={id} data-node={id}>
                <rect
                  x={x}
                  y={TOP}
                  width={NODE_W}
                  height={NODE_H}
                  rx="8"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isCurrent || isNew || isRemoving ? 3.5 : 2}
                  strokeDasharray={isUnlinked ? '6 4' : undefined}
                />
                <rect x={x} y={TOP} width="30" height={NODE_H} rx="8" fill={isHot(id, 'prev') ? 'var(--color-compare)' : 'var(--color-sunken)'} opacity={isHot(id, 'prev') ? 0.55 : 1} />
                <rect x={x + NODE_W - 30} y={TOP} width="30" height={NODE_H} rx="8" fill={isHot(id, 'next') ? 'var(--color-compare)' : 'var(--color-sunken)'} opacity={isHot(id, 'next') ? 0.55 : 1} />
                <line x1={x + 30} y1={TOP} x2={x + 30} y2={TOP + NODE_H} stroke="var(--color-line-strong)" />
                <line x1={x + NODE_W - 30} y1={TOP} x2={x + NODE_W - 30} y2={TOP + NODE_H} stroke="var(--color-line-strong)" />
                <text x={x + NODE_W / 2} y={TOP + 29} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--color-ink)" fontFamily="var(--font-mono)">
                  {node.value}
                </text>
                <text x={x + 15} y={TOP + 12} textAnchor="middle" fontSize="9" fill="var(--color-muted)">prev</text>
                <text x={x + NODE_W - 15} y={TOP + 12} textAnchor="middle" fontSize="9" fill="var(--color-muted)">next</text>

                {node.prev === null && (
                  <text x={x + 15} y={TOP + 36} textAnchor="middle" fontSize="10" fill="var(--color-faint)">null</text>
                )}
                {node.next === null && (
                  <text x={x + NODE_W - 15} y={TOP + 36} textAnchor="middle" fontSize="10" fill="var(--color-faint)">null</text>
                )}
              </g>
            );
          })}

          {head !== null && position[head] !== undefined && (
            <g aria-label="head pointer">
              <rect x={x0(head)} y={TOP - 44} width="44" height="20" rx="10" fill="var(--color-brand)" />
              <text x={x0(head) + 22} y={TOP - 30} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-brand-ink)">head</text>
              <line x1={x0(head) + 22} y1={TOP - 24} x2={x0(head) + 22} y2={TOP - 3} stroke="var(--color-brand)" strokeWidth="2" />
            </g>
          )}
          {tail !== null && position[tail] !== undefined && (
            <g aria-label="tail pointer">
              <rect x={x0(tail) + NODE_W - 44} y={TOP + NODE_H + 24} width="44" height="20" rx="10" fill="var(--color-pivot)" />
              <text x={x0(tail) + NODE_W - 22} y={TOP + NODE_H + 38} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--color-on-accent)">tail</text>
              <line x1={x0(tail) + NODE_W - 22} y1={TOP + NODE_H + 24} x2={x0(tail) + NODE_W - 22} y2={TOP + NODE_H + 3} stroke="var(--color-pivot)" strokeWidth="2" />
            </g>
          )}
        </svg>
      </div>

      <ul className="mt-3 flex flex-wrap gap-4 text-xs text-muted">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-compare" /> Pointer being visited or assigned</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-good" /> New node</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-swap" /> Node being removed</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-dashed border-line-strong" /> Not linked in yet</li>
      </ul>
    </div>
  );
}
