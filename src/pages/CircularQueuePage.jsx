import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import CircularQueueView from '../components/CircularQueueView';
import { complexity } from '../data/complexity';
import { parseTargetInput } from '../engine/input/parseArrayInput';
import {
  createCircularQueue,
  createWrapAroundExample,
  getEnqueueSteps,
  getDequeueSteps,
  getPeekSteps,
  snapshot,
  stateFromStep,
  CQ_MIN_CAPACITY,
  CQ_MAX_CAPACITY,
  CQ_DEFAULT_CAPACITY,
} from '../dataStructures/circularQueue';

const initial = (queue, message) => ({ runId: 0, queue, steps: [snapshot(queue, message)] });

export default function CircularQueuePage() {
  const [capacity, setCapacity] = useState(CQ_DEFAULT_CAPACITY);
  const [valueText, setValueText] = useState('42');
  const [session, setSession] = useState(() =>
    initial(createCircularQueue(CQ_DEFAULT_CAPACITY), 'The queue is empty. Enqueue a value to place it at the rear.')
  );

  const value = parseTargetInput(valueText);

  const run = (steps) =>
    setSession((prev) => ({
      runId: prev.runId + 1,
      queue: stateFromStep(steps[steps.length - 1]),
      steps,
    }));

  const replace = (queue, message) =>
    setSession((prev) => ({ runId: prev.runId + 1, queue, steps: [snapshot(queue, message)] }));

  const handleEnqueue = () => {
    if (!value.ok) return;
    const steps = getEnqueueSteps(session.queue, value.value);
    run(steps);
    if (!steps[steps.length - 1].error) {
      setValueText(String(Math.floor(Math.random() * 90) + 10));
    }
  };

  const handleCapacity = (n) => {
    setCapacity(n);
    replace(createCircularQueue(n), `New empty queue with ${n} slots.`);
  };

  const handleReset = () => {
    replace(createCircularQueue(capacity), `Queue cleared. It has ${capacity} empty slots.`);
  };

  const handleExample = () => {
    setCapacity(5);
    replace(
      createWrapAroundExample(),
      'Example: front has moved to slot 2 and rear is at slot 4. Enqueue once more and rear will wrap around to slot 0.'
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Circular queue"
        subtitle="A queue in a fixed array whose front and rear pointers wrap around the end. Enqueue and dequeue, and watch the pointers move."
      >
        <Button size="sm" onClick={handleExample}>Load wrap-around example</Button>
      </PageHeader>

      <section className="panel flex flex-wrap items-center gap-3 p-4" aria-label="Queue operations">
        <label className="flex items-center gap-2 text-sm text-muted">
          Value
          <input
            type="text"
            inputMode="numeric"
            value={valueText}
            onChange={(e) => setValueText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleEnqueue();
              }
            }}
            aria-invalid={!value.ok}
            aria-label="Value to enqueue"
            className={`field w-24 font-mono ${value.ok ? '' : 'border-swap'}`}
          />
        </label>
        <Button variant="primary" onClick={handleEnqueue} disabled={!value.ok}>
          Enqueue
        </Button>
        <Button onClick={() => run(getDequeueSteps(session.queue))}>Dequeue</Button>
        <Button onClick={() => run(getPeekSteps(session.queue))}>Peek</Button>

        <label className="ml-auto flex items-center gap-2 text-sm text-muted">
          Capacity
          <select
            className="field"
            aria-label="Capacity"
            value={capacity}
            onChange={(e) => handleCapacity(Number(e.target.value))}
          >
            {Array.from({ length: CQ_MAX_CAPACITY - CQ_MIN_CAPACITY + 1 }, (_, i) => CQ_MIN_CAPACITY + i).map((n) => (
              <option key={n} value={n}>
                {n} slots
              </option>
            ))}
          </select>
        </label>
        <Button size="sm" variant="danger" onClick={handleReset}>
          Clear queue
        </Button>
        {!value.ok && (
          <p role="alert" className="w-full text-xs text-swap">
            {value.error}
          </p>
        )}
      </section>

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        render={(step) => <CircularQueueView step={step} />}
        extra={(step) => {
          const empty = step.size === 0;
          const full = step.size === step.capacity;
          const plainQueueFull = step.totalEnqueued >= step.capacity && !full;
          return (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2" aria-label="Queue conditions">
                <span className={`chip ${empty ? 'border-compare text-compare' : ''}`}>
                  Empty: size = 0 is {empty ? 'true' : 'false'}
                </span>
                <span className={`chip ${full ? 'border-swap text-swap' : ''}`}>
                  Full: size = capacity is {full ? 'true' : 'false'}
                </span>
                <span className="chip">
                  front = <strong className="font-mono text-brand">{step.front}</strong>
                </span>
                <span className="chip">
                  rear = <strong className="font-mono text-pivot">{step.rear}</strong>
                </span>
              </div>
              {plainQueueFull && (
                <p role="status" className="panel border-compare p-3 text-sm text-ink">
                  A queue that never wraps around would already report <strong>full</strong> here, because its
                  rear has used every slot once. This circular queue still has{' '}
                  <strong>{step.capacity - step.size}</strong> free slot{step.capacity - step.size === 1 ? '' : 's'}.
                </p>
              )}
            </div>
          );
        }}
      />

      <section className="panel space-y-2 p-4" aria-label="Why circular queues are useful">
        <h2 className="text-base font-semibold text-ink">Why use a circular queue?</h2>
        <p className="max-w-prose text-sm leading-relaxed text-muted">
          In a simple array queue, dequeuing moves the front forward but never gives that space back.
          After the rear reaches the last slot the queue reports "full" even though the slots behind the
          front are empty. The only fix is to shift every element left, which costs O(n).
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-muted">
          A circular queue treats the array as a ring. When a pointer passes the last slot,{' '}
          <span className="font-mono">(index + 1) mod capacity</span> sends it back to slot 0, so freed slots are reused
          and nothing ever shifts. It is used for fixed-size buffers such as keyboard input, audio and network
          packets, CPU scheduling rounds and streaming data.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-muted">
          Full and empty look the same when you only compare front and rear (they can be equal in both
          cases), so this version keeps a <span className="font-mono">size</span> counter: empty means size is 0 and full means
          size equals capacity.
        </p>
      </section>

      <ComplexityPanel info={complexity.circularQueue} />
    </div>
  );
}
