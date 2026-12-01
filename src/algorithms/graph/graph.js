// src/algorithms/graph/graph.js

export function buildAdjacency(nodes, edges, directed = false) {
  const adj = {};
  const nodeIds = new Set();

  for (const node of nodes) {
    adj[node.id] = new Set();
    nodeIds.add(node.id);
  }

  for (const { from, to } of edges) {
    // Ignore edges referencing missing nodes or self-loops
    if (!nodeIds.has(from) || !nodeIds.has(to) || from === to) {
      continue;
    }

    adj[from].add(to);
    if (!directed) {
      adj[to].add(from);
    }
  }

  // Convert Sets to sorted arrays for deterministic traversal order
  const sortedAdj = {};
  for (const id of Object.keys(adj)) {
    sortedAdj[id] = [...adj[id]].sort((a, b) => a.localeCompare(b));
  }

  return sortedAdj;
}

export const SAMPLE_GRAPH = {
  nodes: [
    { id: "A", x: 100, y: 150 },
    { id: "B", x: 240, y: 70 },
    { id: "C", x: 240, y: 230 },
    { id: "D", x: 380, y: 150 },
    { id: "E", x: 520, y: 150 },
  ],
  edges: [
    { from: "A", to: "B" },
    { from: "A", to: "C" },
    { from: "B", to: "D" },
    { from: "C", to: "D" },
    { from: "D", to: "E" },
  ],
};