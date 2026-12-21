import { LINES } from '../../data/pseudocode.js';
import { createRecorder, fibValue } from './callTree.js';

export const FIB_MAX_NAIVE = 8;
export const FIB_MAX_MEMO = 12;

const stackPanel = (nodes, stack) => ({
  kind: 'stack',
  title: 'Call stack',
  frames: stack.map((id) => nodes[id].label),
});

/** Plain recursion: fib(n) = fib(n - 1) + fib(n - 2). */
export function getFibonacciSteps(n) {
  if (!Number.isInteger(n) || n < 0 || n > FIB_MAX_NAIVE) {
    throw new Error(`n must be a whole number from 0 to ${FIB_MAX_NAIVE}`);
  }
  const L = LINES.fibonacci;
  const times = Array(n + 1).fill(0);

  const rec = createRecorder((nodes, stack) => [
    stackPanel(nodes, stack),
    {
      kind: 'cells',
      title: 'Times each value was calculated',
      cells: times.map((count, k) => ({
        label: `fib(${k})`,
        value: count,
        tone: count > 1 ? 'active' : undefined,
      })),
      note: 'Anything above 1 is repeated work: the same answer is recomputed from scratch.',
    },
  ]);

  function fib(k, parent) {
    const id = rec.enter(`fib(${k})`, parent);
    times[k] += 1;
    rec.snapshot(
      k <= 1
        ? `Call fib(${k}). This is a base case, so it can answer straight away.`
        : `Call fib(${k}). It needs fib(${k - 1}) and fib(${k - 2}), so it makes two more calls and waits for them.`,
      L.start
    );

    if (k <= 1) {
      rec.snapshot(`fib(${k}) returns ${k}. No further calls are needed.`, L.base);
      rec.leave(id, k, 'base');
      rec.snapshot(`Back in the caller: fib(${k}) gave ${k}.`, L.ret, { returned: id });
      return k;
    }

    rec.snapshot(`First half: call fib(${k - 1}).`, L.left);
    const a = fib(k - 1, id);
    rec.snapshot(`fib(${k - 1}) returned ${a}. Second half: call fib(${k - 2}).`, L.right);
    const b = fib(k - 2, id);
    rec.snapshot(`fib(${k}) = ${a} + ${b} = ${a + b}.`, L.ret);
    rec.leave(id, a + b);
    rec.snapshot(`fib(${k}) returns ${a + b} to the call that made it.`, L.ret, { returned: id });
    return a + b;
  }

  const value = fib(n, null);
  rec.snapshot(
    `Done: fib(${n}) = ${value}. The recursion made ${rec.counters.calls} call${rec.counters.calls === 1 ? '' : 's'}.`,
    L.ret,
    { result: value }
  );
  return rec.finish();
}

/** Recursion with a memo table: each value is calculated once, then looked up. */
export function getFibonacciMemoSteps(n) {
  if (!Number.isInteger(n) || n < 0 || n > FIB_MAX_MEMO) {
    throw new Error(`n must be a whole number from 0 to ${FIB_MAX_MEMO}`);
  }
  const L = LINES.fibonacciMemo;
  const memo = new Map();

  const rec = createRecorder((nodes, stack) => [
    stackPanel(nodes, stack),
    {
      kind: 'cells',
      title: 'Memo table',
      cells: Array.from({ length: n + 1 }, (_, k) => ({
        label: `fib(${k})`,
        value: memo.has(k) ? memo.get(k) : null,
        tone: memo.has(k) ? 'done' : 'muted',
      })),
      note: 'A filled cell is an answer that can be reused without any more calls.',
    },
  ]);

  function fib(k, parent) {
    const id = rec.enter(`fib(${k})`, parent);

    if (memo.has(k)) {
      const cached = memo.get(k);
      rec.snapshot(`Call fib(${k}). It is already in the memo table, so return ${cached} immediately. No new calls.`, L.hit);
      rec.leave(id, cached, 'memo');
      rec.snapshot(`fib(${k}) returned ${cached} from the memo table.`, L.ret, { returned: id });
      return cached;
    }

    rec.snapshot(
      k <= 1
        ? `Call fib(${k}). Not in the memo table yet, but it is a base case.`
        : `Call fib(${k}). Not in the memo table yet, so calculate it from fib(${k - 1}) and fib(${k - 2}).`,
      L.start
    );

    let result;
    if (k <= 1) {
      result = k;
      rec.snapshot(`Base case: the result is ${result}.`, L.base);
    } else {
      rec.snapshot(`First half: call fib(${k - 1}).`, L.left);
      const a = fib(k - 1, id);
      rec.snapshot(`fib(${k - 1}) returned ${a}. Second half: call fib(${k - 2}).`, L.right);
      const b = fib(k - 2, id);
      result = a + b;
      rec.snapshot(`fib(${k}) = ${a} + ${b} = ${result}.`, L.combine);
    }

    memo.set(k, result);
    rec.snapshot(`Store fib(${k}) = ${result} in the memo table so it is never calculated again.`, L.store);
    rec.leave(id, result);
    rec.snapshot(`fib(${k}) returns ${result} to the call that made it.`, L.ret, { returned: id });
    return result;
  }

  const value = fib(n, null);
  rec.snapshot(
    `Done: fib(${n}) = ${value}. ${rec.counters.calls} call${rec.counters.calls === 1 ? '' : 's'} in total, ${rec.counters.memoHits} answered from the memo table.`,
    L.ret,
    { result: value }
  );
  return rec.finish();
}

export { fibValue };
