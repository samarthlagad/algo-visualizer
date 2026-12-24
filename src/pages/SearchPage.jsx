import { useState, useMemo, useId } from 'react';
import PageHeader from '../components/PageHeader';
import Narration from '../components/Narration';
import ArrayInput from '../components/ArrayInput';
import { SEARCH_ALGORITHMS, REQUIRES_SORTED } from '../algorithms/searching';
import AuxPanel from '../components/AuxPanel';
import StatusBar from '../components/StatusBar';
import Icon from '../components/icons';
import { complexityMeta, executionStatus } from '../utils/complexityMeta';
import { complexity } from '../data/complexity';
import { usePlayer } from '../hooks/usePlayer';
import SearchBars from '../components/SearchBars';
import CodePanel from '../components/CodePanel';
import Button from '../components/Button';
import PlayerControls from '../components/PlayerControls';
import ComplexityPanel from '../components/ComplexityPanel';
import {
  DEFAULT_ARRAY,
  DEFAULT_TARGET,
  PRESETS,
  generatePreset,
  pickMissingValue,
} from '../engine/input/presets';
import {
  SEARCH_MAX_LENGTH,
  INPUT_LIMITS,
  parseTargetInput,
  isSortedAscending,
  sortedCopy,
} from '../engine/input/parseArrayInput';
import { explainSearchResult } from '../engine/input/explainSearch';

const MIN_SIZE = 5;
const clampSize = (n) => Math.min(SEARCH_MAX_LENGTH, Math.max(MIN_SIZE, n));

function idleStep(array) {
  return { array: [...array], current: null, found: null, low: null, high: null, mid: null, eliminated: [], line: null };
}

function getSearchStatusLabel(step, target, algo) {
  if (step.note) return step.note;
  const rangeText =
    algo === 'binary' && step.low !== null && step.high !== null
      ? `, range [${step.low}, ${step.high}]`
      : '';

  if (step.found !== null) return `Found ${target} at index ${step.found}.`;
  if (step.mid !== null) {
    return `Checking middle index ${step.mid} (value ${step.array[step.mid]}) against ${target}${rangeText}`;
  }
  if (step.current !== null) {
    return `Checking index ${step.current} (value ${step.array[step.current]}) against ${target}`;
  }
  if (step.eliminated.length === step.array.length && step.array.length > 0) {
    return `${target} is not in the array.`;
  }
  if (rangeText) return `Searching for ${target}${rangeText}`;
  return `Ready to search for ${target}.`;
}

const formatArray = (values) => `[${values.join(', ')}]`;

