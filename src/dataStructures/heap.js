/**
 * Binary heap (min or max) stored in an array, with step-by-step operations.
 *
 * state: { type: 'min' | 'max', items: [{ value, label }] }
 *   Index math for item i:  parent = floor((i - 1) / 2)   left = 2i + 1   right = 2i + 2
 *   Heap property: every parent has higher priority than (or equal to) its children.
 *     min-heap: parent <= child        max-heap: parent >= child
 *   `label` is optional and is used when the heap acts as a priority queue.
 *
 * Every operation returns snapshot steps. A step has:
 *   items    the array at that moment
 *   focus    index of the node being moved or examined (or null)
 *   compare  [i, j] indexes being compared
 *   swapped  [i, j] indexes just swapped
 *   removed  the item that just left the heap (extract)
 */

export const HEAP_CAPACITY = 15;

export const parentOf = (i) => Math.floor((i - 1) / 2);
export const leftOf = (i) => 2 * i + 1;
export const rightOf = (i) => 2 * i + 2;

export function createHeap(type = 'min', values = []) {
  return { type, items: values.map((v) => (typeof v === 'object' ? { ...v } : { value: v, label: '' })) };
}

/** True when a should sit above b. Equal values do not move. */
const higher = (type, a, b) => (type === 'min' ? a.value < b.value : a.value > b.value);

export function isHeap(state) {
  const { type, items } = state;
  for (let i = 1; i < items.length; i++) {
    if (higher(type, items[i], items[parentOf(i)])) return false;
  }
  return true;
}

const word = (type) => (type === 'min' ? 'smaller' : 'larger');
const rule = (type) => (type === 'min' ? 'smaller than or equal to' : 'larger than or equal to');
const show = (item) => (item.label ? `${item.value} (${item.label})` : String(item.value));

function context(state) {
  const type = state.type;
  const items = state.items.map((it) => ({ ...it }));
  const steps = [];
  const snap = (message, extra = {}) =>
    steps.push({
      type,
      items: items.map((it) => ({ ...it })),
      focus: null,
      compare: [],
      swapped: [],
      removed: null,
      error: false,
      message,
      ...extra,
    });
  const fail = (message) => {
    snap(message, { error: true });
    return steps;
  };
  return { type, items, steps, snap, fail };
}

function siftUp(ctx, start) {
  const { type, items, snap } = ctx;
  let i = start;

  while (i > 0) {
    const p = parentOf(i);
    snap(
      `Compare ${show(items[i])} with its parent ${show(items[p])}. In a ${type}-heap a parent must be ${rule(type)} its children.`,
      { focus: i, compare: [i, p] }
    );

    if (higher(type, items[i], items[p])) {
      [items[i], items[p]] = [items[p], items[i]];
      snap(`${show(items[p])} is ${word(type)} than its parent, so swap them. It moves up to index ${p}.`, {
        focus: p,
        swapped: [i, p],
      });
      i = p;
    } else {
      snap(`The parent is already ${rule(type)} ${show(items[i])}, so the heap property holds. Stop.`, { focus: i });
      return;
    }
  }
  snap(`${show(items[i])} reached the root (index 0). Stop.`, { focus: i });
}

function siftDown(ctx, start, size) {
  const { type, items, snap } = ctx;
  let i = start;

  for (;;) {
    const l = leftOf(i);
    const r = rightOf(i);

    if (l >= size) {
      snap(`${show(items[i])} (index ${i}) has no children, so it is in place. Stop.`, { focus: i });
      return;
    }

    let best = l;
    if (r < size) {
      best = higher(type, items[r], items[l]) ? r : l;
      snap(
        `Compare the two children ${show(items[l])} and ${show(items[r])}. The ${word(type)} one, ${show(items[best])}, is the one that could move up.`,
        { focus: i, compare: [l, r] }
      );
    }

    snap(`Compare ${show(items[i])} with its ${word(type)} child ${show(items[best])}.`, {
      focus: i,
      compare: [i, best],
    });

    if (higher(type, items[best], items[i])) {
      [items[i], items[best]] = [items[best], items[i]];
      snap(`The child is ${word(type)}, so swap. ${show(items[best])} moves down to index ${best}.`, {
        focus: best,
        swapped: [i, best],
      });
      i = best;
    } else {
      snap(`${show(items[i])} is already ${rule(type)} both children, so the heap property holds. Stop.`, {
        focus: i,
      });
      return;
    }
  }
}

