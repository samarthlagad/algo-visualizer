/**
 * Doubly linked list with step-by-step operations.
 *
 * list: { nodes, head, tail, nextId }
 *   nodes   map of id -> { id, value, prev, next }, where prev and next are
 *           ids (or null). Pointers really are stored, one at a time, so a
 *           step can show a half-finished rewiring.
 *   head    id of the first node (or null)     tail   id of the last node (or null)
 *   nextId  next unused id (ids are never reused)
 *
 * Every operation returns snapshot steps. Besides the list itself a step has:
 *   order     ids left to right as drawn (a node being inserted already has its place)
 *   current   id the pointer is visiting             visited  ids already visited
 *   hot       [{ id, field: 'prev' | 'next' }] pointers being assigned in this step
 *   created   id of the new node                     unlinked ids not yet wired in
 *   removing  id of the node being unlinked
 */

export const DLL_CAPACITY = 8;

const cloneNodes = (nodes) =>
  Object.fromEntries(Object.entries(nodes).map(([id, n]) => [id, { ...n }]));

export function fromArray(values = []) {
  const nodes = {};
  values.forEach((value, i) => {
    nodes[i] = { id: i, value, prev: i === 0 ? null : i - 1, next: i === values.length - 1 ? null : i + 1 };
  });
  return {
    nodes,
    head: values.length ? 0 : null,
    tail: values.length ? values.length - 1 : null,
    nextId: values.length,
  };
}

export const countNodes = (list) => Object.keys(list.nodes).length;

/** Ids from head to tail following next pointers. */
export function orderOf(list) {
  const ids = [];
  let id = list.head;
  while (id !== null && ids.length <= countNodes(list)) {
    ids.push(id);
    id = list.nodes[id].next;
  }
  return ids;
}

export const toArray = (list) => orderOf(list).map((id) => list.nodes[id].value);

/** Values from tail to head following prev pointers. */
export function toArrayBackward(list) {
  const out = [];
  let id = list.tail;
  while (id !== null && out.length <= countNodes(list)) {
    out.push(list.nodes[id].value);
    id = list.nodes[id].prev;
  }
  return out;
}

/** Throws if pointers are inconsistent. Used by tests. */
export function assertConsistent(list) {
  const count = countNodes(list);
  if (count === 0) {
    if (list.head !== null || list.tail !== null) throw new Error('empty list must have null head and tail');
    return;
  }
  const forward = orderOf(list);
  if (forward.length !== count) throw new Error('following next from head does not reach every node');
  if (new Set(forward).size !== count) throw new Error('cycle in next pointers');
  if (list.nodes[list.head].prev !== null) throw new Error('head.prev must be null');
  if (list.nodes[list.tail].next !== null) throw new Error('tail.next must be null');
  if (forward[forward.length - 1] !== list.tail) throw new Error('tail is not the last node');
  forward.forEach((id, i) => {
    const node = list.nodes[id];
    if (i > 0 && node.prev !== forward[i - 1]) throw new Error(`node ${id} has the wrong prev`);
    if (i < forward.length - 1 && node.next !== forward[i + 1]) throw new Error(`node ${id} has the wrong next`);
  });
}

function context(list) {
  const w = {
    nodes: cloneNodes(list.nodes),
    head: list.head,
    tail: list.tail,
    nextId: list.nextId,
  };
  const order = orderOf(list);
  const steps = [];
  const val = (id) => w.nodes[id].value;
  const snap = (message, extra = {}) => {
    steps.push({
      nodes: cloneNodes(w.nodes),
      head: w.head,
      tail: w.tail,
      nextId: w.nextId,
      order: [...order],
      current: null,
      visited: [],
      hot: [],
      created: null,
      unlinked: [],
      removing: null,
      error: false,
      message,
      ...extra,
    });
  };
  const fail = (message) => {
    snap(message, { error: true });
    return steps;
  };
  return { w, order, steps, val, snap, fail };
}

function newNode(ctx, value, position) {
  const { w, order } = ctx;
  const id = w.nextId++;
  w.nodes[id] = { id, value, prev: null, next: null };
  order.splice(position, 0, id);
  return id;
}

