const SWATCH = {
  compare: 'bg-compare',
  swap: 'bg-swap',
  good: 'bg-good',
  pivot: 'bg-pivot',
  range: 'bg-range',
  idle: 'bg-idle',
};

/** items: [{ color: 'compare' | 'swap' | 'good' | 'pivot' | 'range' | 'idle', label }] */
export default function Legend({ items }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      {items.map(({ color, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-sm ${SWATCH[color]}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
