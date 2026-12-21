import { LINES } from '../../data/pseudocode.js';
import { createRecorder } from './callTree.js';

export const FACTORIAL_MAX = 10;

export function getFactorialSteps(n) {
  if (!Number.isInteger(n) || n < 0 || n > FACTORIAL_MAX) {
    throw new Error(`n must be a whole number from 0 to ${FACTORIAL_MAX}`);
  }
  const L = LINES.factorial;

  const rec = createRecorder((nodes, stack) => [
    { kind: 'stack', title: 'Call stack', frames: stack.map((id) => nodes[id].label) },
  ]);

  function fact(k, parent) {
    const id = rec.enter(`fact(${k})`, parent);

    rec.snapshot(`Call fact(${k}).`, L.start);

    if (k <= 1) {
      rec.snapshot(`Base case: ${k}! is 1, so fact(${k}) returns 1 with no further calls.`, L.base);
      rec.leave(id, 1, 'base');
      rec.snapshot(`fact(${k}) returns 1. Now the waiting calls can finish, one by one.`, L.ret, { returned: id });
      return 1;
    }

    rec.snapshot(`fact(${k}) cannot answer yet: it needs fact(${k - 1}) first, so it waits on the stack.`, L.call);
    const r = fact(k - 1, id);
    rec.snapshot(`fact(${k - 1}) returned ${r}. Now fact(${k}) = ${k} * ${r} = ${k * r}.`, L.ret);
    rec.leave(id, k * r);
    rec.snapshot(`fact(${k}) returns ${k * r}.`, L.ret, { returned: id });
    return k * r;
  }

  const value = fact(n, null);
  rec.snapshot(
    `Done: ${n}! = ${value}. The stack grew ${Math.max(n, 1)} call${Math.max(n, 1) === 1 ? '' : 's'} deep, which is why recursion costs O(n) memory.`,
    L.ret,
    { result: value }
  );
  return rec.finish();
}
