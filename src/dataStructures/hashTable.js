/**
 * Hash table with two collision strategies, built from step-by-step operations.
 *
 *   chaining  each bucket holds a list of keys, so keys that hash to the same
 *             bucket simply share it.
 *   linear    open addressing: a key whose slot is taken moves to the next slot
 *             (index + 1) mod size until a free one turns up. Deleting leaves a
 *             "tombstone" so later searches do not stop too early.
 *
 * state: { strategy, size, buckets, slots, count }
 *   buckets  (chaining) array of arrays of keys
 *   slots    (linear)   array of null | { key } | { tombstone: true }
 *
 * Keys are small whole numbers or short words. The teaching hash functions are:
 *   number  key mod size
 *   word    (sum of the character codes) mod size
 */

export const HASH_MIN_SIZE = 3;
export const HASH_MAX_SIZE = 11;
export const HASH_DEFAULT_SIZE = 7;
export const HASH_MAX_KEY_LENGTH = 8;

export function createHashTable(strategy = 'chaining', size = HASH_DEFAULT_SIZE) {
  if (!['chaining', 'linear'].includes(strategy)) throw new Error(`Unknown strategy: ${strategy}`);
  if (size < HASH_MIN_SIZE || size > HASH_MAX_SIZE) {
    throw new Error(`Table size must be from ${HASH_MIN_SIZE} to ${HASH_MAX_SIZE}`);
  }
  return {
    strategy,
    size,
    buckets: strategy === 'chaining' ? Array.from({ length: size }, () => []) : [],
    slots: strategy === 'linear' ? Array(size).fill(null) : [],
    count: 0,
  };
}

/** Turns typed text into a key. Whole numbers are normalised, so "007" and "7" are the same key. */
export function parseHashKey(text) {
  const raw = String(text ?? '').trim();
  if (raw === '') return { ok: false, error: 'Enter a key: a whole number or a short word.' };

  if (/^[+-]?\d+$/.test(raw)) {
    const n = Number(raw);
    if (Math.abs(n) > 9999) return { ok: false, error: 'Use a number from -9999 to 9999.' };
    return { ok: true, key: String(n), kind: 'number' };
  }
  if (!/^[A-Za-z0-9]+$/.test(raw)) {
    return { ok: false, error: 'Words may only contain letters and digits.' };
  }
  if (raw.length > HASH_MAX_KEY_LENGTH) {
    return { ok: false, error: `Words can be at most ${HASH_MAX_KEY_LENGTH} characters.` };
  }
  return { ok: true, key: raw, kind: 'text' };
}

/** The hash of a key with the working shown. */
export function hashKey(key, size) {
  if (/^-?\d+$/.test(key)) {
    const n = Number(key);
    const index = ((n % size) + size) % size;
    return {
      key,
      kind: 'number',
      index,
      formula: `${key} mod ${size} = ${index}`,
      parts: [],
      sum: n,
    };
  }
  const parts = [...key].map((ch) => ({ ch, code: ch.charCodeAt(0) }));
  const sum = parts.reduce((s, p) => s + p.code, 0);
  const index = sum % size;
  return {
    key,
    kind: 'text',
    index,
    formula: `${parts.map((p) => p.code).join(' + ')} = ${sum};  ${sum} mod ${size} = ${index}`,
    parts,
    sum,
  };
}

const isKeySlot = (slot) => slot !== null && !slot.tombstone;

export const loadFactor = (state) => state.count / state.size;

/** Throws if the table is inconsistent. Used by tests. */
export function assertInvariants(state) {
  const { strategy, size } = state;
  if (strategy === 'chaining') {
    let total = 0;
    const seen = new Set();
    state.buckets.forEach((chain, i) => {
      chain.forEach((key) => {
        if (hashKey(key, size).index !== i) throw new Error(`${key} is in bucket ${i} but hashes elsewhere`);
        if (seen.has(key)) throw new Error(`${key} appears twice`);
        seen.add(key);
        total += 1;
      });
    });
    if (total !== state.count) throw new Error('count does not match the number of keys');
    return;
  }

  let total = 0;
  const seen = new Set();
  state.slots.forEach((slot, i) => {
    if (!isKeySlot(slot)) return;
    total += 1;
    if (seen.has(slot.key)) throw new Error(`${slot.key} appears twice`);
    seen.add(slot.key);
    // every key must be reachable: no empty slot between its hash and where it sits
    let j = hashKey(slot.key, size).index;
    while (j !== i) {
      if (state.slots[j] === null) throw new Error(`${slot.key} cannot be reached from its hash`);
      j = (j + 1) % size;
    }
  });
  if (total !== state.count) throw new Error('count does not match the number of keys');
}

export function keysOf(state) {
  if (state.strategy === 'chaining') return state.buckets.flat();
  return state.slots.filter(isKeySlot).map((s) => s.key);
}

