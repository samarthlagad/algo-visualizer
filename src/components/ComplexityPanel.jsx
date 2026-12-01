export default function ComplexityPanel({ info }) {
  if (!info) return null;

  const metrics = info.operations
    ? [
        ...info.operations.map((op) => ({
          label: op.name,
          value: op.complexity,
        })),
        ...(info.space ? [{ label: 'Space', value: info.space }] : []),
      ]
    : [
        { label: 'Best', value: info.best },
        { label: 'Average', value: info.average },
        { label: 'Worst', value: info.worst },
        { label: 'Space', value: info.space },
      ].filter((m) => m.value !== undefined);

  return (
    <section className="panel p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">How it scales</h2>

        {typeof info.stable === 'boolean' && (
          <span
            className={`chip ${
              info.stable ? 'border-good/40 text-good' : 'border-swap/40 text-swap'
            }`}
          >
            {info.stable ? 'Stable' : 'Not stable'}
          </span>
        )}
      </div>

      <dl className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map(({ label, value }) => (
          <div key={label} className="rounded-lg bg-sunken px-3 py-2">
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-brand">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="max-w-prose text-sm leading-relaxed text-muted">
        {info.description}
      </p>
    </section>
  );
}
