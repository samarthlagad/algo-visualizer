// src/algorithms/graph/traversals.js
import { buildAdjacency } from "./graph.js";

export function getBFSSteps(nodes, edges, startId, directed = false) {
  const steps = [];

  if (!nodes || nodes.length === 0) {
    steps.push({
      current: null,
      queue: [],
      visited: [],
      discovered: [],
      message: "Graph is empty.",
    });
    return steps;
  }

  const adj = buildAdjacency(nodes, edges, directed);
  if (!Object.prototype.hasOwnProperty.call(adj, startId)) {
    steps.push({
      current: null,
      queue: [],
      visited: [],
      discovered: [],
      message: `Start node "${startId}" does not exist in the graph.`,
    });
    return steps;
  }

  const queue = [startId];
  const discovered = new Set([startId]); // Marked on enqueue to prevent duplicate queue entries
  const visited = [];

  steps.push({
    current: null,
    queue: [...queue],
    visited: [...visited],
    discovered: [...discovered],
    message: `Enqueued start node ${startId} and marked discovered.`,
  });

  while (queue.length > 0) {
    const current = queue.shift();
    visited.push(current);

    steps.push({
      current,
      queue: [...queue],
      visited: [...visited],
      discovered: [...discovered],
      message: `Dequeued and visiting ${current}.`,
    });

    for (const neighbor of adj[current]) {
      if (!discovered.has(neighbor)) {
        discovered.add(neighbor);
        queue.push(neighbor);

        steps.push({
          current,
          queue: [...queue],
          visited: [...visited],
          discovered: [...discovered],
          treeEdge: [current, neighbor],
          message: `Discovered ${neighbor} from ${current} — enqueued.`,
        });
      }
    }
  }

  steps.push({
    current: null,
    queue: [],
    visited: [...visited],
    discovered: [...discovered],
    message: `BFS complete: ${visited.join(" → ")}`,
  });

  return steps;
}

/**
 * Iterative DFS using an explicit stack.
 * Shipped instead of recursive DFS so each step exposes the live `stack` array
 * directly to the UI (matching Day 19's call-stack panel) without risking call-stack overflow.
 * Neighbors are pushed in reverse sorted order so the smallest ID sits on top and pops first.
 */
export function getDFSSteps(nodes, edges, startId, directed = false) {
  const steps = [];

  if (!nodes || nodes.length === 0) {
    steps.push({
      current: null,
      stack: [],
      visited: [],
      discovered: [],
      message: "Graph is empty.",
    });
    return steps;
  }

  const adj = buildAdjacency(nodes, edges, directed);
  if (!Object.prototype.hasOwnProperty.call(adj, startId)) {
    steps.push({
      current: null,
      stack: [],
      visited: [],
      discovered: [],
      message: `Start node "${startId}" does not exist in the graph.`,
    });
    return steps;
  }

  const stack = [startId];
  const via = {}; // node -> edge that most recently pushed it
  const visitedSet = new Set();
  const visited = [];

  steps.push({
    current: null,
    stack: [...stack],
    visited: [...visited],
    discovered: [...stack],
    message: `Pushed start node ${startId} onto stack.`,
  });

  while (stack.length > 0) {
    const current = stack.pop();

    if (visitedSet.has(current)) {
      steps.push({
        current,
        stack: [...stack],
        visited: [...visited],
        discovered: [...new Set([...visited, ...stack])],
        message: `Popped ${current}, already visited — skipping.`,
      });
      continue;
    }

    visitedSet.add(current);
    visited.push(current);

    steps.push({
      current,
      stack: [...stack],
      visited: [...visited],
      discovered: [...new Set([...visited, ...stack])],
      treeEdge: via[current] ?? null,
      message: `Popped and visiting ${current}.`,
    });

    // Push in reverse alphabetical order so the alphabetically first neighbor pops next
    const reversedNeighbors = [...adj[current]].reverse();
    for (const neighbor of reversedNeighbors) {
      if (!visitedSet.has(neighbor)) {
        stack.push(neighbor);
        via[neighbor] = [current, neighbor];
        steps.push({
          current,
          stack: [...stack],
          visited: [...visited],
          discovered: [...new Set([...visited, ...stack])],
          message: `Pushed unvisited neighbor ${neighbor} onto stack.`,
        });
      }
    }
  }

  steps.push({
    current: null,
    stack: [],
    visited: [...visited],
    discovered: [...visited],
    message: `DFS complete: ${visited.join(" → ")}`,
  });

  return steps;
}