export default function ComplexityPanel({ info }) {
  if (!info) return null;

  const metrics = info.operations
    ? [
        ...info.operations.map((op) => ({ label: op.name, value: op.complexity })),
        ...(info.space ? [{ label: 'Space', value: info.space }] : []),
      ]
    : [
        { label: 'Best', value: info.best },
        { label: 'Average', value: info.average },
        { label: 'Worst', value: info.worst },
        { label: 'Space', value: info.space },
      ].filter((m) => m.value !== undefined);

  return (
    <section className="panel" aria-label="Complexity">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-raised px-4 py-2">
        <h2 className="text-xs font-medium text-muted">How it scales</h2>
        {typeof info.stable === 'boolean' && (
          <span className={`chip ${info.stable ? 'border-good/40 text-good' : 'border-swap/40 text-swap'}`}>
            {info.stable ? 'Stable' : 'Not stable'}
          </span>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
        {metrics.map(({ label, value }) => (
          <div key={label} className="bg-surface px-4 py-2.5">
            <dt className="text-[11px] text-muted">{label}</dt>
            <dd className="mt-0.5 font-mono text-[13px] font-semibold text-brand">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="max-w-3xl px-4 py-3 text-[13px] leading-relaxed text-muted">{info.description}</p>
    </section>
  );
}
