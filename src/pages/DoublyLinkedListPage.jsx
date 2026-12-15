import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import DoublyLinkedListView from '../components/DoublyLinkedListView';
import { complexity } from '../data/complexity';
import { parseTargetInput } from '../engine/input/parseArrayInput';
import {
  fromArray,
  toArray,
  toArrayBackward,
  countNodes,
  orderOf,
  getInsertHeadSteps,
  getInsertTailSteps,
  getInsertAtSteps,
  getDeleteValueSteps,
  getDeleteAtSteps,
  getTraverseSteps,
  stateFromStep,
} from '../dataStructures/doublyLinkedList';

const SAMPLE = [10, 20, 30];

const OPERATIONS = {
  insertHead: { label: 'Insert at head', value: true, index: false },
  insertTail: { label: 'Insert at tail', value: true, index: false },
  insertAt: { label: 'Insert at position', value: true, index: true },
  deleteValue: { label: 'Delete by value', value: true, index: false },
  deleteAt: { label: 'Delete at position', value: false, index: true },
  forward: { label: 'Traverse forward', value: false, index: false },
  backward: { label: 'Traverse backward', value: false, index: false },
};

function idleStep(list, message) {
  return {
    nodes: list.nodes,
    head: list.head,
    tail: list.tail,
    nextId: list.nextId,
    order: orderOf(list),
    current: null,
    visited: [],
    hot: [],
    created: null,
    unlinked: [],
    removing: null,
    error: false,
    message,
  };
}

export default function DoublyLinkedListPage() {
  const [operation, setOperation] = useState('insertAt');
  const [valueText, setValueText] = useState('25');
  const [indexText, setIndexText] = useState('1');
  const [session, setSession] = useState(() => {
    const list = fromArray(SAMPLE);
    return { runId: 0, list, steps: [idleStep(list, 'List ready: 10 ⇄ 20 ⇄ 30. Choose an operation and press Run.')] };
  });

  const spec = OPERATIONS[operation];
  const value = parseTargetInput(valueText);
  const index = parseTargetInput(indexText);
  const inputsOk = (!spec.value || value.ok) && (!spec.index || index.ok);

  const replace = (list, message) =>
    setSession((prev) => ({ runId: prev.runId + 1, list, steps: [idleStep(list, message)] }));

  const handleRun = (e) => {
    e.preventDefault();
    if (!inputsOk) return;
    const { list } = session;

    let steps;
    switch (operation) {
      case 'insertHead':
        steps = getInsertHeadSteps(list, value.value);
        break;
      case 'insertTail':
        steps = getInsertTailSteps(list, value.value);
        break;
      case 'insertAt':
        steps = getInsertAtSteps(list, index.value, value.value);
        break;
      case 'deleteValue':
        steps = getDeleteValueSteps(list, value.value);
        break;
      case 'deleteAt':
        steps = getDeleteAtSteps(list, index.value);
        break;
      case 'forward':
        steps = getTraverseSteps(list, 'forward');
        break;
      default:
        steps = getTraverseSteps(list, 'backward');
    }

    setSession((prev) => ({
      runId: prev.runId + 1,
      list: stateFromStep(steps[steps.length - 1]),
      steps,
    }));
  };

  const finalList = session.list;
  const forward = toArray(finalList);
  const backward = toArrayBackward(finalList);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Doubly linked list"
        subtitle="Every node points both forward and backward. Run an operation and watch each prev and next pointer being rewired, one at a time."
      >
        <Button size="sm" onClick={() => replace(fromArray(SAMPLE), 'Reset to 10 ⇄ 20 ⇄ 30.')}>
          Reset sample
        </Button>
        <Button size="sm" variant="danger" onClick={() => replace(fromArray([]), 'List emptied. Head and tail are null.')}>
          Empty list
        </Button>
      </PageHeader>

      <form onSubmit={handleRun} className="panel flex flex-wrap items-center gap-3 p-4" aria-label="List operations">
        <select
          aria-label="Operation"
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="field"
        >
          {Object.entries(OPERATIONS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        {spec.value && (
          <label className="flex items-center gap-2 text-sm text-muted">
            Value
            <input
              type="text"
              inputMode="numeric"
              aria-label="Value"
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              aria-invalid={!value.ok}
              className={`field w-24 font-mono ${value.ok ? '' : 'border-swap'}`}
            />
          </label>
        )}
        {spec.index && (
          <label className="flex items-center gap-2 text-sm text-muted">
            Position
            <input
              type="text"
              inputMode="numeric"
              aria-label="Position"
              value={indexText}
              onChange={(e) => setIndexText(e.target.value)}
              aria-invalid={!index.ok}
              className={`field w-20 font-mono ${index.ok ? '' : 'border-swap'}`}
            />
          </label>
        )}

        <Button type="submit" variant="primary" disabled={!inputsOk}>
          Run
        </Button>
        {!inputsOk && (
          <p role="alert" className="w-full text-xs text-swap">
            {spec.value && !value.ok ? `Value: ${value.error}` : `Position: ${index.error}`}
          </p>
        )}
      </form>

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        render={(step) => <DoublyLinkedListView step={step} />}
      />

      <section className="panel space-y-2 p-4" aria-label="List contents">
        <h2 className="text-sm font-semibold text-ink">List after the last operation</h2>
        <p className="font-mono text-sm text-ink">
          <span className="text-muted">Forward (follow next): </span>
          {forward.length ? forward.join(' → ') : 'empty'}
        </p>
        <p className="font-mono text-sm text-ink">
          <span className="text-muted">Backward (follow prev): </span>
          {backward.length ? backward.join(' → ') : 'empty'}
        </p>
        <p className="text-xs text-muted">
          {countNodes(finalList)} node{countNodes(finalList) === 1 ? '' : 's'}. The two lines always show the same
          values in opposite order, which is what makes the prev pointers useful.
        </p>
      </section>

      <ComplexityPanel info={complexity.doublyLinkedList} />
    </div>
  );
}
