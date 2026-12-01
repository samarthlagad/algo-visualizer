// src/components/TreeView.jsx
import React from "react";
import { layoutTree } from "../algorithms/tree/layout";

export default function TreeView({
  root,
  highlight = { current: null, visited: [], onStack: [] },
}) {
  const padding = 44;
  const nodes = layoutTree(root, 54, 72, padding);

  if (nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/50 text-slate-400">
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
        fill: "#ef4444",   // Red (node being deleted)
        stroke: "#fca5a5",
        strokeWidth: "3",
        text: "#ffffff",
      };
    }
    if (id === highlight.successor) {
      return {
        fill: "#a855f7",   // Purple (inorder successor)
        stroke: "#e9d5ff",
        strokeWidth: "3",
        text: "#ffffff",
      };
    }
    if (id === highlight.current) {
      return {
        fill: "#f59e0b",   // Amber (active comparison)
        stroke: "#fef3c7",
        strokeWidth: "3",
        text: "#ffffff",
      };
    }
    if (visitedSet.has(id)) {
      return {
        fill: "#10b981",   // Emerald (visited / found / replacement target)
        stroke: "#059669",
        strokeWidth: "2.5",
        text: "#ffffff",
      };
    }
    if (stackSet.has(id)) {
      return {
        fill: "#1e293b",   // Slate with sky ring (on call stack)
        stroke: "#38bdf8",
        strokeWidth: "3",
        text: "#e0f2fe",
      };
    }
    return {
      fill: "#1e293b",
      stroke: "#64748b",
      strokeWidth: "2",
      text: "#f8fafc",
    };
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-700 bg-slate-900/50 p-4">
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
              stroke="#475569"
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