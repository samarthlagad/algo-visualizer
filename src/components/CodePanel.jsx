import { PSEUDOCODE } from '../data/pseudocode';
import { tokenizePseudo } from '../utils/highlight';

const TOKEN_CLASS = {
  keyword: 'font-medium text-brand',
  function: 'text-range',
  number: 'text-pivot',
  comment: 'italic text-faint',
  op: 'text-muted',
  ident: 'text-ink',
  space: '',
};

const LINE_REM = 1.5; // every row is exactly this tall, so the highlight can slide to any row

/**
 * Pseudocode in an editor-style panel. One highlight bar slides to the line being
 * executed. `line` is the index stored on each visualization step.
 */
export default function CodePanel({ algo, line }) {
  const rows = PSEUDOCODE[algo];
  if (!rows) return null;
  const hasLine = Number.isInteger(line) && line >= 0 && line < rows.length;

  return (
    <section className="panel min-w-0 overflow-hidden" aria-label="Pseudocode">
      <div className="flex items-center justify-between border-b border-line bg-raised px-3 py-1.5">
        <h2 className="text-xs font-medium text-muted">Pseudocode</h2>
        <span className="font-mono text-[11px] tabular-nums text-faint">
          {hasLine ? `line ${line + 1} of ${rows.length}` : `${rows.length} lines`}
        </span>
      </div>

      <div className="relative overflow-x-auto bg-sunken py-2">
        {hasLine && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-2 border-l-2 border-brand bg-brand/15 transition-transform duration-150 ease-out"
            style={{ height: `${LINE_REM}rem`, transform: `translateY(${line * LINE_REM}rem)` }}
          />
        )}

        <ol className="relative min-w-max font-mono text-[12.5px]">
          {rows.map(([key, indent, text], index) => {
            const active = hasLine && index === line;
            return (
              <li
                key={key}
                aria-current={active ? 'step' : undefined}
                className={`flex items-center gap-3 pr-4 ${active ? 'text-ink' : 'text-muted'}`}
                style={{ height: `${LINE_REM}rem` }}
              >
                <span className="w-8 shrink-0 select-none pr-1 text-right text-[11px] tabular-nums text-faint" aria-hidden="true">
                  {index + 1}
                </span>
                <span className="whitespace-pre" style={{ paddingLeft: `${indent * 1.25}rem` }}>
                  {tokenizePseudo(text).map((token, i) => (
                    <span key={i} className={TOKEN_CLASS[token.type]}>
                      {token.text}
                    </span>
                  ))}
                </span>
                {active && <span className="sr-only"> (current line)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
