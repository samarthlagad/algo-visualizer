const PEG_X = { A: 120, B: 320, C: 520 };
const BASE_Y = 200;
const DISC_H = 22;
const COLORS = ['var(--color-brand)', 'var(--color-good)', 'var(--color-compare)', 'var(--color-pivot)', 'var(--color-swap)'];

export default function HanoiView({ step }) {
  const { pegs, moving, discs } = step;

  return (
    <div className="stage space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>Move every disc from peg A to peg C. Only the top disc can move, and never onto a smaller one.</span>
        <span className="font-mono">
          Moves {step.moves} of {2 ** discs - 1}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line bg-sunken">
        <svg viewBox="0 0 640 236" role="img" aria-label="Tower of Hanoi pegs" className="mx-auto w-full min-w-[30rem]">
          <line x1="30" y1={BASE_Y} x2="610" y2={BASE_Y} stroke="var(--color-line-strong)" strokeWidth="4" strokeLinecap="round" />

          {Object.entries(PEG_X).map(([name, x]) => (
            <g key={name} data-peg={name}>
              <line x1={x} y1={BASE_Y - 22 - discs * DISC_H} x2={x} y2={BASE_Y} stroke="var(--color-line-strong)" strokeWidth="6" strokeLinecap="round" />
              <text x={x} y={BASE_Y + 26} textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--color-muted)">
                {name}
              </text>

              {pegs[name].map((disc, level) => {
                const width = 34 + disc * 24;
                const isMoving = moving?.disc === disc && moving.to === name;
                return (
                  <g key={disc} data-disc={disc}>
                    <rect
                      x={x - width / 2}
                      y={BASE_Y - (level + 1) * DISC_H}
                      width={width}
                      height={DISC_H - 3}
                      rx="6"
                      fill={COLORS[(disc - 1) % COLORS.length]}
                      stroke={isMoving ? 'var(--color-ink)' : 'none'}
                      strokeWidth="3"
                    />
                    <text x={x} y={BASE_Y - (level + 1) * DISC_H + 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-on-accent)">
                      {disc}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
