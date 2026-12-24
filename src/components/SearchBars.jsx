import Legend from './Legend';
import BarPlot from './BarPlot';

function getSearchBarStyle(i, step) {
  if (step.found === i) return 'bg-good ring-2 ring-good/40';
  if (step.current === i || step.mid === i) return 'bg-compare';
  if (step.eliminated?.includes(i)) return 'bg-idle opacity-30';
  if (step.low !== null && step.high !== null && i >= step.low && i <= step.high) {
    return 'bg-range';
  }
  return 'bg-idle';
}

export default function SearchBars({ step, generation = 0 }) {
  if (!step) return null;

  const showLabels = step.array.length <= 25;

  return (
    <div className="space-y-2">
      <BarPlot
        values={step.array}
        colorFor={(i) => getSearchBarStyle(i, step)}
        generation={generation}
        showValues={showLabels}
        showIndex={showLabels}
        maxPercent={90}
      />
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
