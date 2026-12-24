import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import HashTableView from '../components/HashTableView';
import { complexity } from '../data/complexity';
import { complexityMeta } from '../utils/complexityMeta';
import {
  createHashTable,
  parseHashKey,
  getInsertSteps,
  getSearchSteps,
  getDeleteSteps,
  stateFromStep,
  idleStep,
  collisionExampleKeys,
  HASH_MIN_SIZE,
  HASH_MAX_SIZE,
  HASH_DEFAULT_SIZE,
} from '../dataStructures/hashTable';

const STRATEGY_LABEL = { chaining: 'Separate chaining', linear: 'Linear probing' };

function emptySession(strategy, size, message) {
  const table = createHashTable(strategy, size);
  return { runId: 0, table, steps: [idleStep(table, message)] };
}

export default function HashTablePage() {
  const [strategy, setStrategy] = useState('chaining');
  const [size, setSize] = useState(HASH_DEFAULT_SIZE);
  const [keyText, setKeyText] = useState('15');
  const [session, setSession] = useState(() =>
    emptySession('chaining', HASH_DEFAULT_SIZE, 'Empty table. Insert a key to see how it is hashed.')
  );

  const key = parseHashKey(keyText);

  const run = (steps) =>
    setSession((prev) => ({
      runId: prev.runId + 1,
      table: stateFromStep(steps[steps.length - 1]),
      steps,
    }));

  const replace = (table, message) =>
    setSession((prev) => ({ runId: prev.runId + 1, table, steps: [idleStep(table, message)] }));

  const newTable = (nextStrategy, nextSize, message) => {
    setStrategy(nextStrategy);
    setSize(nextSize);
    replace(createHashTable(nextStrategy, nextSize), message);
  };

  const handleOperation = (operation) => {
    if (!key.ok) return;
    const generate = { insert: getInsertSteps, search: getSearchSteps, delete: getDeleteSteps }[operation];
    run(generate(session.table, key.key));
  };

  const handleCollisionExample = () => {
    let table = createHashTable(strategy, size);
    const keys = collisionExampleKeys(size);
    for (const k of keys) table = stateFromStep(getInsertSteps(table, k).at(-1));
    replace(
      table,
      `Loaded ${keys.join(', ')}. All of them hash to index 1, so they collide. Insert ${1 + 4 * size} to add another collision, then search for it.`
    );
    setKeyText(String(1 + 4 * size));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hash table"
        meta={complexityMeta(complexity.hashTable)}
        subtitle="A hash function turns a key into an index, so a key can be found without searching. See what happens when two keys want the same place."
      >
        <select
          aria-label="Collision handling"
          value={strategy}
          onChange={(e) => newTable(e.target.value, size, `New empty table using ${STRATEGY_LABEL[e.target.value].toLowerCase()}.`)}
          className="field"
        >
          {Object.entries(STRATEGY_LABEL).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
        <select
          aria-label="Table size"
          value={size}
          onChange={(e) => newTable(strategy, Number(e.target.value), `New empty table with ${e.target.value} ${strategy === 'chaining' ? 'buckets' : 'slots'}.`)}
          className="field"
        >
          {Array.from({ length: HASH_MAX_SIZE - HASH_MIN_SIZE + 1 }, (_, i) => HASH_MIN_SIZE + i).map((n) => (
            <option key={n} value={n}>
              {n} {strategy === 'chaining' ? 'buckets' : 'slots'}
            </option>
          ))}
        </select>
      </PageHeader>

      <section className="panel flex flex-wrap items-center gap-3 p-4" aria-label="Hash table operations">
        <label className="flex items-center gap-2 text-sm text-muted">
          Key
          <input
            type="text"
            aria-label="Key"
            value={keyText}
            onChange={(e) => setKeyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleOperation('insert');
              }
            }}
            aria-invalid={!key.ok}
            className={`field w-32 font-mono ${key.ok ? '' : 'border-swap'}`}
          />
        </label>
        <Button variant="primary" onClick={() => handleOperation('insert')} disabled={!key.ok}>
          Insert
        </Button>
        <Button onClick={() => handleOperation('search')} disabled={!key.ok}>
          Search
        </Button>
        <Button onClick={() => handleOperation('delete')} disabled={!key.ok}>
          Delete
        </Button>
        <Button size="sm" className="ml-auto" onClick={handleCollisionExample}>
          Load collision example
        </Button>
        <Button size="sm" variant="danger" onClick={() => newTable(strategy, size, 'Table cleared.')}>
          Clear
        </Button>
        <p className={`w-full text-xs ${key.ok ? 'text-muted' : 'text-swap'}`} role={key.ok ? undefined : 'alert'}>
          {key.ok
            ? 'A key is a whole number (hashed with key mod size) or a short word of letters and digits (hashed by summing its character codes).'
            : key.error}
        </p>
      </section>

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        render={(step) => <HashTableView step={step} />}
        extra={(step) => (
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">
              Keys <strong className="font-mono text-ink">{step.count}</strong>
            </span>
            <span className="chip">
              Load factor <strong className="font-mono text-ink">{(step.count / step.size).toFixed(2)}</strong>
            </span>
            <span className={`chip ${step.collisions > 0 ? 'border-swap text-swap' : ''}`}>
              Collisions this operation <strong className="font-mono">{step.collisions}</strong>
            </span>
          </div>
        )}
      />

      <section className="panel space-y-2 p-4" aria-label="About collisions">
        <h2 className="text-base font-semibold text-ink">What is a collision?</h2>
        <p className="max-w-prose text-sm leading-relaxed text-muted">
          There are far more possible keys than table positions, so sooner or later two different keys hash to the same
          index. That is a collision, and every hash table needs a plan for it.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-muted">
          <strong className="text-ink">Separate chaining</strong> lets each bucket hold a list, so colliding keys share the
          bucket. The table never fills up, but long chains make searches slow.{' '}
          <strong className="text-ink">Linear probing</strong> stores everything in the array itself and moves a colliding
          key to the next free slot. It is compact, but keys cluster together, the table can fill up, and deleting needs
          tombstones so later searches do not stop at a gap.
        </p>
      </section>

      <ComplexityPanel info={complexity.hashTable} />
    </div>
  );
}
