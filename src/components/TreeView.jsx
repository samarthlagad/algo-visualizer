// src/components/TreeView.jsx
import { layoutTree } from "../algorithms/tree/layout";

export default function TreeView({
  root,
  highlight = { current: null, visited: [], onStack: [] },
}) {
  const padding = 44;
  const nodes = layoutTree(root, 54, 72, padding);

  if (nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-line-strong bg-surface text-muted">
        Tree is empty. Insert a number or generate a random tree.
      </div>
    );
  }

  const visitedSet = new Set(highlight.visited || []);
  const stackSet = new Set(highlight.onStack || []);

  const maxX = Math.max(...nodes.map((n) => n.x)) + padding;
  const maxY = Math.max(...nodes.map((n) => n.y)) + padding;

  // Inside src/components/TreeView.jsx -> update getNodeStyle(id):

  const getNodeStyle = (id) => {
    if (id === highlight.deleting) {
      return {
        fill: "var(--color-swap)",   // Red (node being deleted)
        stroke: "var(--color-swap)",
        strokeWidth: "3",
        text: "var(--color-brand-ink)",
      };
    }
    if (id === highlight.successor) {
      return {
        fill: "var(--color-pivot)",   // Purple (inorder successor)
        stroke: "var(--color-pivot)",
        strokeWidth: "3",
        text: "var(--color-brand-ink)",
      };
    }
    if (id === highlight.current) {
      return {
        fill: "var(--color-compare)",   // Amber (active comparison)
        stroke: "var(--color-compare)",
        strokeWidth: "3",
        text: "var(--color-brand-ink)",
      };
    }
    if (visitedSet.has(id)) {
      return {
        fill: "var(--color-good)",   // Emerald (visited / found / replacement target)
        stroke: "var(--color-good)",
        strokeWidth: "2.5",
        text: "var(--color-brand-ink)",
      };
    }
    if (stackSet.has(id)) {
      return {
        fill: "var(--color-surface)",   // Slate with sky ring (on call stack)
        stroke: "var(--color-range)",
        strokeWidth: "3",
        text: "var(--color-ink)",
      };
    }
    return {
      fill: "var(--color-surface)",
      stroke: "var(--color-line-strong)",
      strokeWidth: "2",
      text: "var(--color-ink)",
    };
  };

  return (
    <div className="stage w-full overflow-x-auto p-4">
      <svg
        viewBox={`0 0 ${Math.max(maxX, 300)} ${Math.max(maxY, 220)}`}
        className="mx-auto block h-auto max-h-[440px] min-w-[300px]"
      >
        {/* Edges first */}
        {nodes.map((node) =>
          node.parentX !== null && node.parentY !== null ? (
            <line
              key={`edge-${node.id}`}
              x1={node.parentX}
              y1={node.parentY}
              x2={node.x}
              y2={node.y}
              stroke="var(--color-line-strong)"
              strokeWidth="2"
            />
          ) : null
        )}

        {/* Nodes on top */}
        {nodes.map((node) => {
          const style = getNodeStyle(node.id);
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r="20"
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={style.strokeWidth}
                className="transition-colors duration-200"
              />
              <text
                x={node.x}
                y={node.y}
                dy="0.35em"
                textAnchor="middle"
                fill={style.text}
                fontSize="13"
                fontWeight="600"
              >
                {node.value}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}