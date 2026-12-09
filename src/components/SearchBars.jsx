import Legend from './Legend';
import { getBarScale, barHeightPercent } from '../utils/barHeight';

function getSearchBarStyle(i, step) {
  if (step.found === i) return 'bg-good ring-2 ring-good/40';
  if (step.current === i || step.mid === i) return 'bg-compare';
  if (step.eliminated?.includes(i)) return 'bg-idle opacity-30';
  if (
    step.low !== null &&
    step.high !== null &&
    i >= step.low &&
    i <= step.high
  ) {
    return 'bg-range';
  }
  return 'bg-idle';
}

export default function SearchBars({ step }) {
  if (!step) return null;

  const scale = getBarScale(step.array);
  const showLabels = step.array.length <= 25;
  const gapClass = step.array.length > 25 ? 'gap-px' : 'gap-1.5';

  return (
    <div className="space-y-2">
      <div className={`stage flex h-80 w-full items-end p-4 ${gapClass}`}>
        {step.array.map((value, i) => (
          <div
            key={i}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          >
            {showLabels && (
              <span className="mb-1 font-mono text-xs text-ink">{value}</span>
            )}
            <div
              style={{ height: `${barHeightPercent(value, scale, 88)}%` }}
              className={`w-full rounded-t-md transition-[height,background-color,opacity] duration-150 ${getSearchBarStyle(i, step)}`}
              title={`Index ${i}: ${value}`}
            />
            {showLabels && (
              <span className="mt-1 font-mono text-[10px] text-faint">{i}</span>
            )}
          </div>
        ))}
      </div>
      <Legend
        items={[
          { color: 'compare', label: 'Checking now' },
          { color: 'range', label: 'Still in range' },
          { color: 'idle', label: 'Ruled out or untouched' },
          { color: 'good', label: 'Found' },
        ]}
      />
    </div>
  );
}
