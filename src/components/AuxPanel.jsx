const TONE = {
  active: 'border-compare bg-compare/25 ring-2 ring-compare/40',
  done: 'border-good bg-good/20',
  muted: 'border-dashed border-line-strong text-faint',
};

/**
 * Extra panels a step can carry next to the main picture:
 *   { kind: 'cells', title, cells: [{ label, value, tone }], note? }   count arrays, output arrays
 *   { kind: 'text',  title, text }                                      a single value such as the gap
 *   { kind: 'stack', title, frames: [string] }                          a recursion call stack (top is last)
 */
function Panel({ panel }) {
  return (
    <section className="panel p-3" aria-label={panel.title}>
      <h3 className="mb-2 text-sm font-semibold text-ink">{panel.title}</h3>

      {panel.kind === 'text' && <p className="font-mono text-lg font-semibold text-brand">{panel.text}</p>}

      {panel.kind === 'cells' && (
        <>
          {panel.cells.length === 0 ? (
            <p className="text-sm text-faint">Nothing here yet.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={`${panel.title} cells`}>
              {panel.cells.map((cell, i) => (
                <div key={i} className="flex w-11 flex-col items-center gap-1">
                  <div
                    className={`flex h-9 w-11 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                      cell.tone ? TONE[cell.tone] : 'border-line-strong bg-sunken text-ink'
                    }`}
                  >
                    {cell.value ?? ''}
                  </div>
                  <span className="font-mono text-[10px] text-faint">{cell.label}</span>
                </div>
              ))}
            </div>
          )}
          {panel.note && <p className="mt-2 text-xs text-muted">{panel.note}</p>}
        </>
      )}

      {panel.kind === 'stack' && (
        <>
          {panel.frames.length === 0 ? (
            <p className="text-sm text-faint">No calls active.</p>
          ) : (
            <ol className="flex flex-col-reverse gap-1" aria-label="Call stack, newest call at the top">
              {panel.frames.map((frame, i) => (
                <li
                  key={i}
                  className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                    i === panel.frames.length - 1
                      ? 'border-compare bg-compare/20 text-ink'
                      : 'border-line-strong bg-sunken text-muted'
                  }`}
                >
                  {frame}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

export default function AuxPanel({ aux }) {
  if (!aux || aux.length === 0) return null;
  return (
    <div className="space-y-3">
      {aux.map((panel) => (
        <Panel key={panel.title} panel={panel} />
      ))}
    </div>
  );
}
