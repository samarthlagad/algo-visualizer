import Legend from './Legend';
import { getBarScale, barHeightPercent } from '../utils/barHeight';

function getColor(i, step) {
  if (step.swapped?.includes(i)) return 'bg-swap';
  if (step.comparing?.includes(i)) return 'bg-compare';
  if (step.pivot === i) return 'bg-pivot';
  if (step.sorted?.includes(i)) return 'bg-good';
  if (
    step.range?.[0] !== undefined &&
    i >= step.range[0] &&
    i <= step.range[1]
  ) {
    return 'bg-range';
  }
  return 'bg-idle';
}

function getCaption(step, algo) {
  if (step.range?.[0] !== undefined) {
    const prefix =
      step.pivot !== null && step.pivot !== undefined
        ? 'Partitioning indices'
        : 'Merging indices';
    return `${prefix} ${step.range[0]} to ${step.range[1]}`;
  }
  if (algo === 'insertion') {
    return 'Green bars are sorted relative to each other, not yet in final position';
  }
  return '';
}

export default function Bars({ step, algo }) {
  if (!step) return null;

  const scale = getBarScale(step.array);
  const n = step.array.length;
  const gapClass = n > 25 ? 'gap-px' : 'gap-1.5';
  const showValues = n <= 16;
  const caption = getCaption(step, algo);

  const legend = [
    { color: 'compare', label: step.comparing?.length === 1 ? 'Reading' : 'Comparing' },
    { color: 'swap', label: 'Swapped or written' },
    { color: 'good', label: 'Sorted' },
    ...(step.pivot !== undefined && step.pivot !== null
      ? [{ color: 'pivot', label: 'Pivot' }]
      : []),
    ...(step.range?.[0] !== undefined
      ? [{ color: 'range', label: 'Active range' }]
      : []),
    { color: 'idle', label: 'Untouched' },
  ];

  return (
    <div className="w-full space-y-2">
      <div className={`stage flex h-80 w-full items-end p-4 ${gapClass}`}>
        {step.array.map((value, i) => (
          <div
            key={i}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          >
            {showValues && (
              <span className="mb-1 font-mono text-[11px] text-muted">{value}</span>
            )}
            <div
              style={{ height: `${barHeightPercent(value, scale, showValues ? 90 : 100)}%` }}
              className={`w-full rounded-t-md transition-[height,background-color] duration-100 ${getColor(i, step)}`}
              title={`Index ${i}: ${value}`}
            />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Legend items={legend} />
        <p className="h-5 text-xs text-muted">{caption}</p>
      </div>
    </div>
  );
}