export function getInsertHeadSteps(list, value) {
  const ctx = context(list);
  const { w, snap, val } = ctx;
  if (countNodes(list) >= DLL_CAPACITY) {
    return ctx.fail(`The list is full (${DLL_CAPACITY} nodes). Delete a node first.`);
  }

  const id = newNode(ctx, value, 0);
  snap(`Create a new node holding ${value}. Both of its pointers start as null.`, { created: id, unlinked: [id] });

  if (w.head === null) {
    w.head = id;
    w.tail = id;
    snap('The list was empty, so the new node becomes both head and tail.', { created: id });
  } else {
    const old = w.head;
    w.nodes[id].next = old;
    snap(`Set new.next to the old head (${val(old)}).`, { created: id, unlinked: [id], hot: [{ id, field: 'next' }] });
    w.nodes[old].prev = id;
    snap(`Set the old head's prev to the new node, so the link now works in both directions.`, {
      created: id,
      hot: [{ id: old, field: 'prev' }],
    });
    w.head = id;
    snap(`Move head to the new node. Inserted ${value} at the head in O(1).`, { created: id });
  }
  return ctx.steps;
}

export function getInsertTailSteps(list, value) {
  const ctx = context(list);
  const { w, snap, val, order } = ctx;
  if (countNodes(list) >= DLL_CAPACITY) {
    return ctx.fail(`The list is full (${DLL_CAPACITY} nodes). Delete a node first.`);
  }

  const id = newNode(ctx, value, order.length);
  snap(`Create a new node holding ${value}. Both of its pointers start as null.`, { created: id, unlinked: [id] });

  if (w.tail === null) {
    w.head = id;
    w.tail = id;
    snap('The list was empty, so the new node becomes both head and tail.', { created: id });
  } else {
    const old = w.tail;
    w.nodes[id].prev = old;
    snap(`Set new.prev to the old tail (${val(old)}). Because we keep a tail pointer, no traversal is needed.`, {
      created: id,
      unlinked: [id],
      hot: [{ id, field: 'prev' }],
    });
    w.nodes[old].next = id;
    snap(`Set the old tail's next to the new node.`, { created: id, hot: [{ id: old, field: 'next' }] });
    w.tail = id;
    snap(`Move tail to the new node. Inserted ${value} at the tail in O(1).`, { created: id });
  }
  return ctx.steps;
}

/** Walks to `position`, starting from whichever end is nearer. Returns the node id. */
function walkTo(ctx, position, n) {
  const { w, snap, val } = ctx;
  const fromHead = position <= (n - 1) / 2;
  let id = fromHead ? w.head : w.tail;
  let i = fromHead ? 0 : n - 1;
  const visited = [];

  snap(
    `Position ${position} is ${fromHead ? 'in the first half' : 'in the second half'}, so start at the ${
      fromHead ? 'head' : 'tail'
    } and follow ${fromHead ? 'next' : 'prev'} pointers.`,
    { current: id, visited: [] }
  );

  while (i !== position) {
    visited.push(id);
    id = fromHead ? w.nodes[id].next : w.nodes[id].prev;
    i += fromHead ? 1 : -1;
    snap(`Move to position ${i} (${val(id)}).`, { current: id, visited: [...visited] });
  }
  return id;
}

export function getInsertAtSteps(list, index, value) {
  const n = countNodes(list);
  if (!Number.isInteger(index) || index < 0 || index > n) {
    const ctx = context(list);
    return ctx.fail(`Position ${index} is out of range. Valid positions are 0 to ${n}.`);
  }
  if (index === 0) return getInsertHeadSteps(list, value);
  if (index === n) return getInsertTailSteps(list, value);

  const ctx = context(list);
  const { w, snap } = ctx;
  if (n >= DLL_CAPACITY) return ctx.fail(`The list is full (${DLL_CAPACITY} nodes). Delete a node first.`);

  const cur = walkTo(ctx, index, n);
  snap(`Reached position ${index}. This node (${w.nodes[cur].value}) will move one place to the right.`, {
    current: cur,
  });

  const prevId = w.nodes[cur].prev;
  const id = newNode(ctx, value, index);
  snap(`Create a new node holding ${value}.`, { created: id, unlinked: [id], current: cur });

  w.nodes[id].prev = prevId;
  snap(`Set new.prev to the node before position ${index}.`, { created: id, unlinked: [id], hot: [{ id, field: 'prev' }] });
  w.nodes[id].next = cur;
  snap(`Set new.next to the node that is being pushed right.`, { created: id, unlinked: [id], hot: [{ id, field: 'next' }] });
  w.nodes[prevId].next = id;
  snap(`Set the previous node's next to the new node.`, { created: id, hot: [{ id: prevId, field: 'next' }] });
  w.nodes[cur].prev = id;
  snap(`Set the displaced node's prev to the new node. Inserted ${value} at position ${index}.`, {
    created: id,
    hot: [{ id: cur, field: 'prev' }],
  });
  return ctx.steps;
}

