import { describe, it, expect } from 'vitest';
import {
  createHashTable,
  parseHashKey,
  hashKey,
  getInsertSteps,
  getSearchSteps,
  getDeleteSteps,
  stateFromStep,
  assertInvariants,
  keysOf,
  loadFactor,
  collisionExampleKeys,
  HASH_MIN_SIZE,
  HASH_MAX_SIZE,
} from './hashTable.js';

const apply = (steps) => stateFromStep(steps.at(-1));
const insert = (t, key) => apply(getInsertSteps(t, key));
const STRATEGIES = ['chaining', 'linear'];

describe('parseHashKey', () => {
  it('accepts whole numbers and short words, normalising numbers', () => {
    expect(parseHashKey('15')).toEqual({ ok: true, key: '15', kind: 'number' });
    expect(parseHashKey(' 007 ')).toEqual({ ok: true, key: '7', kind: 'number' });
    expect(parseHashKey('-4')).toEqual({ ok: true, key: '-4', kind: 'number' });
    expect(parseHashKey('cat')).toEqual({ ok: true, key: 'cat', kind: 'text' });
    expect(parseHashKey('a1b2')).toEqual({ ok: true, key: 'a1b2', kind: 'text' });
  });

  it.each(['', '  ', 'a b', 'ca-t', '3.5', 'abcdefghi', '10000', 'é'])('rejects %j', (bad) => {
    expect(parseHashKey(bad).ok).toBe(false);
  });
});

describe('hash function', () => {
  it('numbers use key mod size, including negatives', () => {
    expect(hashKey('15', 7).index).toBe(1);
    expect(hashKey('-1', 7).index).toBe(6);
    expect(hashKey('15', 7).formula).toBe('15 mod 7 = 1');
  });

  it('words sum their character codes and show the working', () => {
    const h = hashKey('cat', 7);
    expect(h.sum).toBe(99 + 97 + 116);
    expect(h.index).toBe((99 + 97 + 116) % 7);
    expect(h.parts.map((p) => p.ch).join('')).toBe('cat');
    expect(h.formula).toContain('99 + 97 + 116 = 312');
  });

  it('always lands inside the table', () => {
    for (let size = HASH_MIN_SIZE; size <= HASH_MAX_SIZE; size++) {
      for (const key of ['0', '-999', '9999', 'z', 'hello', 'ABC123']) {
        const { index } = hashKey(key, size);
        expect(index).toBeGreaterThanOrEqual(0);
        expect(index).toBeLessThan(size);
      }
    }
  });
});

describe('chaining', () => {
  it('stores colliding keys in the same bucket', () => {
    let t = createHashTable('chaining', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k);
    expect(t.buckets[1]).toEqual(['1', '8', '15']);
    assertInvariants(t);
  });

  it('announces a collision only when the bucket is not empty', () => {
    let t = createHashTable('chaining', 7);
    const first = getInsertSteps(t, '1');
    expect(first.map((s) => s.message).join(' ')).not.toMatch(/Collision/);
    t = apply(first);
    const second = getInsertSteps(t, '8');
    expect(second.some((s) => s.mark === 'collision')).toBe(true);
    expect(second.at(-1).collisions).toBe(1);
  });

  it('rejects a duplicate key', () => {
    let t = insert(createHashTable('chaining', 7), '5');
    const steps = getInsertSteps(t, '5');
    expect(steps.at(-1).error).toBe(true);
    expect(steps.at(-1).result).toBe('duplicate');
    expect(apply(steps).count).toBe(1);
  });

  it('searches along the chain', () => {
    let t = createHashTable('chaining', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k);
    const hit = getSearchSteps(t, '15');
    expect(hit.at(-1).result).toBe('found');
    expect(hit.filter((s) => s.position !== null)).toHaveLength(3);
    const miss = getSearchSteps(t, '22');
    expect(miss.at(-1).result).toBe('missing');
    expect(miss.at(-1).error).toBe(false);
  });

  it('deletes from the middle of a chain without disturbing the others', () => {
    let t = createHashTable('chaining', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k);
    t = apply(getDeleteSteps(t, '8'));
    expect(t.buckets[1]).toEqual(['1', '15']);
    assertInvariants(t);
  });

  it('reports a missing key on delete', () => {
    const t = createHashTable('chaining', 7);
    const steps = getDeleteSteps(t, '3');
    expect(steps.at(-1).error).toBe(true);
    expect(steps.at(-1).message).toMatch(/Nothing was deleted/);
  });
});