function context(state) {
  const w = {
    strategy: state.strategy,
    size: state.size,
    buckets: state.buckets.map((b) => [...b]),
    slots: state.slots.map((s) => (s ? { ...s } : null)),
    count: state.count,
  };
  const steps = [];
  const ctx = { w, steps, hash: null, collisions: 0 };
  ctx.snap = (message, extra = {}) =>
    steps.push({
      strategy: w.strategy,
      size: w.size,
      buckets: w.buckets.map((b) => [...b]),
      slots: w.slots.map((s) => (s ? { ...s } : null)),
      count: w.count,
      hash: ctx.hash,
      bucket: null, // chaining: bucket being looked at
      position: null, // chaining: index within the chain
      probe: null, // linear: slot being looked at
      mark: null, // 'collision' | 'found' | 'placed' | 'removed' | 'tombstone'
      collisions: ctx.collisions,
      error: false,
      result: null, // 'found' | 'missing' | 'inserted' | 'deleted' | 'duplicate'
      message,
      ...extra,
    });
  ctx.fail = (message, extra = {}) => {
    ctx.snap(message, { error: true, ...extra });
    return steps;
  };
  return ctx;
}

function startWithHash(ctx, key, verb) {
  ctx.hash = hashKey(key, ctx.w.size);
  const h = ctx.hash;
  const how =
    h.kind === 'number'
      ? `${h.formula}`
      : `add the character codes (${h.parts.map((p) => `${p.ch}=${p.code}`).join(', ')}), then take the remainder: ${h.formula}`;
  ctx.snap(`${verb} "${key}". Hash function: ${how}. So "${key}" belongs at ${ctx.w.strategy === 'chaining' ? 'bucket' : 'slot'} ${h.index}.`, {
    bucket: ctx.w.strategy === 'chaining' ? h.index : null,
    probe: ctx.w.strategy === 'linear' ? h.index : null,
  });
  return h.index;
}

export function getInsertSteps(state, key) {
  const ctx = context(state);
  return state.strategy === 'chaining' ? insertChaining(ctx, key) : insertLinear(ctx, key);
}

function insertChaining(ctx, key) {
  const { w, snap } = ctx;
  const h = startWithHash(ctx, key, 'Insert');
  const chain = w.buckets[h];

  if (chain.length > 0) {
    ctx.collisions += 1;
    snap(
      `Collision! Bucket ${h} already holds ${chain.map((k) => `"${k}"`).join(', ')}. Chaining keeps every key that hashes here in a list.`,
      { bucket: h, mark: 'collision' }
    );
  } else {
    snap(`Bucket ${h} is empty, so there is no collision.`, { bucket: h });
  }

  for (let i = 0; i < chain.length; i++) {
    const same = chain[i] === key;
    snap(`Check the chain for a duplicate: is "${chain[i]}" equal to "${key}"? ${same ? 'Yes.' : 'No.'}`, {
      bucket: h,
      position: i,
      mark: same ? 'found' : null,
    });
    if (same) {
      snap(`"${key}" is already in the table, so it is not added again.`, {
        bucket: h,
        position: i,
        error: true,
        result: 'duplicate',
      });
      return ctx.steps;
    }
  }

  chain.push(key);
  w.count += 1;
  snap(`Add "${key}" to the end of the chain in bucket ${h}.`, {
    bucket: h,
    position: chain.length - 1,
    mark: 'placed',
    result: 'inserted',
  });
  return ctx.steps;
}

function insertLinear(ctx, key) {
  const { w, snap } = ctx;
  const h = startWithHash(ctx, key, 'Insert');
  let firstTombstone = null;

  for (let j = 0; j < w.size; j++) {
    const i = (h + j) % w.size;
    const slot = w.slots[i];

    if (slot === null) {
      const target = firstTombstone ?? i;
      w.slots[target] = { key };
      w.count += 1;
      snap(
        firstTombstone === null
          ? `Slot ${i} is empty, so "${key}" is stored here.`
          : `Slot ${i} is empty, which proves "${key}" is not further along. Reuse the tombstone at slot ${target} and store it there.`,
        { probe: target, mark: 'placed', result: 'inserted' }
      );
      return ctx.steps;
    }

    if (slot.tombstone) {
      if (firstTombstone === null) firstTombstone = i;
      snap(`Slot ${i} is a tombstone (a deleted key). Remember it, but keep probing in case "${key}" is already stored further along.`, {
        probe: i,
        mark: 'tombstone',
      });
    } else if (slot.key === key) {
      snap(`Slot ${i} already holds "${key}", so it is not added again.`, {
        probe: i,
        mark: 'found',
        error: true,
        result: 'duplicate',
      });
      return ctx.steps;
    } else {
      ctx.collisions += 1;
      const nextIndex = (i + 1) % w.size;
      snap(
        `Collision! Slot ${i} holds "${slot.key}". Linear probing tries the next slot: (${i} + 1) mod ${w.size} = ${nextIndex}.`,
        { probe: i, mark: 'collision' }
      );
    }
  }

  if (firstTombstone !== null) {
    w.slots[firstTombstone] = { key };
    w.count += 1;
    snap(`Every slot was visited. Store "${key}" in the tombstone at slot ${firstTombstone}.`, {
      probe: firstTombstone,
      mark: 'placed',
      result: 'inserted',
    });
    return ctx.steps;
  }

  return ctx.fail(`The table is full: all ${w.size} slots hold keys, so "${key}" cannot be stored.`, {
    result: 'full',
  });
}

