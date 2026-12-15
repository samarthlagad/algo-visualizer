import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import Narration from '../components/Narration';
import {
  fromArray,
  toArray,
  getInsertHeadSteps,
  getInsertTailSteps,
  getInsertAtSteps,
  getDeleteValueSteps,
  getDeleteAtSteps,
  getSearchSteps,
  getTraverseSteps,
} from '../dataStructures/linkedList';
import { complexity } from '../data/complexity';
import { usePlayer } from '../hooks/usePlayer';
import LinkedListView from '../components/LinkedListView';
import PlayerControls from '../components/PlayerControls';
import ComplexityPanel from '../components/ComplexityPanel';
import Button from '../components/Button';

function LinkedListVisualizer({ steps }) {
  const {
    index,
    isPlaying,
    delay,
    setDelay,
    togglePlay,
    seek,
    loop,
    setLoop,
    next,
    prev,
    reset,
  } = usePlayer(steps.length);

  const currentStep = steps[index] ?? steps[0];

  return (
    <div className="space-y-4">
      <Narration message={currentStep.message} tone={currentStep.error ? 'error' : 'info'} />

      <LinkedListView step={currentStep} />

      <PlayerControls
        isPlaying={isPlaying}
        index={index}
        total={steps.length}
        delay={delay}
        onToggle={togglePlay}
        onPrev={prev}
        onNext={next}
        onReset={reset}
        onSeek={seek}
        loop={loop}
        onLoopChange={setLoop}
        onDelayChange={setDelay}
      />
    </div>
  );
}

export default function LinkedListPage() {
  const [operation, setOperation] = useState('insertTail');
  const [valueInput, setValueInput] = useState('42');
  const [indexInput, setIndexInput] = useState('1');

  const [session, setSession] = useState(() => {
    const initialHead = fromArray([10, 25, 37]);
    return {
      runId: 0,
      head: initialHead,
      steps: [
        {
          head: initialHead,
          items: toArray(initialHead),
          current: null,
          target: null,
          message: 'Linked list ready. Choose an operation and click Run.',
          error: false,
          done: true,
        },
      ],
    };
  });

  const needsValue = ['insertHead', 'insertTail', 'insertAt', 'deleteValue', 'search'].includes(operation);
  const needsIndex = ['insertAt', 'deleteAt'].includes(operation);

  const handleRun = (e) => {
    e.preventDefault();
    const val = Number(valueInput);
    const idx = Number(indexInput);

    if (needsValue && (valueInput.trim() === '' || Number.isNaN(val))) return;
    if (needsIndex && (indexInput.trim() === '' || Number.isNaN(idx))) return;

    let generatedSteps;
    switch (operation) {
      case 'insertHead':
        generatedSteps = getInsertHeadSteps(session.head, val);
        break;
      case 'insertTail':
        generatedSteps = getInsertTailSteps(session.head, val);
        break;
      case 'insertAt':
        generatedSteps = getInsertAtSteps(session.head, idx, val);
        break;
      case 'deleteValue':
        generatedSteps = getDeleteValueSteps(session.head, val);
        break;
      case 'deleteAt':
        generatedSteps = getDeleteAtSteps(session.head, idx);
        break;
      case 'search':
        generatedSteps = getSearchSteps(session.head, val);
        break;
      case 'traverse':
        generatedSteps = getTraverseSteps(session.head);
        break;
      default:
        return;
    }

    const finalStep = generatedSteps[generatedSteps.length - 1];
    setSession((prev) => ({
      runId: prev.runId + 1,
      head: finalStep.head,
      steps: generatedSteps,
    }));

    if (needsValue && !finalStep.error && operation.startsWith('insert')) {
      setValueInput(String(Math.floor(Math.random() * 90) + 10));
    }
  };

  const handleReset = () => {
    const freshHead = fromArray([10, 25, 37]);
    setSession((prev) => ({
      runId: prev.runId + 1,
      head: freshHead,
      steps: [
        {
          head: freshHead,
          items: toArray(freshHead),
          current: null,
          target: null,
          message: 'Reset list to [10 → 25 → 37].',
          error: false,
          done: true,
        },
      ],
    }));
  };

  const handleClear = () => {
    setSession((prev) => ({
      runId: prev.runId + 1,
      head: null,
      steps: [
        {
          head: null,
          items: [],
          current: null,
          target: null,
          message: 'Cleared list (HEAD → NULL).',
          error: false,
          done: true,
        },
      ],
    }));
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={complexity.linkedList.name}
        subtitle="Each node holds a value and a pointer to the next node. Run an operation and follow the pointer."
      >
        <Button size="sm" onClick={handleReset}>Reset sample</Button>
        <Button size="sm" variant="danger" onClick={handleClear}>Empty list</Button>
      </PageHeader>

      {/* Operation Controls */}
      <form
        onSubmit={handleRun}
        className="panel flex flex-wrap items-center gap-3 p-4"
      >
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
          className="field"
        >
          <option value="insertHead">Insert at Head — O(1)</option>
          <option value="insertTail">Insert at Tail — O(n)</option>
          <option value="insertAt">Insert at Index — O(n)</option>
          <option value="deleteValue">Delete by Value — O(n)</option>
          <option value="deleteAt">Delete at Index — O(n)</option>
          <option value="search">Search Value — O(n)</option>
          <option value="traverse">Traverse List — O(n)</option>
        </select>

        {needsIndex && (
          <label className="flex items-center gap-1.5 text-xs text-muted">
            Index
            <input
              type="number"
              value={indexInput}
              onChange={(e) => setIndexInput(e.target.value)}
              className="field font-mono w-16"
            />
          </label>
        )}

        {needsValue && (
          <label className="flex items-center gap-1.5 text-xs text-muted">
            Value
            <input
              type="number"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              className="field font-mono w-20"
            />
          </label>
        )}

        <Button type="submit" variant="primary">
          Run Operation
        </Button>
      </form>

      {/* Step-by-step Traversal Player */}
      <LinkedListVisualizer
        key={session.runId}
        steps={session.steps}
      />

      <ComplexityPanel info={complexity.linkedList} />
    </div>
  );
}