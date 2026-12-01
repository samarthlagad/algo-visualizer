// src/components/TreeView.jsx
import React from "react";
import { layoutTree } from "../algorithms/tree/bst";

export default function TreeView({ root, current = null, target = null }) {
  const padding = 44;
  const nodes = layoutTree(root, 54, 72, padding);

  if (nodes.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/50 text-slate-400">
        Tree is empty. Insert a number or generate a random tree.
      </div>
    );
  }

  const maxX = Math.max(...nodes.map((n) => n.x)) + padding;
  const maxY = Math.max(...nodes.map((n) => n.y)) + padding;

  const getNodeColors = (val) => {
    if (val === target) {
      return { fill: "#10b981", stroke: "#059669", text: "#ffffff" }; // Green
    }
    if (val === current) {
      return { fill: "#f59e0b", stroke: "#d97706", text: "#ffffff" }; // Amber
    }
    return { fill: "#1e293b", stroke: "#64748b", text: "#f8fafc" }; // Slate
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-700 bg-slate-900/50 p-4">
      <svg
        viewBox={`0 0 ${Math.max(maxX, 300)} ${Math.max(maxY, 220)}`}
        className="mx-auto block h-auto max-h-[460px] min-w-[300px]"
      >
        {/* Edges first */}
        {nodes.map((node) =>
          node.parentX !== null && node.parentY !== null ? (
            <line
              key={`edge-${node.value}`}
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
          const colors = getNodeColors(node.value);
          return (
            <g key={`node-${node.value}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r="20"
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth="2.5"
                className="transition-colors duration-200"
              />
              <text
                x={node.x}
                y={node.y}
                dy="0.35em"
                textAnchor="middle"
                fill={colors.text}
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