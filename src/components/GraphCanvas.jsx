// src/components/GraphCanvas.jsx
import { useRef, useState } from "react";

const VIEW_WIDTH = 800;
const VIEW_HEIGHT = 500;
const NODE_RADIUS = 22;

function toSvgPoint(e, svgEl) {
  const rect = svgEl.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW_WIDTH / rect.width),
    y: (e.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function GraphCanvas({
  nodes,
  edges,
  directed,
  mode,
  selected,
  onAddNode,
  onSelectNode,
  onMoveNode,
  onDeleteNode,
  onDeleteEdge,
  onClearSelection,
}) {
  const svgRef = useRef(null);
  const dragStateRef = useRef({
    nodeId: null,
    startX: 0,
    startY: 0,
    moved: false,
  });
  const [draggingId, setDraggingId] = useState(null);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const handleSvgClick = (e) => {
    if (!svgRef.current) return;

    if (mode === "node") {
      const pt = toSvgPoint(e, svgRef.current);
      onAddNode(
        Math.round(clamp(pt.x, NODE_RADIUS + 8, VIEW_WIDTH - NODE_RADIUS - 8)),
        Math.round(clamp(pt.y, NODE_RADIUS + 8, VIEW_HEIGHT - NODE_RADIUS - 8))
      );
    } else if (mode === "edge") {
      onClearSelection();
    }
  };

  const handleNodePointerDown = (e, node) => {
    e.stopPropagation();
    if (mode !== "move" || !svgRef.current) return;

    const pt = toSvgPoint(e, svgRef.current);
    dragStateRef.current = {
      nodeId: node.id,
      startX: pt.x,
      startY: pt.y,
      moved: false,
    };
    setDraggingId(node.id);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleNodePointerMove = (e) => {
    const { nodeId, startX, startY, moved } = dragStateRef.current;
    if (!nodeId || mode !== "move" || !svgRef.current) return;

    const pt = toSvgPoint(e, svgRef.current);
    const dist = Math.hypot(pt.x - startX, pt.y - startY);
    if (!moved && dist > 4) {
      dragStateRef.current.moved = true;
    }

    const clampedX = Math.round(
      clamp(pt.x, NODE_RADIUS + 8, VIEW_WIDTH - NODE_RADIUS - 8)
    );
    const clampedY = Math.round(
      clamp(pt.y, NODE_RADIUS + 8, VIEW_HEIGHT - NODE_RADIUS - 8)
    );
    onMoveNode(nodeId, clampedX, clampedY);
  };

  const handleNodePointerUp = (e) => {
    if (dragStateRef.current.nodeId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setDraggingId(null);
      // Defer resetting moved so any immediate click event knows a drag occurred
      setTimeout(() => {
        dragStateRef.current = {
          nodeId: null,
          startX: 0,
          startY: 0,
          moved: false,
        };
      }, 0);
    }
  };

  const handleNodeClick = (e, nodeId) => {
    e.stopPropagation();
    if (dragStateRef.current.moved) return;

    if (mode === "edge") {
      onSelectNode(nodeId);
    } else if (mode === "delete") {
      onDeleteNode(nodeId);
    }
  };

  const handleEdgeClick = (e, from, to) => {
    e.stopPropagation();
    if (mode === "delete") {
      onDeleteEdge(from, to);
    }
  };

  const cursorClass =
    mode === "node"
      ? "cursor-crosshair"
      : mode === "move"
      ? "cursor-grab"
      : mode === "delete"
      ? "cursor-pointer"
      : "cursor-default";

  return (
    <div className="panel w-full overflow-hidden">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        onClick={handleSvgClick}
        className={`block h-auto w-full select-none touch-none ${cursorClass}`}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="8"
            refX="9"
            refY="4"
            orient="auto"
          >
            <polygon points="0 0, 10 4, 0 8" fill="var(--color-idle)" />
          </marker>
          <marker
            id="arrowhead-delete"
            markerWidth="10"
            markerHeight="8"
            refX="9"
            refY="4"
            orient="auto"
          >
            <polygon points="0 0, 10 4, 0 8" fill="var(--color-swap)" />
          </marker>
        </defs>

        {/* Subtle Grid Background */}
        <pattern
          id="graph-grid"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke="var(--color-line)"
            strokeWidth="1"
          />
        </pattern>
        <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill="url(#graph-grid)" />

        {/* 1. Edges First */}
        {edges.map(({ from, to }) => {
          const source = nodeMap.get(from);
          const target = nodeMap.get(to);
          if (!source || !target) return null;

          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const len = Math.hypot(dx, dy);
          if (len === 0) return null;

          const ux = dx / len;
          const uy = dy / len;

          const x1 = source.x + ux * NODE_RADIUS;
          const y1 = source.y + uy * NODE_RADIUS;
          // Shorten end by NODE_RADIUS (+2px for arrowhead tip clearance)
          const endOffset = directed ? NODE_RADIUS + 2 : NODE_RADIUS;
          const x2 = target.x - ux * endOffset;
          const y2 = target.y - uy * endOffset;

          return (
            <g
              key={`${from}-${to}`}
              onClick={(e) => handleEdgeClick(e, from, to)}
              className={mode === "delete" ? "group cursor-pointer" : ""}
            >
              {/* Visible Edge */}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--color-line-strong)"
                strokeWidth="2.5"
                markerEnd={directed ? "url(#arrowhead)" : undefined}
                className={
                  mode === "delete"
                    ? "transition-colors group-hover:stroke-swap"
                    : ""
                }
              />
              {/* Invisible Wide Hit Area */}
              <line
                x1={source.x}
                y1={source.y}
                x2={target.x}
                y2={target.y}
                stroke="transparent"
                strokeWidth="14"
              />
            </g>
          );
        })}

        {/* 2. Nodes on Top */}
        {nodes.map((node) => {
          const isSelected = selected === node.id;
          const isDragging = draggingId === node.id;

          let fill = "var(--color-surface)";
          let stroke = "var(--color-line-strong)";
          if (isSelected) {
            fill = "var(--color-compare)"; // Amber when selected as edge start
            stroke = "var(--color-ink)";
          } else if (isDragging) {
            fill = "var(--color-range)"; // Sky blue while dragging
            stroke = "var(--color-ink)";
          }

          return (
            <g
              key={node.id}
              onPointerDown={(e) => handleNodePointerDown(e, node)}
              onPointerMove={handleNodePointerMove}
              onPointerUp={handleNodePointerUp}
              onClick={(e) => handleNodeClick(e, node.id)}
              className={
                mode === "delete"
                  ? "group cursor-pointer"
                  : mode === "move"
                  ? "cursor-grab active:cursor-grabbing"
                  : "cursor-pointer"
              }
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={NODE_RADIUS}
                fill={fill}
                stroke={stroke}
                strokeWidth={isSelected || isDragging ? "3" : "2.5"}
                className={
                  mode === "delete"
                    ? "transition-colors group-hover:fill-swap group-hover:stroke-swap"
                    : "transition-colors duration-150"
                }
              />
              <text
                x={node.x}
                y={node.y}
                dy="0.35em"
                textAnchor="middle"
                fill="var(--color-ink)"
                fontSize="14"
                fontWeight="700"
                className="pointer-events-none"
              >
                {node.id}
              </text>
            </g>
          );
        })}

        {/* Empty State Hint */}
        {nodes.length === 0 && (
          <text
            x={VIEW_WIDTH / 2}
            y={VIEW_HEIGHT / 2}
            textAnchor="middle"
            fill="var(--color-muted)"
            fontSize="15"
          >
            Click anywhere on the canvas in &quot;Add Node&quot; mode, or click &quot;Load Sample&quot;.
          </text>
        )}
      </svg>
    </div>
  );
}