export function getInsertSteps(state, value, label = '') {
  const ctx = context(state);
  const { items, snap } = ctx;

  if (items.length >= HEAP_CAPACITY) {
    return ctx.fail(`The heap is full (${HEAP_CAPACITY} items). Remove an item first.`);
  }

  const item = { value, label };
  items.push(item);
  snap(
    `Add ${show(item)} at the end of the array (index ${items.length - 1}). That is the next free spot in the tree, so the tree stays complete. It may break the heap property, so sift it up.`,
    { focus: items.length - 1 }
  );
  siftUp(ctx, items.length - 1);
  return ctx.steps;
}

export function getExtractSteps(state) {
  const ctx = context(state);
  const { type, items, snap } = ctx;

  if (items.length === 0) return ctx.fail('The heap is empty, so there is nothing to remove.');

  const root = { ...items[0] };
  snap(`The root, ${show(root)}, is the ${type === 'min' ? 'smallest' : 'largest'} item, so it is the one that leaves.`, {
    focus: 0,
  });

  if (items.length === 1) {
    items.pop();
    snap(`${show(root)} was the only item. The heap is now empty.`, { removed: root });
    return ctx.steps;
  }

  const last = items.pop();
  items[0] = last;
  snap(
    `Remove ${show(root)}. To keep the tree complete, move the last item, ${show(last)}, into the root. It is probably out of place, so sift it down.`,
    { focus: 0, removed: root }
  );
  siftDown(ctx, 0, items.length);
  return ctx.steps;
}

export function getPeekSteps(state) {
  const ctx = context(state);
  if (ctx.items.length === 0) return ctx.fail('The heap is empty, so there is no root to look at.');
  ctx.snap(
    `The root, ${show(ctx.items[0])}, is the ${state.type === 'min' ? 'smallest' : 'largest'} item. Peek reads it without removing it, in O(1).`,
    { focus: 0 }
  );
  return ctx.steps;
}

/**
 * Bottom-up heapify (Floyd). Starts from an unordered array and sifts down every
 * non-leaf node, last one first. This is O(n), better than n separate inserts.
 */
export function getBuildSteps(type, values) {
  const ctx = context({ type, items: values.map((v) => ({ value: v, label: '' })) });
  const { items, snap } = ctx;
  const n = items.length;

  if (n > HEAP_CAPACITY) return ctx.fail(`Too many values. The heap holds up to ${HEAP_CAPACITY}.`);
  if (n === 0) return ctx.fail('Enter at least one value to build a heap.');

  snap(
    `The array drawn as a complete binary tree. It is ${isHeap({ type, items }) ? 'already' : 'not yet'} a ${type}-heap. Leaves are already one-item heaps, so start at the last item that has children and work back to the root.`
  );

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    snap(`Heapify index ${i}: sift ${show(items[i])} down until it is in a valid place.`, { focus: i });
    siftDown(ctx, i, n);
  }

  snap(`Heap built. Every parent is ${rule(type)} its children.`);
  return ctx.steps;
}

/** The heap held by the last step of an operation. */
export function stateFromStep(step) {
  return { type: step.type, items: step.items.map((it) => ({ ...it })) };
}

/** A step that just shows the heap as it is, for the first frame and after a reset. */
export function idleStep(state, message) {
  return {
    type: state.type,
    items: state.items.map((it) => ({ ...it })),
    focus: null,
    compare: [],
    swapped: [],
    removed: null,
    error: false,
    message,
  };
}
