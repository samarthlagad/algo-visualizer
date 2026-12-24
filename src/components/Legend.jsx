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
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
      {items.map(({ color, label }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-[2px] ${SWATCH[color]}`} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}