/** Unlinks the node at `position` (already reached) and frees it. */
function unlink(ctx, id, position) {
  const { w, order, snap, val } = ctx;
  const node = w.nodes[id];
  const value = node.value;

  if (node.prev === null && node.next === null) {
    w.head = null;
    w.tail = null;
    snap(`${value} was the only node, so head and tail both become null.`, { removing: id });
  } else if (node.prev === null) {
    w.head = node.next;
    snap(`${value} is the head, so move head to the next node (${val(w.head)}).`, { removing: id });
    w.nodes[w.head].prev = null;
    snap(`Set the new head's prev to null.`, { removing: id, hot: [{ id: w.head, field: 'prev' }] });
  } else if (node.next === null) {
    w.tail = node.prev;
    snap(`${value} is the tail, so move tail to the previous node (${val(w.tail)}).`, { removing: id });
    w.nodes[w.tail].next = null;
    snap(`Set the new tail's next to null.`, { removing: id, hot: [{ id: w.tail, field: 'next' }] });
  } else {
    w.nodes[node.prev].next = node.next;
    snap(`Set the previous node's next to skip over ${value}.`, { removing: id, hot: [{ id: node.prev, field: 'next' }] });
    w.nodes[node.next].prev = node.prev;
    snap(`Set the next node's prev to skip back over ${value}.`, { removing: id, hot: [{ id: node.next, field: 'prev' }] });
  }

  delete w.nodes[id];
  order.splice(position, 1);
  snap(`Nothing points to ${value} any more, so the node is removed.`);
}

export function getDeleteAtSteps(list, index) {
  const n = countNodes(list);
  const ctx = context(list);
  if (n === 0) return ctx.fail('The list is empty, so there is nothing to delete.');
  if (!Number.isInteger(index) || index < 0 || index >= n) {
    return ctx.fail(`Position ${index} is out of range. Valid positions are 0 to ${n - 1}.`);
  }
  const id = walkTo(ctx, index, n);
  ctx.snap(`Reached position ${index}: the node holding ${ctx.val(id)}.`, { current: id, removing: id });
  unlink(ctx, id, index);
  return ctx.steps;
}

export function getDeleteValueSteps(list, value) {
  const n = countNodes(list);
  const ctx = context(list);
  if (n === 0) return ctx.fail('The list is empty, so there is nothing to delete.');

  const { w, snap, val } = ctx;
  let id = w.head;
  let position = 0;
  const visited = [];
  snap(`Search from the head for the first node holding ${value}.`, { current: id });

  while (id !== null && val(id) !== value) {
    visited.push(id);
    id = w.nodes[id].next;
    position += 1;
    if (id !== null) snap(`${val(visited.at(-1))} is not ${value}. Move to the next node.`, { current: id, visited: [...visited] });
  }

  if (id === null) {
    snap(`Reached null without finding ${value}. Nothing was deleted.`, { visited: [...visited], error: true });
    return ctx.steps;
  }

  snap(`Found ${value} at position ${position}.`, { current: id, removing: id, visited: [...visited] });
  unlink(ctx, id, position);
  return ctx.steps;
}

export function getTraverseSteps(list, direction = 'forward') {
  const ctx = context(list);
  const { w, snap, val } = ctx;
  if (countNodes(list) === 0) return ctx.fail('The list is empty, so there is nothing to traverse.');

  const forward = direction === 'forward';
  let id = forward ? w.head : w.tail;
  const visited = [];
  const output = [];

  snap(`Start at the ${forward ? 'head' : 'tail'} and follow ${forward ? 'next' : 'prev'} pointers.`, { current: id });

  while (id !== null) {
    visited.push(id);
    output.push(val(id));
    snap(`Visit ${val(id)}. Visited so far: ${output.join(', ')}.`, { current: id, visited: [...visited] });
    id = forward ? w.nodes[id].next : w.nodes[id].prev;
  }

  snap(
    `Reached null: the ${forward ? 'forward' : 'backward'} traversal visited ${visited.length} node${
      visited.length === 1 ? '' : 's'
    } (${output.join(', ')}).`,
    { visited: [...visited] }
  );
  return ctx.steps;
}

/** The list held by the last step of an operation. */
export function stateFromStep(step) {
  return { nodes: cloneNodes(step.nodes), head: step.head, tail: step.tail, nextId: step.nextId };
}
