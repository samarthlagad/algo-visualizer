import { describe, it, expect } from 'vitest';
import { buildAdjacency, SAMPLE_GRAPH } from './graph.js';
import { getBFSSteps, getDFSSteps } from './traversals.js';

const ids = (list) => list.map((id) => ({ id, x: 0, y: 0 }));
const edgeList = (pairs) => pairs.map(([from, to]) => ({ from, to }));

const nodes = ids(['A', 'B', 'C', 'D', 'E']);
const edges = edgeList([['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]);

describe('buildAdjacency', () => {
  it('adds both directions for undirected graphs and sorts neighbors', () => {
    const adj = buildAdjacency(nodes, edges, false);
    expect(adj.D).toEqual(['B', 'C', 'E']);
    expect(adj.A).toEqual(['B', 'C']);
  });

  it('keeps one direction for directed graphs', () => {
    const adj = buildAdjacency(nodes, edges, true);
    expect(adj.E).toEqual([]);
    expect(adj.A).toEqual(['B', 'C']);
  });

  it('ignores self-loops and duplicate edges', () => {
    const adj = buildAdjacency(ids(['A', 'B']), edgeList([['A', 'A'], ['A', 'B'], ['B', 'A']]), false);
    expect(adj.A).toEqual(['B']);
    expect(adj.B).toEqual(['A']);
  });
});

describe('BFS and DFS', () => {
  it('BFS visits level by level', () => {
    expect(getBFSSteps(nodes, edges, 'A', false).at(-1).visited).toEqual(['A', 'B', 'C', 'D', 'E']);
  });

  it('DFS goes deep before wide', () => {
    expect(getDFSSteps(nodes, edges, 'A', false).at(-1).visited).toEqual(['A', 'B', 'D', 'C', 'E']);
  });

  it('only visits nodes reachable from the start', () => {
    const split = ids(['A', 'B', 'C']);
    const e = edgeList([['A', 'B']]);
    for (const run of [getBFSSteps, getDFSSteps]) {
      expect(run(split, e, 'A', false).at(-1).visited).toEqual(['A', 'B']);
    }
  });

  it('terminates on a cycle and visits each node once', () => {
    const tri = ids(['A', 'B', 'C']);
    const e = edgeList([['A', 'B'], ['B', 'C'], ['C', 'A']]);
    for (const run of [getBFSSteps, getDFSSteps]) {
      const visited = run(tri, e, 'A', false).at(-1).visited;
      expect(new Set(visited).size).toBe(visited.length);
      expect(visited).toHaveLength(3);
    }
  });

  it('records n - 1 tree edges for a connected graph', () => {
    for (const run of [getBFSSteps, getDFSSteps]) {
      const treeEdges = run(nodes, edges, 'A', false).filter((s) => s.treeEdge);
      expect(treeEdges).toHaveLength(nodes.length - 1);
    }
  });

  it('works on the built-in sample graph', () => {
    const { nodes: n, edges: e } = SAMPLE_GRAPH;
    expect(getBFSSteps(n, e, n[0].id, false).at(-1).visited.length).toBeGreaterThan(0);
  });
});
