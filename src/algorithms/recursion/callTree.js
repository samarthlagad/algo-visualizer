/**
 * Records a recursive computation as a call tree, one snapshot per event.
 *
 * node: { id, label, parent, children, status, result }
 *   status  'open'      the call has started and is waiting or running
 *           'returned'  the call finished and gave a result back
 *           'base'      finished through a base case (no more calls)
 *           'memo'      answered from the memo table (no more calls)
 *
 * A snapshot holds the nodes created so far, the call stack (ids, newest last)
 * and the node the explanation is about. `layout` is shared by every snapshot
 * and filled in once the whole tree is known, so positions never jump.
 */

export function createRecorder(makeAux) {
  const nodes = [];
  const stack = [];
  const steps = [];
  const layout = {};
  const counters = { calls: 0, memoHits: 0 };

  const snapshot = (message, line, extra = {}) => {
    steps.push({
      nodes: nodes.map((n) => ({ ...n, children: [...n.children] })),
      stack: [...stack],
      current: stack.length ? stack[stack.length - 1] : null,
      layout,
      calls: counters.calls,
      memoHits: counters.memoHits,
      line,
      message,
      aux: makeAux ? makeAux(nodes, stack, counters) : [],
      ...extra,
    });
  };

  const enter = (label, parent) => {
    const node = { id: nodes.length, label, parent, children: [], status: 'open', result: null };
    nodes.push(node);
    if (parent !== null) nodes[parent].children.push(node.id);
    stack.push(node.id);
    counters.calls += 1;
    return node.id;
  };

  const leave = (id, result, status = 'returned') => {
    nodes[id].status = status;
    nodes[id].result = result;
    if (status === 'memo') counters.memoHits += 1;
    stack.pop();
  };

  const finish = () => {
    Object.assign(layout, layoutCallTree(nodes));
    return steps;
  };

  return { nodes, stack, steps, counters, snapshot, enter, leave, finish };
}

/**
 * Tidy-tree positions in grid units: leaves take consecutive columns from the
 * left, and each parent sits halfway between its first and last child.
 */
export function layoutCallTree(nodes) {
  const positions = {};
  if (nodes.length === 0) return positions;

  let nextColumn = 0;
  const place = (id, depth) => {
    const node = nodes[id];
    if (node.children.length === 0) {
      positions[id] = { x: nextColumn, y: depth };
      nextColumn += 1;
      return;
    }
    node.children.forEach((child) => place(child, depth + 1));
    const first = positions[node.children[0]].x;
    const last = positions[node.children[node.children.length - 1]].x;
    positions[id] = { x: (first + last) / 2, y: depth };
  };

  place(0, 0);
  return positions;
}

/** Fibonacci with fib(0) = 0 and fib(1) = 1. */
export function fibValue(n) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}

/** How many calls the plain recursive fib(n) makes: 2 * fib(n + 1) - 1. */
export const fibCallCount = (n) => 2 * fibValue(n + 1) - 1;

/** Calls the memoized version makes: one per distinct value, plus one memo hit per value above 1. */
export const fibMemoCallCount = (n) => (n <= 1 ? 1 : 2 * n - 1);
