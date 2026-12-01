import { useState, useMemo } from 'react';
import PageHeader from '../components/PageHeader';
import Narration from '../components/Narration';
import { ALGORITHMS } from "../algorithms/sorting";
import { complexity } from '../data/complexity';
import { generateArray } from '../utils/array';
import { usePlayer } from '../hooks/usePlayer';
import Bars from '../components/Bars';
import Button from '../components/Button';
import PlayerControls from '../components/PlayerControls';
import ComplexityPanel from '../components/ComplexityPanel';

function getStepLabel(step) {
  if (!step) return '';

  const isAllSorted =
    step.array.length > 0 &&
    step.sorted?.length === step.array.length &&
    step.comparing?.length === 0 &&
    step.swapped?.length === 0;

  if (isAllSorted) return 'Array sorted.';

  if (step.swapped?.length === 2) {
    const [a, b] = step.swapped;
    return `Swapped ${step.array[a]} and ${step.array[b]}`;
  }

  if (step.swapped?.length === 1) {
    const [k] = step.swapped;
    return `Wrote ${step.array[k]} at index ${k}`;
  }

  if (step.comparing?.length === 2) {
    const [a, b] = step.comparing;
    return `Comparing ${step.array[a]} and ${step.array[b]}`;
  }

  if (step.pivot !== null && step.pivot !== undefined) {
    return `Pivot: ${step.array[step.pivot]} (index ${step.pivot})`;
  }

  return 'Ready';
}

function SortingVisualizer({
  algo,
  arr,
  size,
  onAlgoChange,
  onGenerate,
  onSizeChange,
}) {
  const info = complexity[algo];

  const steps = useMemo(() => {
    const sortFn = ALGORITHMS[algo] || ALGORITHMS.bubble;
    return sortFn(arr);
  }, [algo, arr]);

  const stats = useMemo(
    () => ({
      total: steps.length,
      comparisons: steps.filter((s) => s.comparing.length > 0).length,
      swaps: steps.filter((s) => s.swapped.length > 0).length,
    }),
    [steps]
  );

  const { index, isPlaying, delay, next, prev, reset, togglePlay, setDelay } =
    usePlayer(steps.length);

  const step = steps[index];

  return (
    <div className="space-y-5">
      <PageHeader
        title={info.name}
        subtitle="Same array, different strategy. Pick an algorithm, then watch every comparison and swap."
      >
        <select
          aria-label="Algorithm"
          value={algo}
          disabled={isPlaying}
          onChange={(e) => onAlgoChange(e.target.value)}
          className="field"
        >
          {Object.keys(ALGORITHMS).map((key) => (
            <option key={key} value={key}>
              {complexity[key].name}
            </option>
          ))}
        </select>
      </PageHeader>

      <Narration message={getStepLabel(step)} />

      {/* Bars */}
      <Bars step={step} algo={algo} />

      {/* Live stats */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Steps <strong className="font-mono text-ink">{stats.total}</strong></span>
        <span className="chip">Comparisons <strong className="font-mono text-compare">{stats.comparisons}</strong></span>
        <span className="chip">Swaps or writes <strong className="font-mono text-swap">{stats.swaps}</strong></span>
      </div>

      {/* Shared Player Controls + Array Controls */}
      <PlayerControls
        isPlaying={isPlaying}
        index={index}
        total={steps.length}
        delay={delay}
        onToggle={togglePlay}
        onPrev={prev}
        onNext={next}
        onReset={reset}
        onDelayChange={setDelay}
      >
        <Button onClick={onGenerate} disabled={isPlaying}>
          New array
        </Button>

        <label className="ml-2 flex items-center gap-2 text-sm text-muted">
          <span>Size: {size}</span>
          <input
            type="range"
            min="5"
            max="50"
            value={size}
            disabled={isPlaying}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            className="accent-brand disabled:cursor-not-allowed disabled:opacity-50"
          />
        </label>
      </PlayerControls>

      {/* Complexity Panel */}
      <ComplexityPanel info={info} />
    </div>
  );
}

export default function SortingPage() {
  const [algo, setAlgo] = useState('bubble');
  const [size, setSize] = useState(10);
  const [arr, setArr] = useState(() => generateArray(10));
  const [arrayId, setArrayId] = useState(0);

  const handleGenerate = () => {
    setArr(generateArray(size));
    setArrayId((id) => id + 1);
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    setArr(generateArray(newSize));
    setArrayId((id) => id + 1);
  };

  return (
    <SortingVisualizer
      key={`${algo}-${arrayId}`}
      algo={algo}
      arr={arr}
      size={size}
      onAlgoChange={setAlgo}
      onGenerate={handleGenerate}
      onSizeChange={handleSizeChange}
    />
  );
}