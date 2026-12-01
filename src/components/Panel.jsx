/** Reusable titled surface. `stage` adds the dot-grid used behind visualizations. */
export default function Panel({ title, aside, stage = false, className = '', children }) {
  return (
    <section className={`${stage ? 'stage' : 'panel'} ${className}`}>
      {(title || aside) && (
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3">
          {title && <h2 className="text-sm font-semibold text-ink">{title}</h2>}
          {aside && <div className="text-xs text-muted">{aside}</div>}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}
