/**
 * Circular queue (ring buffer) with step-by-step operations.
 *
 * state: { capacity, slots, front, rear, size, totalEnqueued }
 *   slots          array of length `capacity`; null means empty
 *   front          index of the next item to leave
 *   rear           index of the item that arrived most recently
 *   size           number of items stored
 *   totalEnqueued  how many items were ever enqueued (used to show when a
 *                  queue that never wraps around would already be "full")
 *
 * Conditions (using the size counter, so all slots are usable):
 *   empty: size === 0        full: size === capacity
 *
 * Every operation returns a list of snapshot steps; the last step holds the new state.
 */

export const CQ_MIN_CAPACITY = 3;
export const CQ_MAX_CAPACITY = 10;
export const CQ_DEFAULT_CAPACITY = 6;

export function createCircularQueue(capacity = CQ_DEFAULT_CAPACITY, values = []) {
  if (capacity < CQ_MIN_CAPACITY || capacity > CQ_MAX_CAPACITY) {
    throw new Error(`Capacity must be from ${CQ_MIN_CAPACITY} to ${CQ_MAX_CAPACITY}`);
  }
  if (values.length > capacity) throw new Error('More values than capacity');

  const slots = Array(capacity).fill(null);
  values.forEach((v, i) => {
    slots[i] = v;
  });
  return {
    capacity,
    slots,
    front: 0,
    rear: values.length === 0 ? capacity - 1 : values.length - 1,
    size: values.length,
    totalEnqueued: values.length,
  };
}

export const isEmpty = (q) => q.size === 0;
export const isFull = (q) => q.size === q.capacity;

/** Items from front to rear, in leaving order. */
export function toArray(q) {
  const out = [];
  for (let i = 0; i < q.size; i++) out.push(q.slots[(q.front + i) % q.capacity]);
  return out;
}

/** Throws if the ring is internally inconsistent. Used by tests. */
export function assertInvariants(q) {
  const filled = q.slots.filter((s) => s !== null).length;
  if (filled !== q.size) throw new Error(`size ${q.size} but ${filled} slots are filled`);
  if (q.size > 0 && q.rear !== (q.front + q.size - 1) % q.capacity) {
    throw new Error('rear does not match front + size - 1');
  }
  if (q.size === 0 && q.rear !== (q.front + q.capacity - 1) % q.capacity) {
    throw new Error('an empty queue must have rear just behind front');
  }
  for (let i = 0; i < q.capacity; i++) {
    const offset = (i - q.front + q.capacity) % q.capacity;
    const shouldHold = offset < q.size;
    if (shouldHold !== (q.slots[i] !== null)) throw new Error(`slot ${i} is in the wrong state`);
  }
}

export function snapshot(q, message, extra = {}) {
  return {
    capacity: q.capacity,
    slots: [...q.slots],
    front: q.front,
    rear: q.rear,
    size: q.size,
    totalEnqueued: q.totalEnqueued,
    active: null, // { index, kind: 'check' | 'write' | 'read' | 'error' }
    moving: null, // 'front' | 'rear' while that pointer is being moved
    removed: null,
    error: false,
    message,
    ...extra,
  };
}

export function getEnqueueSteps(queue, value) {
  const q = { ...queue, slots: [...queue.slots] };
  const steps = [];

  steps.push(
    snapshot(
      q,
      `Is the queue full? size is ${q.size} and capacity is ${q.capacity}, so the queue is ${
        isFull(q) ? 'full' : 'not full'
      }.`,
      { active: { index: q.rear, kind: 'check' } }
    )
  );

  if (isFull(q)) {
    steps.push(
      snapshot(q, `Queue is full (overflow). ${value} was not added. Dequeue an item first to free a slot.`, {
        error: true,
      })
    );
    return steps;
  }

  const newRear = (q.rear + 1) % q.capacity;
  steps.push(
    snapshot(
      q,
      `Move rear forward: (${q.rear} + 1) mod ${q.capacity} = ${newRear}.${
        newRear < q.rear && q.totalEnqueued > 0
          ? ' The pointer wrapped around to the start of the array.'
          : ''
      }`,
      { moving: 'rear', active: { index: newRear, kind: 'check' } }
    )
  );

  q.rear = newRear;
  q.slots[newRear] = value;
  q.size += 1;
  q.totalEnqueued += 1;

  steps.push(
    snapshot(q, `Stored ${value} in slot ${newRear}. The queue now holds ${q.size} of ${q.capacity} items.`, {
      active: { index: newRear, kind: 'write' },
    })
  );
  return steps;
}

export function getDequeueSteps(queue) {
  const q = { ...queue, slots: [...queue.slots] };
  const steps = [];

  steps.push(
    snapshot(q, `Is the queue empty? size is ${q.size}, so the queue is ${isEmpty(q) ? 'empty' : 'not empty'}.`, {
      active: { index: q.front, kind: 'check' },
    })
  );

  if (isEmpty(q)) {
    steps.push(snapshot(q, 'Queue is empty (underflow). There is nothing to dequeue.', { error: true }));
    return steps;
  }

  const value = q.slots[q.front];
  steps.push(
    snapshot(q, `The item at front (slot ${q.front}) is ${value}. It is the oldest item, so it leaves first.`, {
      active: { index: q.front, kind: 'read' },
    })
  );

  const oldFront = q.front;
  q.slots[oldFront] = null;
  q.front = (q.front + 1) % q.capacity;
  q.size -= 1;

  steps.push(
    snapshot(
      q,
      `Removed ${value} and moved front forward: (${oldFront} + 1) mod ${q.capacity} = ${q.front}.${
        q.front < oldFront ? ' The pointer wrapped around.' : ''
      } The freed slot ${oldFront} can be reused.`,
      { moving: 'front', active: { index: oldFront, kind: 'write' }, removed: value }
    )
  );
  return steps;
}

export function getPeekSteps(queue) {
  const q = { ...queue };
  if (isEmpty(q)) {
    return [snapshot(q, 'Queue is empty, so there is no front item to look at.', { error: true })];
  }
  return [
    snapshot(q, `Front item is ${q.slots[q.front]} (slot ${q.front}). Peek reads it without removing it.`, {
      active: { index: q.front, kind: 'read' },
    }),
  ];
}

/** The state held by the last step of an operation. */
export function stateFromStep(step) {
  return {
    capacity: step.capacity,
    slots: [...step.slots],
    front: step.front,
    rear: step.rear,
    size: step.size,
    totalEnqueued: step.totalEnqueued,
  };
}

/** A queue after a few operations, with front already past slot 0 so the next enqueues wrap around. */
export function createWrapAroundExample() {
  let q = createCircularQueue(5);
  const apply = (steps) => {
    const last = steps[steps.length - 1];
    q = stateFromStep(last);
  };
  for (const v of [11, 22, 33, 44]) apply(getEnqueueSteps(q, v));
  apply(getDequeueSteps(q));
  apply(getDequeueSteps(q));
  apply(getEnqueueSteps(q, 55));
  return q;
}