describe('linear probing', () => {
  it('moves a colliding key to the next free slot, wrapping around', () => {
    let t = createHashTable('linear', 5);
    for (const k of ['4', '9', '14']) t = insert(t, k); // all hash to 4
    expect(t.slots.map((s) => s?.key ?? null)).toEqual(['9', '14', null, null, '4']);
    assertInvariants(t);
  });

  it('explains each probe with the modulo step', () => {
    let t = insert(createHashTable('linear', 5), '4');
    const steps = getInsertSteps(t, '9');
    expect(steps.map((s) => s.message).join(' ')).toMatch(/\(4 \+ 1\) mod 5 = 0/);
  });

  it('leaves a tombstone on delete so later keys can still be found', () => {
    let t = createHashTable('linear', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k); // slots 1, 2, 3
    t = apply(getDeleteSteps(t, '8'));
    expect(t.slots[2]).toEqual({ tombstone: true });
    expect(getSearchSteps(t, '15').at(-1).result).toBe('found'); // probes past the tombstone
    assertInvariants(t);
  });

  it('stops a search at an empty slot', () => {
    let t = insert(createHashTable('linear', 7), '1');
    const steps = getSearchSteps(t, '8');
    expect(steps.at(-1).result).toBe('missing');
    expect(steps.at(-1).message).toMatch(/empty/);
  });

  it('reuses a tombstone for a new key', () => {
    let t = createHashTable('linear', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k);
    t = apply(getDeleteSteps(t, '8'));
    const steps = getInsertSteps(t, '22'); // also hashes to 1
    t = apply(steps);
    expect(t.slots[2]).toEqual({ key: '22' });
    expect(steps.at(-1).message).toMatch(/tombstone/);
    assertInvariants(t);
  });

  it('does not insert a duplicate that sits after a tombstone', () => {
    let t = createHashTable('linear', 7);
    for (const k of ['1', '8', '15']) t = insert(t, k);
    t = apply(getDeleteSteps(t, '8'));
    const steps = getInsertSteps(t, '15');
    expect(steps.at(-1).result).toBe('duplicate');
    expect(apply(steps).count).toBe(2);
  });

  it('reports a full table', () => {
    let t = createHashTable('linear', 3);
    for (const k of ['1', '2', '3']) t = insert(t, k);
    const steps = getInsertSteps(t, '4');
    expect(steps.at(-1).error).toBe(true);
    expect(steps.at(-1).message).toMatch(/table is full/);
    expect(loadFactor(apply(steps))).toBe(1);
  });
});

describe('both strategies', () => {
  it.each(STRATEGIES)('%s: example keys really collide', (strategy) => {
    let t = createHashTable(strategy, 7);
    const keys = collisionExampleKeys(7);
    expect(new Set(keys.map((k) => hashKey(k, 7).index)).size).toBe(1);
    for (const k of keys) t = insert(t, k);
    expect(keysOf(t).sort()).toEqual([...keys].sort());
  });

  it.each(STRATEGIES)('%s: does not mutate the table it was given', (strategy) => {
    const t = insert(createHashTable(strategy, 7), '3');
    const before = JSON.stringify(t);
    getInsertSteps(t, '10');
    getSearchSteps(t, '3');
    getDeleteSteps(t, '3');
    expect(JSON.stringify(t)).toBe(before);
  });

  it.each(STRATEGIES)('%s: the hash working is shown on every step after the first', (strategy) => {
    const steps = getInsertSteps(createHashTable(strategy, 7), 'cat');
    expect(steps[0].message).toMatch(/c=99, a=97, t=116/);
    for (const s of steps) expect(s.hash.index).toBe(hashKey('cat', 7).index);
  });

  it('rejects invalid configuration', () => {
    expect(() => createHashTable('cuckoo')).toThrow();
    expect(() => createHashTable('chaining', 2)).toThrow();
    expect(() => createHashTable('chaining', 12)).toThrow();
  });

  it('matches a Set over 300 random operation sequences, for both strategies', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const strategy = STRATEGIES[seed % 2];
      const size = 3 + (seed % 9);
      let t = createHashTable(strategy, size);
      const model = new Set();
      let x = seed;
      const rand = () => (x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const pool = ['3', '10', '17', '24', '5', '12', '-2', 'cat', 'dog', 'bird', '31', '8'];

      for (let i = 0; i < 40; i++) {
        const key = pool[Math.floor(rand() * pool.length)];
        const r = rand();
        if (r < 0.5) {
          const steps = getInsertSteps(t, key);
          const full = strategy === 'linear' && t.count === size && !model.has(key);
          if (!model.has(key) && !full) model.add(key);
          t = apply(steps);
        } else if (r < 0.75) {
          const steps = getSearchSteps(t, key);
          expect(steps.at(-1).result).toBe(model.has(key) ? 'found' : 'missing');
          t = apply(steps);
        } else {
          t = apply(getDeleteSteps(t, key));
          model.delete(key);
        }
        assertInvariants(t);
        expect(new Set(keysOf(t))).toEqual(model);
        expect(t.count).toBe(model.size);
      }
    }
  });
});
