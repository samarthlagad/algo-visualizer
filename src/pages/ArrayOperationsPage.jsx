import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Button from '../components/Button';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import ArrayCellsView from '../components/ArrayCellsView';
import CodePanel from '../components/CodePanel';
import { complexity } from '../data/complexity';
import { LINES } from '../data/pseudocode';
import { parseTargetInput, isSortedAscending, sortedCopy } from '../engine/input/parseArrayInput';
import { getLinearSearchSteps } from '../algorithms/searching/linearSearch';
import { getBinarySearchSteps } from '../algorithms/searching/binarySearch';
import {
  createArrayState,
  getInsertSteps,
  getDeleteSteps,
  getUpdateSteps,
  getTraverseSteps,
  stateFromStep,
  ARRAY_CAPACITY,
} from '../dataStructures/arrayOps';

const OPERATIONS = {
  insert: { label: 'Insert at index', value: true, index: true },
  delete: { label: 'Delete at index', value: false, index: true },
  update: { label: 'Update at index', value: true, index: true },
  traverse: { label: 'Traverse', value: false, index: false },
  linear: { label: 'Linear search', value: true, index: false, search: true },
  binary: { label: 'Binary search', value: true, index: false, search: true },
};

const pad = (values) => Array.from({ length: ARRAY_CAPACITY }, (_, i) => (i < values.length ? values[i] : null));

/** Highlights for insert, delete, update and traverse steps. */
function opHighlights(step) {
  const h = {};
  if (step.from !== null) {
    h[step.from] = 'from';
    h[step.to] = 'to';
  } else if (step.active) {
    h[step.active.index] = step.active.kind;
  }
  return h;
}

/** Turns a search step into the same shape the array view uses, with a plain-language message. */
function searchToCellStep(step, previous, algo, target) {
  const highlights = {};
  step.eliminated.forEach((i) => {
    highlights[i] = 'dim';
  });
  if (step.low !== null && step.high !== null) {
    for (let i = step.low; i <= step.high; i++) highlights[i] = 'range';
  }
  if (step.current !== null) highlights[step.current] = 'compare';
  if (step.found !== null) highlights[step.found] = 'good';

  const L = LINES[algo];
  let message;
  if (step.found !== null) {
    message = `Found ${target} at index ${step.found}.`;
  } else if (step.line === L.start) {
    message = `Search for ${target} using ${algo === 'binary' ? 'binary' : 'linear'} search.`;
  } else if (step.line === L.notFound) {
    message = `${target} is not in the array.`;
  } else if (algo === 'linear' && step.current !== null) {
    message = `Check index ${step.current}: is ${step.array[step.current]} equal to ${target}?`;
  } else if (algo === 'binary' && step.line === L.mid) {
    message = `Range is index ${step.low} to ${step.high}. The middle is index ${step.mid}: is ${step.array[step.mid]} equal to ${target}?`;
  } else if (algo === 'binary' && (step.line === L.goRight || step.line === L.goLeft)) {
    const mid = previous?.mid;
    message =
      step.line === L.goRight
        ? `${step.array[mid]} is smaller than ${target}, so ${target} can only be to the right. Discard the left half.`
        : `${step.array[mid]} is larger than ${target}, so ${target} can only be to the left. Discard the right half.`;
  } else {
    message = '';
  }

  return {
    cells: pad(step.array),
    length: step.array.length,
    highlights,
    message,
    error: false,
    line: step.line,
    algo,
  };
}

function idleStep(state, message) {
  return {
    cells: pad(state.values),
    length: state.values.length,
    highlights: {},
    message,
    error: false,
  };
}

