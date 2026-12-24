import { useState, useMemo } from 'react';
import PageHeader from '../components/PageHeader';
import Narration from '../components/Narration';
import ArrayInput from '../components/ArrayInput';
import { ALGORITHMS } from '../algorithms/sorting';
import { complexity } from '../data/complexity';
import { usePlayer } from '../hooks/usePlayer';
import Bars from '../components/Bars';
import CodePanel from '../components/CodePanel';
import AuxPanel from '../components/AuxPanel';
import StatusBar from '../components/StatusBar';
import Icon from '../components/icons';
import { complexityMeta, executionStatus } from '../utils/complexityMeta';
import Button from '../components/Button';
import PlayerControls from '../components/PlayerControls';
import ComplexityPanel from '../components/ComplexityPanel';
import { countsFromSteps } from '../engine/benchmarking/stepCounts';
import { DEFAULT_ARRAY, PRESETS, generatePreset } from '../engine/input/presets';
import { SORTING_MAX_LENGTH } from '../engine/input/parseArrayInput';

const MIN_SIZE = 5;
const clampSize = (n) => Math.min(SORTING_MAX_LENGTH, Math.max(MIN_SIZE, n));

function getStepLabel(step) {
  if (!step) return '';
  if (step.note) return step.note;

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

export default function SortingPage() {
  const [algo, setAlgo] = useState('bubble');
  const [arr, setArr] = useState([...DEFAULT_ARRAY]);
  const [source, setSource] = useState('default'); // 'default' | 'custom' | preset key
  const [inputText, setInputText] = useState(DEFAULT_ARRAY.join(', '));
  const [generation, setGeneration] = useState(0); // bumped whenever the array changes, to replay the rise-in

  const info = complexity[algo];

  const steps = useMemo(() => ALGORITHMS[algo](arr), [algo, arr]);
  const stats = useMemo(() => ({ total: steps.length, ...countsFromSteps(steps) }), [steps]);

  const { index, isPlaying, delay, next, prev, reset, togglePlay, seek, loop, setLoop, setDelay } = usePlayer(
    steps.length
  );
  const step = steps[Math.min(index, steps.length - 1)];

  // Every change of input goes through here, so playback always restarts from step 0.
  const commit = (values, nextSource) => {
    setArr(values);
    setSource(nextSource);
    setInputText(values.join(', '));
    setGeneration((g) => g + 1);
    reset();
  };

  const regenerationPattern = source in PRESETS ? source : 'random';

  const handleAlgoChange = (key) => {
    setAlgo(key);
    reset();
  };
  const handleApply = (values) => commit(values, 'custom');
  const handlePreset = (pattern) => commit(generatePreset(pattern, clampSize(arr.length)), pattern);
  const handleReset = () => commit([...DEFAULT_ARRAY], 'default');
  const handleNewArray = () =>
    commit(generatePreset(regenerationPattern, clampSize(arr.length)), regenerationPattern);
  const handleSizeChange = (n) => commit(generatePreset(regenerationPattern, n), regenerationPattern);

  return (
    <div className="space-y-5">
      <PageHeader
        title={info.name}
        meta={complexityMeta(info)}
        subtitle="Same array, different strategy. Type your own numbers or pick a preset, then watch every comparison and swap."
      >
        <select
          aria-label="Algorithm"
          value={algo}
          disabled={isPlaying}
          onChange={(e) => handleAlgoChange(e.target.value)}
          className="field"
        >
          {Object.keys(ALGORITHMS).map((key) => (
            <option key={key} value={key}>
              {complexity[key].name}
            </option>
          ))}
        </select>
      </PageHeader>

      <ArrayInput
        text={inputText}
        onTextChange={setInputText}
        onApply={handleApply}
        onPreset={handlePreset}
        onReset={handleReset}
        activeSource={source}
        maxLength={SORTING_MAX_LENGTH}
        disabled={isPlaying}
      />

      <Narration message={getStepLabel(step)} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-4">
          <Bars step={step} algo={algo} generation={generation} />
          <AuxPanel aux={step.aux} />
        </div>
        <CodePanel algo={algo} line={step.line} />
      </div>

      <StatusBar
        status={executionStatus({ isPlaying, index, total: steps.length })}
        step={index + 1}
        total={stats.total}
        stats={[
          { label: 'Comparisons', value: stats.comparisons, tone: 'text-compare' },
          { label: 'Swaps', value: stats.swaps, tone: 'text-swap' },
          { label: 'Writes', value: stats.writes, tone: 'text-swap' },
        ]}
      />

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
      >
        <Button onClick={handleNewArray} disabled={isPlaying}>
          <Icon name="shuffle" size={14} />
          New array
        </Button>

        <label className="flex items-center gap-2 text-xs text-muted">
          <span className="font-mono tabular-nums">Size: {arr.length}</span>
          <input
            type="range"
            min={MIN_SIZE}
            max={SORTING_MAX_LENGTH}
            value={clampSize(arr.length)}
            disabled={isPlaying}
            onChange={(e) => handleSizeChange(Number(e.target.value))}
            aria-label="Array size"
            style={{ '--pct': `${((clampSize(arr.length) - MIN_SIZE) / (SORTING_MAX_LENGTH - MIN_SIZE)) * 100}%` }}
            className="w-32"
          />
        </label>
      </PlayerControls>

      <ComplexityPanel info={info} />
    </div>
  );
}
