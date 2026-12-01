// src/pages/GraphPage.jsx
import React, { useState, useMemo } from "react";
import { buildAdjacency, SAMPLE_GRAPH } from "../algorithms/graph/graph";
import GraphCanvas from "../components/GraphCanvas";

const MAX_NODES = 20; // Letters A–T (never reused after deletion)

function indexToLabel(idx) {
  return String.fromCharCode(65 + idx);
}

const MODE_INFO = {
  node: {
    label: "Add Node",
    hint: "Click anywhere on empty canvas to place a new node (max 20).",
  },
  edge: {
    label: "Add Edge",
    hint: "Click a source node, then click a target node to connect them. Click empty space to cancel.",
  },
  move: {
    label: "Move",
    hint: "Drag any node to reposition it on the canvas.",
  },
  delete: {
    label: "Delete",
    hint: "Click any node (removes attached edges) or click an edge line to delete it.",
  },
};

export default function GraphPage() {
  const [nodes, setNodes] = useState(SAMPLE_GRAPH.nodes);
  const [edges, setEdges] = useState(SAMPLE_GRAPH.edges);
  const [directed, setDirected] = useState(false);
  const [mode, setMode] = useState("node");
  const [selected, setSelected] = useState(null);
  const [nextId, setNextId] = useState(SAMPLE_GRAPH.nodes.length); // 5 -> 'F'
  const [statusMessage, setStatusMessage] = useState(
    "Loaded sample graph (A–E). Select a mode to edit nodes and edges."
  );

  const adjacencyList = useMemo(
    () => buildAdjacency(nodes, edges, directed),
    [nodes, edges, directed]
  );

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setSelected(null);
    setStatusMessage(MODE_INFO[newMode].hint);
  };

  const handleAddNode = (x, y) => {
    if (nextId >= MAX_NODES) {
      setStatusMessage(
        `Maximum node ID limit reached (A–${indexToLabel(MAX_NODES - 1)}). Clear the graph to reset IDs.`
      );
      return;
    }

    const id = indexToLabel(nextId);
    setNodes((prev) => [...prev, { id, x, y }]);
    setNextId((prev) => prev + 1);
    setStatusMessage(`Added node ${id} at (${x}, ${y}).`);
  };

  const handleSelectNode = (nodeId) => {
    if (!selected) {
      setSelected(nodeId);
      setStatusMessage(`Selected ${nodeId}. Click another node to create an edge.`);
      return;
    }

    if (selected === nodeId) {
      setSelected(null);
      setStatusMessage("Self-loops are ignored. Selection cleared.");
      return;
    }

    const exists = edges.some((edge) =>
      directed
        ? edge.from === selected && edge.to === nodeId
        : (edge.from === selected && edge.to === nodeId) ||
          (edge.from === nodeId && edge.to === selected)
    );

    if (exists) {
      setStatusMessage(
        `Edge between ${selected} and ${nodeId} already exists.`
      );
      setSelected(null);
      return;
    }

    setEdges((prev) => [...prev, { from: selected, to: nodeId }]);
    setStatusMessage(
      directed
        ? `Added directed edge ${selected} → ${nodeId}.`
        : `Added undirected edge ${selected} — ${nodeId}.`
    );
    setSelected(null);
  };

  const handleMoveNode = (nodeId, x, y) => {
    setNodes((prev) =>
      prev.map((node) => (node.id === nodeId ? { ...node, x, y } : node))
    );
  };

  const handleDeleteNode = (nodeId) => {
    setNodes((prev) => prev.filter((node) => node.id !== nodeId));
    setEdges((prev) =>
      prev.filter((edge) => edge.from !== nodeId && edge.to !== nodeId)
    );
    if (selected === nodeId) setSelected(null);
    setStatusMessage(`Deleted node ${nodeId} and all incident edges.`);
  };

  const handleDeleteEdge = (from, to) => {
    setEdges((prev) =>
      prev.filter((edge) => !(edge.from === from && edge.to === to))
    );
    setStatusMessage(`Deleted edge ${from} — ${to}.`);
  };

  const handleToggleDirected = () => {
    setDirected((prev) => {
      const next = !prev;
      setStatusMessage(
        next
          ? "Switched to Directed mode (arrowheads enabled)."
          : "Switched to Undirected mode (edges are bidirectional)."
      );
      return next;
    });
  };

  const handleLoadSample = () => {
    setNodes(SAMPLE_GRAPH.nodes);
    setEdges(SAMPLE_GRAPH.edges);
    setSelected(null);
    setNextId(SAMPLE_GRAPH.nodes.length);
    setStatusMessage("Loaded sample graph (A–B, A–C, B–D, C–D, D–E).");
  };

  const handleClear = () => {
    setNodes([]);
    setEdges([]);
    setSelected(null);
    setNextId(0);
    setStatusMessage("Graph cleared.");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            Graph Editor (Builder)
          </h2>
          <p className="text-xs text-slate-400">
            Build and edit custom graphs • IDs A–T are never reused after deletion • Traversal replay arrives in Day 24
          </p>
        </div>

        <div className="text-xs text-slate-400">
          Nodes: <span className="font-mono text-slate-200">{nodes.length}</span>{" "}
          | Edges: <span className="font-mono text-slate-200">{edges.length}</span>{" "}
          | Next ID:{" "}
          <span className="font-mono text-amber-400">
            {nextId < MAX_NODES ? indexToLabel(nextId) : "MAX"}
          </span>
        </div>
      </div>

      {/* Mode & Action Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-3">
        {/* Four Explicit Modes */}
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(MODE_INFO).map(([key, info]) => {
            const isActive = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleModeChange(key)}
                className={`rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? key === "delete"
                      ? "bg-red-600 text-white"
                      : "bg-amber-600 text-white"
                    : "border border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {info.label}
              </button>
            );
          })}
        </div>

        <div className="mx-1 h-6 w-px bg-slate-700" />

        {/* Directed / Undirected Toggle */}
        <button
          type="button"
          onClick={handleToggleDirected}
          className={`rounded border px-3 py-1.5 text-sm font-medium transition-colors ${
            directed
              ? "border-sky-500 bg-sky-600/25 text-sky-300"
              : "border-slate-600 bg-slate-900 text-slate-300 hover:bg-slate-700"
          }`}
        >
          {directed ? "Directed (→)" : "Undirected (—)"}
        </button>

        {/* Presets */}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="rounded border border-slate-600 bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-600"
          >
            Load Sample
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Status Line */}
      <div className="rounded-md border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-amber-300">
        {statusMessage}
      </div>

      {/* Interactive SVG Canvas */}
      <GraphCanvas
        nodes={nodes}
        edges={edges}
        directed={directed}
        mode={mode}
        selected={selected}
        onAddNode={handleAddNode}
        onSelectNode={handleSelectNode}
        onMoveNode={handleMoveNode}
        onDeleteNode={handleDeleteNode}
        onDeleteEdge={handleDeleteEdge}
        onClearSelection={() => {
          setSelected(null);
          setStatusMessage("Selection cleared.");
        }}
      />

      {/* Live Adjacency List Readout */}
      <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Adjacency List ({directed ? "Directed" : "Undirected"} • Sorted Neighbors)
          </span>
          <span className="font-mono text-xs text-slate-500">
            buildAdjacency(nodes, edges, {String(directed)})
          </span>
        </div>

        {nodes.length === 0 ? (
          <p className="text-xs text-slate-500">No vertices in graph.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(adjacencyList).map(([vertex, neighbors]) => (
              <div
                key={vertex}
                className="flex items-center gap-2 rounded border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 font-mono text-sm"
              >
                <span className="font-bold text-amber-400">{vertex}:</span>
                <span className="text-slate-200">
                  [{neighbors.length > 0 ? neighbors.join(", ") : "∅"}]
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}