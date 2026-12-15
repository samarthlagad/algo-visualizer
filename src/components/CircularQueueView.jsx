const CENTER = 190;
const RING = 118;
const SLOT_R = 27;

const point = (angleDeg, radius) => {
  const a = (angleDeg * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(a), y: CENTER + radius * Math.sin(a) };
};

function slotStyle(index, step) {
  const filled = step.slots[index] !== null;
  const active = step.active?.index === index ? step.active.kind : null;

  if (active === 'write' && filled) return { fill: 'var(--color-good)', stroke: 'var(--color-good)', text: 'var(--color-on-accent)' };
  if (active === 'write' && !filled) return { fill: 'var(--color-swap)', stroke: 'var(--color-swap)', text: 'var(--color-on-accent)', dash: true };
  if (active === 'read') return { fill: 'var(--color-range)', stroke: 'var(--color-range)', text: 'var(--color-on-accent)' };
  if (active === 'check') return { fill: filled ? 'var(--color-sunken)' : 'var(--color-surface)', stroke: 'var(--color-compare)', text: 'var(--color-ink)', thick: true, dash: !filled };
  if (filled) return { fill: 'var(--color-sunken)', stroke: 'var(--color-line-strong)', text: 'var(--color-ink)' };
  return { fill: 'var(--color-surface)', stroke: 'var(--color-line-strong)', text: 'var(--color-faint)', dash: true };
}

function Pointer({ label, index, n, radius, color, moving }) {
  const angle = -90 + (index * 360) / n;
  const from = point(angle, RING + SLOT_R + 2);
  const to = point(angle, radius);
  return (
    <g aria-label={`${label} pointer at slot ${index}`}>
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={moving ? 3.5 : 2} />
      <rect
        x={to.x - 26}
        y={to.y - 11}
        width="52"
        height="22"
        rx="11"
        fill={color}
        stroke={moving ? 'var(--color-ink)' : 'none'}
        strokeWidth="2"
      />
      <text x={to.x} y={to.y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-on-accent)">
        {label}
      </text>
    </g>
  );
}

export default function CircularQueueView({ step }) {
  const n = step.capacity;
  const status = step.size === 0 ? 'Empty' : step.size === step.capacity ? 'Full' : 'Has space';
  const statusColor =
    step.size === 0 ? 'var(--color-muted)' : step.size === step.capacity ? 'var(--color-swap)' : 'var(--color-good)';

  return (
    <div className="stage p-4">
      <div className="grid items-center gap-4 lg:grid-cols-[22rem_1fr]">
        <svg viewBox="0 0 380 380" role="img" aria-label={`Circular queue with ${n} slots, ${step.size} used`} className="mx-auto w-full max-w-[22rem]">
          <circle cx={CENTER} cy={CENTER} r={RING} fill="none" stroke="var(--color-line)" strokeWidth="2" strokeDasharray="4 6" />

          {Array.from({ length: n }, (_, i) => {
            const angle = -90 + (i * 360) / n;
            const { x, y } = point(angle, RING);
            const label = point(angle, RING - SLOT_R - 13);
            const style = slotStyle(i, step);
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r={SLOT_R}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.thick ? 4 : 2.5}
                  strokeDasharray={style.dash ? '5 4' : undefined}
                />
                <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={style.text} fontFamily="var(--font-mono)">
                  {step.slots[i] ?? ''}
                </text>
                <text x={label.x} y={label.y + 4} textAnchor="middle" fontSize="11" fill="var(--color-faint)" fontFamily="var(--font-mono)">
                  {i}
                </text>
              </g>
            );
          })}

          <Pointer label="front" index={step.front} n={n} radius={RING + SLOT_R + 34} color="var(--color-brand)" moving={step.moving === 'front'} />
          <Pointer label="rear" index={step.rear} n={n} radius={RING + SLOT_R + (step.front === step.rear ? 62 : 34)} color="var(--color-pivot)" moving={step.moving === 'rear'} />

          <text x={CENTER} y={CENTER - 6} textAnchor="middle" fontSize="13" fill="var(--color-muted)">
            size {step.size} of {step.capacity}
          </text>
          <text x={CENTER} y={CENTER + 16} textAnchor="middle" fontSize="16" fontWeight="700" fill={statusColor}>
            {status}
          </text>
        </svg>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-ink">Same data as an array</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Array view of the circular queue">
            {step.slots.map((value, i) => (
              <div key={i} className="flex w-12 flex-col items-center gap-1">
                <span className="h-4 font-mono text-[10px] font-bold">
                  {i === step.front && <span className="text-brand">front</span>}
                  {i === step.front && i === step.rear && <span className="text-faint">/</span>}
                  {i === step.rear && <span className="text-pivot">rear</span>}
                </span>
                <div
                  className={`flex h-11 w-12 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                    value === null
                      ? 'border-dashed border-line-strong text-faint'
                      : 'border-line-strong bg-sunken text-ink'
                  } ${step.active?.index === i ? 'ring-2 ring-compare' : ''}`}
                >
                  {value ?? ''}
                </div>
                <span className="font-mono text-[11px] text-faint">{i}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted">
            The array has no real "end": after slot {n - 1} the pointers wrap back to slot 0.
          </p>
        </div>
      </div>
    </div>
  );
}