/** Locates a key. Returns { steps context, found position } via the context steps. */
function lookup(ctx, key, verb) {
  const { w, snap } = ctx;
  const h = startWithHash(ctx, key, verb);

  if (w.strategy === 'chaining') {
    const chain = w.buckets[h];
    if (chain.length === 0) {
      snap(`Bucket ${h} is empty, so "${key}" is not in the table.`, { bucket: h });
      return { found: false };
    }
    for (let i = 0; i < chain.length; i++) {
      const same = chain[i] === key;
      snap(`Is "${chain[i]}" equal to "${key}"? ${same ? 'Yes, found it.' : 'No, try the next one in the chain.'}`, {
        bucket: h,
        position: i,
        mark: same ? 'found' : null,
      });
      if (same) return { found: true, bucket: h, position: i };
    }
    snap(`The end of the chain was reached without finding "${key}".`, { bucket: h });
    return { found: false };
  }

  for (let j = 0; j < w.size; j++) {
    const i = (h + j) % w.size;
    const slot = w.slots[i];

    if (slot === null) {
      snap(`Slot ${i} is empty. Had "${key}" been inserted, probing would have stopped here, so it is not in the table.`, {
        probe: i,
      });
      return { found: false };
    }
    if (slot.tombstone) {
      snap(`Slot ${i} is a tombstone. A key was deleted here, so keep probing.`, { probe: i, mark: 'tombstone' });
    } else if (slot.key === key) {
      snap(`Slot ${i} holds "${key}". Found it.`, { probe: i, mark: 'found' });
      return { found: true, slot: i };
    } else {
      snap(`Slot ${i} holds "${slot.key}", not "${key}". Probe the next slot: (${i} + 1) mod ${w.size} = ${(i + 1) % w.size}.`, {
        probe: i,
        mark: 'collision',
      });
    }
  }
  snap(`Every slot was checked and "${key}" was not found.`, { probe: null });
  return { found: false };
}

export function getSearchSteps(state, key) {
  const ctx = context(state);
  const result = lookup(ctx, key, 'Search for');
  const last = ctx.steps[ctx.steps.length - 1];
  last.result = result.found ? 'found' : 'missing';
  last.error = false;
  return ctx.steps;
}

export function getDeleteSteps(state, key) {
  const ctx = context(state);
  const { w, snap } = ctx;
  const result = lookup(ctx, key, 'Delete');

  if (!result.found) {
    const last = ctx.steps[ctx.steps.length - 1];
    last.result = 'missing';
    last.error = true;
    last.message = `${last.message} Nothing was deleted.`;
    return ctx.steps;
  }

  if (w.strategy === 'chaining') {
    w.buckets[result.bucket].splice(result.position, 1);
    w.count -= 1;
    snap(`Remove "${key}" from the chain in bucket ${result.bucket}. The other keys in the chain are unaffected.`, {
      bucket: result.bucket,
      mark: 'removed',
      result: 'deleted',
    });
  } else {
    w.slots[result.slot] = { tombstone: true };
    w.count -= 1;
    snap(
      `Remove "${key}" and mark slot ${result.slot} as a tombstone, not as empty. An empty slot would make a later search stop here and miss keys that were pushed further along by collisions.`,
      { probe: result.slot, mark: 'removed', result: 'deleted' }
    );
  }
  return ctx.steps;
}

/** The table held by the last step of an operation. */
export function stateFromStep(step) {
  return {
    strategy: step.strategy,
    size: step.size,
    buckets: step.buckets.map((b) => [...b]),
    slots: step.slots.map((s) => (s ? { ...s } : null)),
    count: step.count,
  };
}

/** Keys that all hash to the same place, used by the "collision example" button. */
export function collisionExampleKeys(size) {
  return [1, 1 + size, 1 + 2 * size, 1 + 3 * size].map(String);
}

/** A step that just shows the table as it is, for the first frame and after a reset. */
export function idleStep(state, message) {
  return {
    ...stateFromStep({ ...state }),
    hash: null,
    bucket: null,
    position: null,
    probe: null,
    mark: null,
    collisions: 0,
    error: false,
    result: null,
    message,
  };
}
