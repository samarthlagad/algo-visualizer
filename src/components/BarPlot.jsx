import { getBarScale, barHeightPercent } from '../utils/barHeight';

/**
 * The chart shared by the sorting and searching views: faint grid lines behind
 * evenly spaced bars. Height changes and colour changes are animated, so a swap
 * reads as the two bars trading heights rather than snapping.
 *
 * Changing `generation` re-creates the bars, which replays the rise-in animation.
 * That is how "new array" gets its feedback without moving anything during a run.
 */
export default function BarPlot({ values, colorFor, generation = 0, showValues, showIndex, maxPercent = 92 }) {
  const scale = getBarScale(values);
  const gap = values.length > 25 ? 'gap-px' : 'gap-1.5';

  return (
    <div className="stage px-4 pb-2 pt-5">
      <div className="relative h-72">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {[0, 25, 50, 75, 100].map((pct) => (
            <div
              key={pct}
              className={`absolute inset-x-0 border-t ${pct === 0 ? 'border-line-strong' : 'border-line/60'}`}
              style={{ bottom: `${pct}%` }}
            />
          ))}
        </div>

        <div key={generation} className={`relative flex h-full items-end ${gap}`}>
          {values.map((value, i) => (
            <div key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              {showValues && (
                <span className="mb-1 font-mono text-[11px] tabular-nums text-muted">{value}</span>
              )}
              <div
                title={`Index ${i}: ${value}`}
                className={`bar-in w-full rounded-t-[3px] transition-[height,background-color,opacity] duration-150 ease-out ${colorFor(i)}`}
                style={{
                  height: `${barHeightPercent(value, scale, showValues ? maxPercent : 100)}%`,
                  animationDelay: `${Math.min(i, 30) * 7}ms`,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {showIndex && (
        <div className={`mt-1.5 flex ${gap}`} aria-hidden="true">
          {values.map((_, i) => (
            <span key={i} className="min-w-0 flex-1 text-center font-mono text-[10px] text-faint">
              {i}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
