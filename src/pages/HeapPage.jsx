import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import HeapView from '../components/HeapView';
import { complexity } from '../data/complexity';
import { parseTargetInput, parseArrayInput } from '../engine/input/parseArrayInput';
import {
  createHeap,
  getInsertSteps,
  getExtractSteps,
  getPeekSteps,
  getBuildSteps,
  stateFromStep,
  idleStep,
  HEAP_CAPACITY,
} from '../dataStructures/heap';

const DEFAULT_BUILD_TEXT = '9, 4, 7, 1, 8, 2, 6, 3, 5';
const MAX_LABEL = 12;

const TASKS = [
  [3, 'Email'],
  [1, 'Server down'],
  [4, 'Report'],
  [2, 'Standup'],
  [5, 'Lunch'],
];

function buildTaskExample() {
  let heap = createHeap('min');
  for (const [value, label] of TASKS) {
    const steps = getInsertSteps(heap, value, label);
    heap = stateFromStep(steps[steps.length - 1]);
  }
  return heap;
}

export default function HeapPage() {
  const [mode, setMode] = useState('heap'); // 'heap' | 'pq'
  const [type, setType] = useState('min');
  const [valueText, setValueText] = useState('15');
  const [labelText, setLabelText] = useState('Task');
  const [buildText, setBuildText] = useState(DEFAULT_BUILD_TEXT);
  const [session, setSession] = useState(() => {
    const heap = createHeap('min');
    return {
      runId: 0,
      heap,
      steps: [idleStep(heap, 'Empty min-heap. Insert a value, or type an array and press Heapify.')],
    };
  });

  const isPq = mode === 'pq';
  const heap = session.heap;
  const value = parseTargetInput(valueText);
  const build = parseArrayInput(buildText, { maxLength: HEAP_CAPACITY });
  const label = isPq ? labelText.trim().slice(0, MAX_LABEL) : '';

  const run = (steps) =>
    setSession((prev) => ({
      runId: prev.runId + 1,
      heap: stateFromStep(steps[steps.length - 1]),
      steps,
    }));

  const replace = (nextHeap, message) =>
    setSession((prev) => ({ runId: prev.runId + 1, heap: nextHeap, steps: [idleStep(nextHeap, message)] }));

  const handleInsert = () => {
    if (!value.ok) return;
    const steps = getInsertSteps(heap, value.value, label);
    run(steps);
    if (!steps[steps.length - 1].error) setValueText(String(Math.floor(Math.random() * 90) + 10));
  };

  const handleTypeChange = (nextType) => {
    setType(nextType);
    if (heap.items.length === 0) {
      replace(createHeap(nextType), `Empty ${nextType}-heap.`);
      return;
    }
    // Same items, new rule: rebuild with heapify so the change is visible.
    const steps = getBuildSteps(nextType, heap.items.map((it) => it.value));
    run(steps.map((s) => ({ ...s, items: s.items.map((it, i) => ({ ...it, label: heap.items[i]?.label ?? '' })) })));
  };

  const handleHeapify = () => {
    if (!build.ok) return;
    run(getBuildSteps(type, build.values));
  };

  const handleTaskExample = () => {
    setType('min');
    replace(
      buildTaskExample(),
      'Example: five tasks, where a smaller number means more urgent. Dequeue to see them leave in priority order.'
    );
  };

  const verbs = isPq
    ? { insert: 'Enqueue', extract: 'Dequeue', peek: 'Peek' }
    : { insert: 'Insert', extract: 'Remove root', peek: 'Peek' };

  const bestWord = type === 'min' ? 'smallest' : 'largest';

  return (
    <div className="space-y-5">
      <PageHeader
        title={isPq ? 'Priority queue' : 'Heap'}
        subtitle={
          isPq
            ? `A queue where the ${bestWord} number leaves first, not the oldest item. A heap makes both enqueue and dequeue O(log n).`
            : 'A complete binary tree stored in an array. Insert, remove the root, or heapify an array, and watch items sift up and down.'
        }
      >
        <div role="group" aria-label="View" className="flex rounded-lg bg-sunken p-1">
          {[['heap', 'Heap'], ['pq', 'Priority queue']].map(([key, text]) => (
            <button
              key={key}
              type="button"
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === key ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {text}
            </button>
          ))}
        </div>
        <select
          aria-label="Heap type"
          value={type}
          onChange={(e) => handleTypeChange(e.target.value)}
          className="field"
        >
          <option value="min">Min-heap</option>
          <option value="max">Max-heap</option>
        </select>
      </PageHeader>

      <section className="panel space-y-3 p-4" aria-label="Heap operations">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-muted">
            {isPq ? 'Priority' : 'Value'}
            <input
              type="text"
              inputMode="numeric"
              aria-label={isPq ? 'Priority' : 'Value'}
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleInsert();
                }
              }}
              aria-invalid={!value.ok}
              className={`field w-24 font-mono ${value.ok ? '' : 'border-swap'}`}
            />
          </label>
          {isPq && (
            <label className="flex items-center gap-2 text-sm text-muted">
              Task name
              <input
                type="text"
                aria-label="Task name"
                maxLength={MAX_LABEL}
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                className="field w-36"
              />
            </label>
          )}
          <Button variant="primary" onClick={handleInsert} disabled={!value.ok}>
            {verbs.insert}
          </Button>
          <Button onClick={() => run(getExtractSteps(heap))}>{verbs.extract}</Button>
          <Button onClick={() => run(getPeekSteps(heap))}>{verbs.peek}</Button>
          <Button size="sm" variant="danger" className="ml-auto" onClick={() => replace(createHeap(type), `Empty ${type}-heap.`)}>
            Clear
          </Button>
          {isPq && (
            <Button size="sm" onClick={handleTaskExample}>
              Load task example
            </Button>
          )}
        </div>
        {!value.ok && (
          <p role="alert" className="text-xs text-swap">
            {isPq ? 'Priority' : 'Value'}: {value.error}
          </p>
        )}

        <div className="flex flex-wrap items-start gap-2 border-t border-line pt-3">
          <label className="flex min-w-[16rem] flex-1 flex-col gap-1 text-sm text-muted">
            Heapify an array (any order)
            <input
              type="text"
              aria-label="Array to heapify"
              value={buildText}
              onChange={(e) => setBuildText(e.target.value)}
              aria-invalid={!build.ok}
              className={`field font-mono ${build.ok ? '' : 'border-swap'}`}
            />
          </label>
          <Button className="mt-6" onClick={handleHeapify} disabled={!build.ok}>
            Heapify
          </Button>
        </div>
        {!build.ok && (
          <p role="alert" className="text-xs text-swap">
            {build.error}
          </p>
        )}
      </section>

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        render={(step) => <HeapView step={step} />}
        extra={(step) => (
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">
              Items <strong className="font-mono text-ink">{step.items.length}</strong>
            </span>
            <span className="chip">
              Root ({bestWord}){' '}
              <strong className="font-mono text-brand">{step.items[0] ? step.items[0].value : 'none'}</strong>
            </span>
          </div>
        )}
      />

      {isPq && (
        <section className="panel space-y-2 p-4" aria-label="About priority queues">
          <h2 className="text-base font-semibold text-ink">Priority queue, not first-in first-out</h2>
          <p className="max-w-prose text-sm leading-relaxed text-muted">
            An ordinary queue serves whoever arrived first. A priority queue serves whoever matters most:{' '}
            {type === 'min' ? 'here the smallest number is the most urgent' : 'here the largest number is the most urgent'}.
            Items with equal priority may leave in any order. Operating systems pick the next process this way, and
            Dijkstra's and Prim's algorithms use one to pick the next closest vertex.
          </p>
          <p className="max-w-prose text-sm leading-relaxed text-muted">
            With a heap, enqueue and dequeue both cost O(log n). A sorted array would make dequeue O(1) but enqueue O(n),
            because every insert would have to shift items.
          </p>
        </section>
      )}

      <ComplexityPanel info={isPq ? complexity.priorityQueue : complexity.heap} />
    </div>
  );
}
