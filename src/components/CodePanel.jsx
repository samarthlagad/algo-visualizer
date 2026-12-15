import { PSEUDOCODE } from '../data/pseudocode';

/**
 * Pseudocode with the line being executed highlighted.
 * `line` is the index stored on each visualization step.
 */
export default function CodePanel({ algo, line }) {
  const rows = PSEUDOCODE[algo];
  if (!rows) return null;

  return (
    <section className="panel overflow-hidden" aria-label="Pseudocode">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold text-ink">
        Pseudocode
      </h2>
      <ol className="py-2 font-mono text-[13px] leading-6">
        {rows.map(([key, indent, text], index) => {
          const active = index === line;
          return (
            <li
              key={key}
              aria-current={active ? 'step' : undefined}
              className={`flex gap-3 border-l-4 py-0.5 pr-3 ${
                active ? 'border-compare bg-compare/20 text-ink' : 'border-transparent text-muted'
              }`}
            >
              <span className="w-6 select-none pl-2 text-right text-faint" aria-hidden="true">
                {index + 1}
              </span>
              <span style={{ paddingLeft: `${indent * 1.1}rem` }} className="whitespace-pre-wrap">
                {text}
              </span>
              {active && <span className="sr-only"> (current line)</span>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
