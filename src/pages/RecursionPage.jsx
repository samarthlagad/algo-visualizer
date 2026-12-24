import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import ComplexityPanel from '../components/ComplexityPanel';
import OperationPlayer from '../components/OperationPlayer';
import CallTreeView from '../components/CallTreeView';
import HanoiView from '../components/HanoiView';
import CodePanel from '../components/CodePanel';
import AuxPanel from '../components/AuxPanel';
import { complexity } from '../data/complexity';
import { complexityMeta } from '../utils/complexityMeta';
import { getFibonacciSteps, getFibonacciMemoSteps, FIB_MAX_NAIVE, FIB_MAX_MEMO } from '../algorithms/recursion/fibonacci';
import { getFactorialSteps, FACTORIAL_MAX } from '../algorithms/recursion/factorial';
import { getHanoiSteps, HANOI_MAX_DISCS } from '../algorithms/recursion/hanoi';
import { fibCallCount, fibMemoCallCount } from '../algorithms/recursion/callTree';

const EXAMPLES = {
  fibonacci: { label: 'Fibonacci', min: 0, defaultN: 5, unit: 'n' },
  factorial: { label: 'Factorial', min: 0, defaultN: 4, unit: 'n' },
  hanoi: { label: 'Tower of Hanoi', min: 1, defaultN: 3, unit: 'discs' },
};

function maxFor(example, strategy) {
  if (example === 'factorial') return FACTORIAL_MAX;
  if (example === 'hanoi') return HANOI_MAX_DISCS;
  return strategy === 'memo' ? FIB_MAX_MEMO : FIB_MAX_NAIVE;
}

function algoKey(example, strategy) {
  if (example === 'fibonacci') return strategy === 'memo' ? 'fibonacciMemo' : 'fibonacci';
  return example;
}

function compute(example, strategy, n) {
  if (example === 'factorial') return getFactorialSteps(n);
  if (example === 'hanoi') return getHanoiSteps(n);
  return strategy === 'memo' ? getFibonacciMemoSteps(n) : getFibonacciSteps(n);
}

const WHY = {
  fibonacci: {
    naive:
      'Watch how often the same fib(k) is calculated again. The tree doubles in size with every step up in n, because every call starts two more calls and neither remembers what the other found.',
    memo:
      'The first time a value is calculated it goes into the memo table. Every later request finds it there (the purple boxes) and returns at once, so no new branch is ever started under it.',
  },
  factorial:
    'This recursion is a single chain. Each call waits on the call stack for the next one, nothing can be multiplied until the base case is reached, and then the answers flow back up. That waiting is the O(n) memory a loop would not need.',
  hanoi:
    'Moving n discs needs the n - 1 discs above the biggest one moved out of the way first, then moved back on top. That is two smaller copies of the same problem, so the work doubles with every extra disc: 2^n - 1 moves.',
};

export default function RecursionPage() {
  const [example, setExample] = useState('fibonacci');
  const [strategy, setStrategy] = useState('naive'); // Fibonacci only
  const [n, setN] = useState(EXAMPLES.fibonacci.defaultN);
  const [session, setSession] = useState(() => ({ runId: 0, steps: compute('fibonacci', 'naive', EXAMPLES.fibonacci.defaultN) }));

  const config = EXAMPLES[example];
  const max = maxFor(example, strategy);
  const key = algoKey(example, strategy);

  const load = (nextExample, nextStrategy, nextN) => {
    const clamped = Math.min(Math.max(nextN, EXAMPLES[nextExample].min), maxFor(nextExample, nextStrategy));
    setExample(nextExample);
    setStrategy(nextStrategy);
    setN(clamped);
    setSession((prev) => ({ runId: prev.runId + 1, steps: compute(nextExample, nextStrategy, clamped) }));
  };

  const why = example === 'fibonacci' ? WHY.fibonacci[strategy] : WHY[example];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recursion"
        meta={complexityMeta(complexity[key])}
        subtitle="A function that calls itself. Watch each call pushed on the call stack, the tree of calls it builds, and the answers returning back up."
      >
        <select
          aria-label="Example"
          value={example}
          onChange={(e) => load(e.target.value, strategy, EXAMPLES[e.target.value].defaultN)}
          className="field"
        >
          {Object.entries(EXAMPLES).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {example === 'fibonacci' && (
          <select
            aria-label="Strategy"
            value={strategy}
            onChange={(e) => load(example, e.target.value, n)}
            className="field"
          >
            <option value="naive">Plain recursion</option>
            <option value="memo">With memoization</option>
          </select>
        )}
        <label className="flex items-center gap-2 text-sm text-muted">
          {config.unit === 'n' ? 'n' : 'Discs'}
          <select
            aria-label={config.unit === 'n' ? 'n' : 'Number of discs'}
            value={n}
            onChange={(e) => load(example, strategy, Number(e.target.value))}
            className="field font-mono"
          >
            {Array.from({ length: max - config.min + 1 }, (_, i) => config.min + i).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </PageHeader>

      <OperationPlayer
        key={session.runId}
        steps={session.steps}
        autoPlay={false}
        render={(step) => (example === 'hanoi' ? <HanoiView step={step} /> : <CallTreeView step={step} />)}
        extra={(step) => (
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {example === 'hanoi' ? (
                  <>
                    <span className="chip">
                      Calls so far <strong className="font-mono text-ink">{step.calls}</strong>
                    </span>
                    <span className="chip">
                      Moves so far <strong className="font-mono text-ink">{step.moves}</strong>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="chip">
                      Calls so far <strong className="font-mono text-ink">{step.calls}</strong>
                    </span>
                    {example === 'fibonacci' && (
                      <span className="chip">
                        Answered from memo <strong className="font-mono text-pivot">{step.memoHits}</strong>
                      </span>
                    )}
                    <span className="chip">
                      Stack depth now <strong className="font-mono text-ink">{step.stack.length}</strong>
                    </span>
                  </>
                )}
              </div>
              <AuxPanel aux={step.aux} />
            </div>
            <CodePanel algo={key} line={step.line} />
          </div>
        )}
      />

      {example === 'fibonacci' && (
        <section className="panel space-y-1.5 p-4" aria-label="Calls needed for this n">
          <h2 className="text-sm font-semibold text-ink">Total calls needed for fib({n})</h2>
          <p className="font-mono text-sm text-ink">
            <span className="text-muted">Plain recursion: </span>
            {fibCallCount(n).toLocaleString('en-US')} calls
            <span className="text-muted"> &nbsp;|&nbsp; With memoization: </span>
            {fibMemoCallCount(n).toLocaleString('en-US')} calls
          </p>
          <p className="text-xs text-muted">
            Plain recursion makes 2 x fib(n + 1) - 1 calls, which grows exponentially. Memoization makes about 2n - 1.
            Try n = 8 with plain recursion, then n = 12 with memoization.
          </p>
        </section>
      )}

      <section className="panel space-y-1.5 p-4" aria-label="Why it matters">
        <h2 className="text-base font-semibold text-ink">What to notice</h2>
        <p className="max-w-prose text-sm leading-relaxed text-muted">{why}</p>
      </section>

      <ComplexityPanel info={complexity[key]} />
    </div>
  );
}