export default function ArrayOperationsPage() {
  const [operation, setOperation] = useState('insert');
  const [valueText, setValueText] = useState('99');
  const [indexText, setIndexText] = useState('2');
  const [session, setSession] = useState(() => {
    const state = createArrayState();
    return {
      runId: 0,
      state,
      steps: [idleStep(state, 'Array ready. Pick an operation. Insert and delete show every element that has to shift.')],
    };
  });

  const spec = OPERATIONS[operation];
  const value = parseTargetInput(valueText);
  const index = parseTargetInput(indexText);
  const inputsOk = (!spec.value || value.ok) && (!spec.index || index.ok);

  const { state } = session;
  const needsSorted = operation === 'binary' && !isSortedAscending(state.values);

  const replace = (nextState, message) =>
    setSession((prev) => ({ runId: prev.runId + 1, state: nextState, steps: [idleStep(nextState, message)] }));

  const handleRun = (e) => {
    e.preventDefault();
    if (!inputsOk || needsSorted) return;

    let steps;
    let nextState = state;

    if (spec.search) {
      const generator = operation === 'binary' ? getBinarySearchSteps : getLinearSearchSteps;
      const raw = generator(state.values, value.value);
      steps = raw.map((s, i) => searchToCellStep(s, raw[i - 1], operation, value.value));
    } else {
      const generated =
        operation === 'insert'
          ? getInsertSteps(state, index.value, value.value)
          : operation === 'delete'
            ? getDeleteSteps(state, index.value)
            : operation === 'update'
              ? getUpdateSteps(state, index.value, value.value)
              : getTraverseSteps(state);
      nextState = stateFromStep(generated[generated.length - 1]);
      steps = generated.map((s) => ({
        cells: s.cells,
        length: s.length,
        highlights: opHighlights(s),
        message: s.message,
        error: s.error,
        shifts: s.shifts,
      }));
    }

    setSession((prev) => ({ runId: prev.runId + 1, state: nextState, steps }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Array operations"
        subtitle="An array keeps its elements side by side, so inserting or deleting in the middle means shifting everything after it. Run an operation and watch the shifts."
      >
        <Button size="sm" onClick={() => replace(createArrayState(), 'Reset to the sample array.')}>
          Reset sample
        </Button>
        <Button size="sm" variant="danger" onClick={() => replace(createArrayState([]), 'Array emptied.')}>
          Empty array
        </Button>
      </PageHeader>

      <form onSubmit={handleRun} className="panel flex flex-wrap items-center gap-3 p-4" aria-label="Array operations">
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

        {spec.index && (
          <label className="flex items-center gap-2 text-sm text-muted">
            Index
            <input
              type="text"
              inputMode="numeric"
              aria-label="Index"
              value={indexText}
              onChange={(e) => setIndexText(e.target.value)}
              aria-invalid={!index.ok}
              className={`field w-20 font-mono ${index.ok ? '' : 'border-swap'}`}
            />
          </label>
        )}
        {spec.value && (
          <label className="flex items-center gap-2 text-sm text-muted">
            {spec.search ? 'Target' : 'Value'}
            <input
              type="text"
              inputMode="numeric"
              aria-label={spec.search ? 'Target' : 'Value'}
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              aria-invalid={!value.ok}
              className={`field w-24 font-mono ${value.ok ? '' : 'border-swap'}`}
            />
          </label>
        )}

        <Button type="submit" variant="primary" disabled={!inputsOk || needsSorted}>
          Run
        </Button>
        {!inputsOk && (
          <p role="alert" className="w-full text-xs text-swap">
            {spec.index && !index.ok ? `Index: ${index.error}` : `${spec.search ? 'Target' : 'Value'}: ${value.error}`}
          </p>
        )}
      </form>

      {needsSorted && (
        <section role="alert" className="panel space-y-3 border-compare p-4">
          <h2 className="text-sm font-semibold text-ink">Binary search needs a sorted array</h2>
          <p className="text-sm text-muted">
            The array is <span className="font-mono">[{state.values.join(', ')}]</span>, which is not in ascending order.
            Nothing has been changed. You can sort the array yourself, or use linear search, which works on any order.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              onClick={() =>
                replace(
                  { ...state, values: sortedCopy(state.values) },
                  'You sorted the array. It is now in ascending order, so binary search can run.'
                )
              }
            >
              Sort the array
            </Button>
            <Button onClick={() => setOperation('linear')}>Use linear search instead</Button>
          </div>
        </section>
      )}

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        render={(step) => <ArrayCellsView cells={step.cells} length={step.length} highlights={step.highlights} />}
        extra={(step) => (
          <div className="space-y-3">
            {typeof step.shifts === 'number' && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">
                  Elements shifted so far <strong className="font-mono text-ink">{step.shifts}</strong>
                </span>
              </div>
            )}
            {step.algo && <CodePanel algo={step.algo} line={step.line} />}
          </div>
        )}
      />

      <ComplexityPanel info={complexity.array} />
    </div>
  );
}
