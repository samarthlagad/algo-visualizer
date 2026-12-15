/**
 * Fixed-capacity array operations with visible index shifting.
 *
 * state: { capacity, values }  (values holds only the used part, length <= capacity)
 *
 * A step shows the whole memory block:
 *   cells   length `capacity`, null for an unused slot
 *   length  how many cells are in use
 *   from/to the cells an element is being copied between (a shift)
 *   active  { index, kind } where kind is 'write' | 'remove' | 'visit' | 'check'
 *   shifts  how many elements have been moved so far in this operation
 */

export const ARRAY_CAPACITY = 12;

export const DEFAULT_ARRAY_VALUES = Object.freeze([12, 7, 25, 3, 18]);

export function createArrayState(values = DEFAULT_ARRAY_VALUES, capacity = ARRAY_CAPACITY) {
  if (values.length > capacity) throw new Error('More values than capacity');
  return { capacity, values: [...values] };
}

function context(state) {
  const cells = Array(state.capacity).fill(null);
  state.values.forEach((v, i) => {
    cells[i] = v;
  });
  const w = { cells, length: state.values.length, capacity: state.capacity, shifts: 0 };
  const steps = [];
  const snap = (message, extra = {}) =>
    steps.push({
      capacity: w.capacity,
      cells: [...w.cells],
      length: w.length,
      from: null,
      to: null,
      active: null,
      shifts: w.shifts,
      error: false,
      message,
      ...extra,
    });
  const fail = (message) => {
    snap(message, { error: true });
    return steps;
  };
  return { w, steps, snap, fail };
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function getInsertSteps(state, index, value) {
  const ctx = context(state);
  const { w, snap } = ctx;

  if (w.length >= w.capacity) {
    return ctx.fail(`The array is full (capacity ${w.capacity}). A fixed-size array cannot grow, so ${value} was not inserted.`);
  }
  if (!Number.isInteger(index) || index < 0 || index > w.length) {
    return ctx.fail(`Index ${index} is out of range. You can insert at 0 to ${w.length}.`);
  }

  const toShift = w.length - index;
  snap(
    toShift === 0
      ? `Insert ${value} at index ${index}, the end of the array. Nothing needs to move.`
      : `Insert ${value} at index ${index}. The ${plural(toShift, 'element')} from index ${index} onward must each move one place right, starting from the last one so nothing is overwritten.`,
    { active: { index, kind: 'check' } }
  );

  for (let j = w.length - 1; j >= index; j--) {
    w.cells[j + 1] = w.cells[j];
    w.shifts += 1;
    snap(`Copy ${w.cells[j]} from index ${j} to index ${j + 1}.`, {
      from: j,
      to: j + 1,
      active: { index: j + 1, kind: 'write' },
    });
  }

  w.cells[index] = value;
  w.length += 1;
  snap(
    `Write ${value} into index ${index}. Done after ${plural(w.shifts, 'shift')}${
      w.shifts === 0 ? '' : '. Inserting near the front moves the most elements'
    }.`,
    { active: { index, kind: 'write' } }
  );
  return ctx.steps;
}

export function getDeleteSteps(state, index) {
  const ctx = context(state);
  const { w, snap } = ctx;

  if (w.length === 0) return ctx.fail('The array is empty, so there is nothing to delete.');
  if (!Number.isInteger(index) || index < 0 || index >= w.length) {
    return ctx.fail(`Index ${index} is out of range. You can delete at 0 to ${w.length - 1}.`);
  }

  const removed = w.cells[index];
  const toShift = w.length - 1 - index;
  snap(
    toShift === 0
      ? `Delete ${removed} at index ${index}, the last element. Nothing needs to move.`
      : `Delete ${removed} at index ${index}. The ${plural(toShift, 'element')} after it must each move one place left to close the gap.`,
    { active: { index, kind: 'remove' } }
  );

  for (let j = index + 1; j < w.length; j++) {
    w.cells[j - 1] = w.cells[j];
    w.shifts += 1;
    snap(`Copy ${w.cells[j]} from index ${j} to index ${j - 1}.`, {
      from: j,
      to: j - 1,
      active: { index: j - 1, kind: 'write' },
    });
  }

  w.cells[w.length - 1] = null;
  w.length -= 1;
  snap(`Clear the last slot (index ${w.length}) and reduce the length to ${w.length}. Done after ${plural(w.shifts, 'shift')}.`, {
    active: { index: w.length, kind: 'remove' },
  });
  return ctx.steps;
}

export function getUpdateSteps(state, index, value) {
  const ctx = context(state);
  const { w, snap } = ctx;
  if (!Number.isInteger(index) || index < 0 || index >= w.length) {
    return ctx.fail(
      w.length === 0
        ? 'The array is empty, so there is nothing to update.'
        : `Index ${index} is out of range. You can update 0 to ${w.length - 1}.`
    );
  }
  const old = w.cells[index];
  snap(`Go straight to index ${index}. An array can reach any index in O(1) because the address is start + index × size.`, {
    active: { index, kind: 'check' },
  });
  w.cells[index] = value;
  snap(`Replace ${old} with ${value}. No other element moved.`, { active: { index, kind: 'write' } });
  return ctx.steps;
}

export function getTraverseSteps(state) {
  const ctx = context(state);
  const { w, snap } = ctx;
  if (w.length === 0) return ctx.fail('The array is empty, so there is nothing to traverse.');

  const seen = [];
  snap('Visit every element once, from index 0 to the last index.', { active: { index: 0, kind: 'check' } });
  for (let i = 0; i < w.length; i++) {
    seen.push(w.cells[i]);
    snap(`Visit index ${i}: ${w.cells[i]}.`, { active: { index: i, kind: 'visit' } });
  }
  snap(`Traversal finished after visiting ${plural(w.length, 'element')}: ${seen.join(', ')}.`);
  return ctx.steps;
}

/** The array held by the last step of an operation. */
export function stateFromStep(step) {
  return { capacity: step.capacity, values: step.cells.slice(0, step.length) };
}
