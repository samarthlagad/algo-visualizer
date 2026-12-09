/** Shows the live queue (BFS) or stack (DFS) plus the visit order so far. */
export default function TraversalPanel({ kind, items, visited, current, done }) {
  const isQueue = kind === 'queue';

  return (
    <div className="space-y-3">
      <section className="panel p-3">
        <h3 className="mb-2 text-sm font-semibold text-ink">
          {isQueue ? 'Queue' : 'Stack'}{' '}
          <span className="font-normal text-muted">
            {isQueue ? '(front on the left)' : '(top at the top)'}
          </span>
        </h3>

        {items.length === 0 ? (
          <p className="text-sm text-faint">Empty</p>
        ) : (
          <ul
            className={`flex gap-1.5 ${isQueue ? 'flex-row flex-wrap' : 'flex-col-reverse'}`}
            aria-label={isQueue ? 'Queue contents' : 'Stack contents'}
          >
            {items.map((id, i) => (
              <li
                key={`${id}-${i}`}
                className="flex h-9 min-w-9 items-center justify-center rounded-md border border-range bg-sunken px-2 font-mono text-sm font-semibold text-ink"
              >
                {id}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel p-3">
        <h3 className="mb-2 text-sm font-semibold text-ink">Visit order</h3>
        {visited.length === 0 ? (
          <p className="text-sm text-faint">Nothing visited yet.</p>
        ) : (
          <ol className="flex flex-wrap items-center gap-1.5">
            {visited.map((id, i) => (
              <li key={id} className="flex items-center gap-1.5">
                <span
                  className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 font-mono text-sm font-semibold ${
                    id === current && !done
                      ? 'bg-compare text-on-accent'
                      : 'bg-good text-on-accent'
                  }`}
                >
                  {id}
                </span>
                {i < visited.length - 1 && <span className="text-faint">→</span>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
