import { LINES } from '../../data/pseudocode.js';

export const HANOI_MAX_DISCS = 5;
const PEGS = ['A', 'B', 'C'];

/** Peg contents are listed from the bottom up, so the last disc is the top one. */
export function getHanoiSteps(discs) {
  if (!Number.isInteger(discs) || discs < 1 || discs > HANOI_MAX_DISCS) {
    throw new Error(`discs must be a whole number from 1 to ${HANOI_MAX_DISCS}`);
  }
  const L = LINES.hanoi;

  const pegs = { A: Array.from({ length: discs }, (_, i) => discs - i), B: [], C: [] };
  const frames = [];
  const steps = [];
  let moves = 0;
  let calls = 0;

  const snap = (message, line, extra = {}) =>
    steps.push({
      pegs: { A: [...pegs.A], B: [...pegs.B], C: [...pegs.C] },
      discs,
      moves,
      calls,
      moving: null,
      line,
      message,
      aux: [{ kind: 'stack', title: 'Call stack', frames: [...frames] }],
      ...extra,
    });

  const move = (disc, from, to, line) => {
    const top = pegs[from].pop();
    if (top !== disc) throw new Error('Internal error: wrong disc on top');
    pegs[to].push(disc);
    moves += 1;
    snap(`Move disc ${disc} from peg ${from} to peg ${to}. That is move number ${moves}.`, line, {
      moving: { disc, from, to },
    });
  };

  function hanoi(n, from, to, via) {
    calls += 1;
    frames.push(`hanoi(${n}, ${from}, ${to}, ${via})`);

    if (n === 1) {
      snap(`Call hanoi(1, ${from}, ${to}, ${via}). One disc is a base case: just move it.`, L.base);
      move(1, from, to, L.base);
    } else {
      snap(
        `Call hanoi(${n}, ${from}, ${to}, ${via}). To move ${n} discs, first move the ${n - 1} above the largest out of the way, onto peg ${via}.`,
        L.first
      );
      hanoi(n - 1, from, via, to);
      move(n, from, to, L.move);
      snap(`Disc ${n} is in place. Now move the ${n - 1} discs from peg ${via} on top of it, onto peg ${to}.`, L.second);
      hanoi(n - 1, via, to, from);
    }

    frames.pop();
    snap(`hanoi(${n}, ${from}, ${to}, ${via}) is finished and returns.`, L.start);
  }

  snap(`${discs} disc${discs === 1 ? '' : 's'} on peg A. Goal: move them all to peg C, one at a time, never putting a larger disc on a smaller one.`, L.start);
  hanoi(discs, 'A', 'C', 'B');
  snap(`Solved in ${moves} moves, which is 2^${discs} - 1. The recursion made ${calls} calls.`, L.start);
  return steps;
}

export { PEGS };
export const hanoiMoveCount = (discs) => 2 ** discs - 1;