export default function SearchPage() {
  const targetId = useId();

  const [algo, setAlgo] = useState('linear');
  const [arr, setArr] = useState([...DEFAULT_ARRAY]);
  const [source, setSource] = useState('default');
  const [inputText, setInputText] = useState(DEFAULT_ARRAY.join(', '));
  const [targetText, setTargetText] = useState(String(DEFAULT_TARGET));
  // Binary search only: the user explicitly chose to search a sorted COPY of their array.
  const [useSortedCopy, setUseSortedCopy] = useState(false);
  const [generation, setGeneration] = useState(0); // bumped whenever the array changes, to replay the rise-in

  const info = complexity[algo];
  const target = parseTargetInput(targetText);

  const alreadySorted = isSortedAscending(arr);
  const needsSortedInput = REQUIRES_SORTED.has(algo) && !alreadySorted;
  const blocked = needsSortedInput && !useSortedCopy;
  const usingSortedCopy = needsSortedInput && useSortedCopy;

  const searchArr = useMemo(() => (usingSortedCopy ? sortedCopy(arr) : arr), [usingSortedCopy, arr]);

  const steps = useMemo(() => {
    if (!target.ok || blocked) return [idleStep(searchArr)];
    return SEARCH_ALGORITHMS[algo](searchArr, target.value);
  }, [algo, searchArr, target.ok, target.value, blocked]);

  const { index, isPlaying, delay, next, prev, reset, togglePlay, seek, loop, setLoop, setDelay } = usePlayer(
    steps.length
  );
  const step = steps[Math.min(index, steps.length - 1)];
  const hasResult = target.ok && !blocked;
  const explanation = hasResult
    ? explainSearchResult({ algo, array: searchArr, target: target.value, steps })
    : null;

  // Every change goes through reset() so playback restarts from step 0.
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
  const handleTargetChange = (text) => {
    setTargetText(text);
    reset();
  };
  const handleUseSortedCopy = (value) => {
    setUseSortedCopy(value);
    reset();
  };
  const handlePickFromArray = () => {
    handleTargetChange(String(searchArr[Math.floor(Math.random() * searchArr.length)]));
  };
  const handlePickMissing = () => handleTargetChange(String(pickMissingValue(searchArr)));

  const message = !target.ok
    ? 'Enter a valid target to begin the search.'
    : blocked
      ? `${info.name} is waiting for a sorted array. See the message below.`
      : getSearchStatusLabel(step, target.value, algo);

  return (
    <div className="space-y-5">
      <PageHeader
        title={info.name}
        badge={REQUIRES_SORTED.has(algo) ? 'Needs a sorted array' : undefined}
        meta={complexityMeta(info)}
        subtitle="Type your own array and target. Try a value that is in the array and one that is not, and compare how many checks each strategy needs."
      >
        <select
          aria-label="Search algorithm"
          value={algo}
          disabled={isPlaying}
          onChange={(e) => handleAlgoChange(e.target.value)}
          className="field"
        >
          {Object.keys(SEARCH_ALGORITHMS).map((key) => (
            <option key={key} value={key}>
              {complexity[key].name}
            </option>
          ))}
        </select>
      </PageHeader>

      <ArrayInput
        text={inputText}
        onTextChange={setInputText}
        onApply={(values) => commit(values, 'custom')}
        onPreset={(pattern) => commit(generatePreset(pattern, clampSize(arr.length)), pattern)}
        onReset={() => commit([...DEFAULT_ARRAY], 'default')}
        activeSource={source}
        maxLength={SEARCH_MAX_LENGTH}
        disabled={isPlaying}
      />

      <section className="panel space-y-2 p-4" aria-label="Search target">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={targetId} className="text-sm font-semibold text-ink">
            Target
          </label>
          <input
            id={targetId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={targetText}
            disabled={isPlaying}
            aria-invalid={!target.ok}
            aria-describedby={`${targetId}-message`}
            onChange={(e) => handleTargetChange(e.target.value)}
            className={`field w-28 font-mono ${target.ok ? '' : 'border-swap'}`}
          />
          <Button onClick={handlePickFromArray} disabled={isPlaying}>
            Pick a value from the array
          </Button>
          <Button onClick={handlePickMissing} disabled={isPlaying}>
            Pick a value that is missing
          </Button>
        </div>
        <p
          id={`${targetId}-message`}
          role={target.ok ? undefined : 'alert'}
          className={`text-xs ${target.ok ? 'text-muted' : 'text-swap'}`}
        >
          {target.ok
            ? `Whole number from ${INPUT_LIMITS.min} to ${INPUT_LIMITS.max}.`
            : target.error}
        </p>
      </section>

      {blocked && (
        <section role="alert" className="panel space-y-3 border-compare p-4">
          <h2 className="text-sm font-semibold text-ink">This array is not sorted</h2>
          <p className="text-sm text-muted">
            {info.name} skips over elements by reasoning about their order, which only works when the values
            are in ascending order. Your array is <span className="font-mono">{formatArray(arr)}</span>.
            Your input will not be changed.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => handleUseSortedCopy(true)}>
              Sort a copy and search that
            </Button>
            <Button onClick={() => handleAlgoChange('linear')}>Use linear search instead</Button>
          </div>
        </section>
      )}

      {usingSortedCopy && (
        <section className="panel space-y-2 border-range p-4" aria-label="Sorted copy in use">
          <p className="text-sm text-ink">
            Searching a sorted copy: <span className="font-mono">{formatArray(searchArr)}</span>
          </p>
          <p className="text-sm text-muted">
            Your input is unchanged: <span className="font-mono">{formatArray(arr)}</span>. Indexes
            below refer to the sorted copy.
          </p>
          <Button size="sm" onClick={() => handleUseSortedCopy(false)}>
            Stop using a sorted copy
          </Button>
        </section>
      )}

      <Narration message={message} />

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-4">
          <SearchBars step={step} generation={generation} />
          <AuxPanel aux={step.aux} />
        </div>
        <CodePanel algo={algo} line={step.line} />
      </div>

      <StatusBar
        status={executionStatus({ isPlaying, index, total: steps.length })}
        step={index + 1}
        total={steps.length}
        stats={
          hasResult
            ? [{ label: 'Comparisons', value: explanation.comparisons, tone: 'text-compare' }]
            : []
        }
      />

      {explanation && (
        <section className="panel space-y-1.5 p-4" aria-label="Result and explanation">
          <p
            className={`text-sm font-semibold ${explanation.found ? 'text-good' : 'text-swap'}`}
          >
            {explanation.summary}
          </p>
          <p className="max-w-prose text-sm leading-relaxed text-muted">{explanation.why}</p>
        </section>
      )}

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
        <Button
          disabled={isPlaying}
          onClick={() =>
            commit(
              generatePreset(regenerationPattern, clampSize(arr.length)),
              regenerationPattern
            )
          }
        >
          <Icon name="shuffle" size={14} />
          New array
        </Button>
        <label className="flex items-center gap-2 text-xs text-muted">
          <span className="font-mono tabular-nums">Size: {arr.length}</span>
          <input
            type="range"
            min={MIN_SIZE}
            max={SEARCH_MAX_LENGTH}
            value={clampSize(arr.length)}
            disabled={isPlaying}
            onChange={(e) =>
              commit(generatePreset(regenerationPattern, Number(e.target.value)), regenerationPattern)
            }
            aria-label="Array size"
            style={{ '--pct': `${((clampSize(arr.length) - MIN_SIZE) / (SEARCH_MAX_LENGTH - MIN_SIZE)) * 100}%` }}
            className="w-32"
          />
        </label>
      </PlayerControls>

      <ComplexityPanel info={info} />
    </div>
  );
}
