// src/pages/GraphPage.jsx
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import Narration from "../components/Narration";
import { useState, useMemo } from "react";
import { buildAdjacency, SAMPLE_GRAPH } from "../algorithms/graph/graph";
import GraphCanvas from "../components/GraphCanvas";
import GraphRunView from "../components/GraphRunView";
import ComplexityPanel from "../components/ComplexityPanel";
import { complexity } from "../data/complexity";
import { GRAPH_ALGORITHMS } from "../algorithms/graph";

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
  const [runAlgo, setRunAlgo] = useState("bfs");
  const [startId, setStartId] = useState("A");
  const [run, setRun] = useState(null); // frozen snapshot while a traversal plays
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

  const effectiveStart = nodes.some((n) => n.id === startId)
    ? startId
    : nodes[0]?.id ?? "";

  const handleRun = () => {
    if (nodes.length === 0) {
      setStatusMessage("Add at least one node before running a traversal.");
      return;
    }
    const steps = GRAPH_ALGORITHMS[runAlgo](nodes, edges, effectiveStart, directed);
    setRun({
      id: Date.now(),
      algo: runAlgo,
      start: effectiveStart,
      nodes,
      edges,
      directed,
      steps,
    });
  };

  if (run) {
    return (
      <div className="space-y-5">
        <PageHeader
          title={run.algo === "bfs" ? "Breadth-first search" : "Depth-first search"}
          subtitle="Replaying a snapshot of your graph. Press Edit graph to change it and run again."
        />
        <GraphRunView key={run.id} run={run} onExit={() => setRun(null)} />
        <ComplexityPanel info={complexity[run.algo]} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Graph editor"
        subtitle="Build a graph with nodes and edges. Node letters are never reused after you delete one."
      >
        <span className="chip">Nodes {nodes.length}</span>
        <span className="chip">Edges {edges.length}</span>
        <span className="chip">
          Next: {nextId < MAX_NODES ? indexToLabel(nextId) : "none left"}
        </span>
      </PageHeader>

      {/* Mode & Action Toolbar */}
      <div className="panel flex flex-wrap items-center gap-3 p-3">
        {/* Four explicit modes as a segmented control */}
        <div role="group" aria-label="Editing mode" className="flex rounded-lg bg-sunken p-1">
          {Object.entries(MODE_INFO).map(([key, info]) => {
            const isActive = mode === key;

  return (
              <button
                key={key}
                type="button"
                onClick={() => handleModeChange(key)}
                aria-pressed={isActive}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? key === "delete"
                      ? "bg-swap text-brand-ink shadow-sm"
                      : "bg-surface text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {info.label}
              </button>
            );
          })}
        </div>

        <Button onClick={handleToggleDirected} aria-pressed={directed}>
          {directed ? "Directed edges (→)" : "Undirected edges (—)"}
        </Button>

        {/* Presets */}
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" onClick={handleLoadSample}>Load sample</Button>
          <Button size="sm" variant="danger" onClick={handleClear}>Clear</Button>
        </div>
      </div>

      <Narration message={statusMessage} />

      {/* Run a traversal */}
      <div className="panel flex flex-wrap items-center gap-3 p-3">
        <span className="text-sm font-semibold text-ink">Run a traversal</span>
        <select
          aria-label="Traversal algorithm"
          value={runAlgo}
          onChange={(e) => setRunAlgo(e.target.value)}
          className="field"
        >
          <option value="bfs">Breadth-first (BFS)</option>
          <option value="dfs">Depth-first (DFS)</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-muted">
          Start at
          <select
            aria-label="Start node"
            value={effectiveStart}
            onChange={(e) => setStartId(e.target.value)}
            disabled={nodes.length === 0}
            className="field"
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>
        </label>
        <Button variant="primary" onClick={handleRun} disabled={nodes.length === 0}>
          Run
        </Button>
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
      <div className="panel p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">
            Adjacency list ({directed ? "directed" : "undirected"}, neighbors sorted)
          </span>
          <span className="font-mono text-xs text-faint">
            buildAdjacency(nodes, edges, {String(directed)})
          </span>
        </div>

        {nodes.length === 0 ? (
          <p className="text-xs text-faint">No vertices in graph.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
            {Object.entries(adjacencyList).map(([vertex, neighbors]) => (
              <div
                key={vertex}
                className="flex items-center gap-2 rounded-lg bg-sunken px-3 py-1.5 font-mono text-sm"
              >
                <span className="font-semibold text-brand">{vertex}:</span>
                <span className="text-ink">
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