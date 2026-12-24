/**
 * Title, one-line description and the page's main controls.
 * `meta` is a list of short strings such as "avg O(n log n)", shown beside the title.
 */
export default function PageHeader({ title, subtitle, badge, meta = [], children }) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-line pb-4">
      <div className="min-w-0 flex-1 basis-72">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-lg font-semibold tracking-tight text-ink">{title}</h1>
          {badge && <span className="chip">{badge}</span>}
          {meta.map((item) => (
            <span key={item} className="font-mono text-[11px] text-faint">
              {item}
            </span>
          ))}
        </div>
        {subtitle && <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
