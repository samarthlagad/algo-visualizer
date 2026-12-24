import Legend from './Legend';
import BarPlot from './BarPlot';

function getColor(i, step) {
  if (step.swapped?.includes(i)) return 'bg-swap';
  if (step.comparing?.includes(i)) return 'bg-compare';
  if (step.pivot === i) return 'bg-pivot';
  if (step.sorted?.includes(i)) return 'bg-good';
  if (step.range?.[0] !== undefined && i >= step.range[0] && i <= step.range[1]) {
    return 'bg-range';
  }
  return 'bg-idle';
}

function getCaption(step, algo) {
  if (step.range?.[0] !== undefined) {
    const prefix =
      step.pivot !== null && step.pivot !== undefined ? 'Partitioning indices' : 'Merging indices';
    return `${prefix} ${step.range[0]} to ${step.range[1]}`;
  }
  if (algo === 'insertion') {
    return 'Green bars are sorted relative to each other, not yet in final position';
  }
  return '';
}

export default function Bars({ step, algo, generation = 0 }) {
  if (!step) return null;

  const n = step.array.length;
  const caption = getCaption(step, algo);

  const legend = [
    { color: 'compare', label: step.comparing?.length === 1 ? 'Reading' : 'Comparing' },
    { color: 'swap', label: 'Swapped or written' },
    { color: 'good', label: 'Sorted' },
    ...(step.pivot !== undefined && step.pivot !== null ? [{ color: 'pivot', label: 'Pivot' }] : []),
    ...(step.range?.[0] !== undefined ? [{ color: 'range', label: 'Active range' }] : []),
    { color: 'idle', label: 'Untouched' },
  ];

  return (
    <div className="w-full space-y-2">
      <BarPlot
        values={step.array}
        colorFor={(i) => getColor(i, step)}
        generation={generation}
        showValues={n <= 16}
        showIndex={n <= 25}
      />

      <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Legend items={legend} />
        <p className="text-[11.5px] text-muted">{caption}</p>
      </div>
    </div>
  );
}
