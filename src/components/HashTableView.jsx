const MARK_CLASS = {
  collision: 'border-swap bg-swap/20 ring-2 ring-swap/40',
  found: 'border-good bg-good/25 ring-2 ring-good/40',
  placed: 'border-good bg-good/25 ring-2 ring-good/40',
  removed: 'border-swap bg-swap/20 ring-2 ring-swap/40',
  tombstone: 'border-compare bg-compare/20 ring-2 ring-compare/40',
};

function HashWorking({ hash, size }) {
  if (!hash) {
    return (
      <p className="text-sm text-muted">
        Enter a key to see how the hash function turns it into an index from 0 to {size - 1}.
      </p>
    );
  }
  return (
    <div className="space-y-2" aria-label="Hash function working">
      <p className="text-sm text-ink">
        key <span className="rounded bg-sunken px-1.5 py-0.5 font-mono font-semibold">{hash.key}</span>
        <span className="text-muted"> → hash function → </span>
        index <span className="rounded bg-brand px-1.5 py-0.5 font-mono font-semibold text-brand-ink">{hash.index}</span>
      </p>
      {hash.kind === 'text' && (
        <div className="flex flex-wrap items-center gap-1.5">
          {hash.parts.map((p, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <span className="flex flex-col items-center rounded-md border border-line-strong bg-sunken px-2 py-0.5 font-mono text-xs">
                <span className="font-semibold text-ink">{p.ch}</span>
                <span className="text-muted">{p.code}</span>
              </span>
              {i < hash.parts.length - 1 && <span className="text-faint">+</span>}
            </span>
          ))}
          <span className="font-mono text-sm text-ink">= {hash.sum}</span>
        </div>
      )}
      <p className="font-mono text-xs text-muted">
        {hash.kind === 'number' ? 'index = key mod table size' : 'index = (sum of character codes) mod table size'}
        {' · '}
        {hash.kind === 'number' ? hash.formula : `${hash.sum} mod ${size} = ${hash.index}`}
      </p>
    </div>
  );
}

function KeyBox({ children, mark, dashed, muted }) {
  return (
    <div
      className={`flex h-10 min-w-12 items-center justify-center rounded-md border px-2 font-mono text-sm font-semibold ${
        dashed ? 'border-dashed border-line-strong text-faint' : 'border-line-strong bg-sunken text-ink'
      } ${muted ? 'text-faint' : ''} ${mark ? MARK_CLASS[mark] : ''}`}
    >
      {children}
    </div>
  );
}

export default function HashTableView({ step }) {
  const chaining = step.strategy === 'chaining';
  const load = step.count / step.size;

  return (
    <div className="stage space-y-4 p-4">
      <div className="panel p-3">
        <HashWorking hash={step.hash} size={step.size} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>{chaining ? 'Separate chaining: each bucket holds a list of keys' : 'Linear probing: a taken slot sends the key to the next slot'}</span>
        <span className="font-mono">
          {step.count} key{step.count === 1 ? '' : 's'} in {step.size} {chaining ? 'buckets' : 'slots'} · load factor {load.toFixed(2)}
        </span>
      </div>

      <div
        role="group"
        aria-label={chaining ? 'Hash table buckets' : 'Hash table slots'}
        className="grid gap-1.5"
      >
        {chaining
          ? step.buckets.map((chain, i) => {
              const active = step.bucket === i;
              return (
                <div key={i} data-bucket={i} className="flex items-center gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                      active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong bg-surface text-muted'
                    }`}
                  >
                    {i}
                  </div>
                  <span className="text-faint">→</span>
                  {chain.length === 0 ? (
                    <KeyBox dashed>empty</KeyBox>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {chain.map((key, j) => (
                        <span key={`${key}-${j}`} className="flex items-center gap-1.5">
                          <KeyBox mark={active && step.position === j ? step.mark : null}>{key}</KeyBox>
                          {j < chain.length - 1 && <span className="text-faint">→</span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          : step.slots.map((slot, i) => {
              const active = step.probe === i;
              return (
                <div key={i} data-slot={i} className="flex items-center gap-2">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
                      active ? 'border-brand bg-brand text-brand-ink' : 'border-line-strong bg-surface text-muted'
                    }`}
                  >
                    {i}
                  </div>
                  <span className="text-faint">→</span>
                  {slot === null ? (
                    <KeyBox dashed mark={active ? step.mark : null}>
                      empty
                    </KeyBox>
                  ) : slot.tombstone ? (
                    <KeyBox muted mark={active ? step.mark : 'tombstone'}>
                      tombstone
                    </KeyBox>
                  ) : (
                    <KeyBox mark={active ? step.mark : null}>{slot.key}</KeyBox>
                  )}
                </div>
              );
            })}
      </div>

      <ul className="flex flex-wrap gap-4 text-xs text-muted">
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand" /> {chaining ? 'Bucket' : 'Slot'} being examined</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-swap" /> Collision or removal</li>
        <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-good" /> Found or stored</li>
        {!chaining && <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-compare" /> Tombstone (deleted)</li>}
      </ul>
    </div>
  );
}
