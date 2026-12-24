// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecursionPage from './RecursionPage';
import { codeLines } from '../test/codeLines';

afterEach(cleanup);

const narration = () => document.querySelector('[aria-live="polite"]').textContent;
const goToStep = (n) => fireEvent.change(screen.getByLabelText('Step'), { target: { value: String(n) } });
const lastStep = () => Number(screen.getByLabelText('Step').getAttribute('max'));
const finish = () => goToStep(lastStep());
const nodes = (container) => container.querySelectorAll('[data-call-node]');
const activeLine = () =>
  document.querySelector('[aria-current="step"]')?.textContent.replace(/\(current line\)/, '').replace(/^\d+/, '').trim();
const stackFrames = () =>
  [...document.querySelectorAll('[aria-label="Call stack, newest call at the top"] li')].map((li) => li.textContent);

describe('Recursion page: Fibonacci', () => {
  it('starts on plain fib(5), not playing, with the pseudocode', () => {
    const { container } = render(<RecursionPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Recursion');
    expect(screen.getByRole('img', { name: 'Call tree with 1 call' })).toBeTruthy();
    expect(nodes(container)).toHaveLength(1);
    expect(codeLines()).toContain('fib(n):');
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
  });

  it('builds the full call tree of 15 calls and reports the answer', () => {
    const { container } = render(<RecursionPage />);
    finish();
    expect(nodes(container)).toHaveLength(15);
    expect(narration()).toBe('Done: fib(5) = 5. The recursion made 15 calls.');
    expect(screen.getByText(/^Calls so far/).textContent).toMatch(/15$/);
  });

  it('shows repeated work: fib(2) was calculated three times', () => {
    render(<RecursionPage />);
    finish();
    const cells = screen.getByLabelText('Times each value was calculated cells').textContent;
    expect(cells).toMatch(/fib\(2\)/);
    const fib2 = [...document.querySelectorAll('[aria-label="Times each value was calculated cells"] > div')].find((d) =>
      d.textContent.includes('fib(2)')
    );
    expect(fib2.textContent).toMatch(/^3/);
  });

  it('explains each step and shows the call stack growing', () => {
    render(<RecursionPage />);
    goToStep(0);
    expect(narration()).toMatch(/Call fib\(5\)\. It needs fib\(4\) and fib\(3\)/);
    expect(stackFrames()).toEqual(['fib(5)']);
    goToStep(2);
    expect(stackFrames()).toEqual(['fib(5)', 'fib(4)']);
  });

  it('highlights the pseudocode line that matches the step', () => {
    render(<RecursionPage />);
    goToStep(0);
    expect(activeLine()).toBe('fib(n):');
    goToStep(1);
    expect(activeLine()).toBe('a = fib(n - 1)');
  });

  it('marks calls as returned with their result', () => {
    const { container } = render(<RecursionPage />);
    finish();
    const root = container.querySelector('[data-call-node="0"]');
    expect(root.getAttribute('data-status')).toBe('returned');
    expect(root.textContent).toMatch(/fib\(5\)= 5/);
    expect(container.querySelectorAll('[data-status="base"]').length).toBeGreaterThan(0);
  });

  it('memoization needs far fewer calls and shows memo hits', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    expect(codeLines()).toContain('fib(n, memo):');
    finish();
    expect(nodes(container)).toHaveLength(9);
    expect(container.querySelectorAll('[data-status="memo"]')).toHaveLength(3);
    expect(narration()).toMatch(/9 calls in total, 3 answered from the memo table/);
    expect(screen.getByLabelText('Memo table')).toBeTruthy();
  });

  it('a memo hit returns immediately without making more calls', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    const all = [];
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      all.push(narration());
    }
    expect(all.join(' | ')).toMatch(/already in the memo table, so return 1 immediately\. No new calls/);
  });

  it('offers n up to 8 for plain recursion and up to 12 with memoization', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    expect([...screen.getByLabelText('n').options].map((o) => o.value)).toEqual(
      ['0', '1', '2', '3', '4', '5', '6', '7', '8']
    );
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    expect(screen.getByLabelText('n').options).toHaveLength(13);
  });

  it('clamps n when switching back to plain recursion', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    await user.selectOptions(screen.getByLabelText('n'), '12');
    await user.selectOptions(screen.getByLabelText('Strategy'), 'naive');
    expect(screen.getByLabelText('n').value).toBe('8');
  });

  it('compares the number of calls for the chosen n', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    expect(screen.getByLabelText('Calls needed for this n').textContent).toMatch(/15 calls.*9 calls/);
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    await user.selectOptions(screen.getByLabelText('n'), '12');
    expect(screen.getByLabelText('Calls needed for this n').textContent).toMatch(/465 calls.*23 calls/);
  });

  it('every supported n draws a tree without errors', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    for (let n = 0; n <= 8; n++) {
      await user.selectOptions(screen.getByLabelText('n'), String(n));
      finish();
      const expected = n === 0 ? 1 : 2 * [0, 1, 1, 2, 3, 5, 8, 13, 21, 34][n + 1] - 1;
      expect(nodes(container)).toHaveLength(expected);
    }
  });

  it('shows the complexity of the chosen version', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    expect(screen.getAllByText('O(2^n)').length).toBeGreaterThan(0);
    await user.selectOptions(screen.getByLabelText('Strategy'), 'memo');
    expect(screen.queryAllByText('O(2^n)')).toHaveLength(0);
  });
});

describe('Recursion page: factorial', () => {
  async function openFactorial(user) {
    await user.selectOptions(screen.getByLabelText('Example'), 'factorial');
  }

  it('is a chain of calls and multiplies on the way back up', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    await openFactorial(user);
    expect(screen.queryByLabelText('Strategy')).toBeNull();
    expect(codeLines()).toContain('fact(n):');

    finish();
    expect(nodes(container)).toHaveLength(4);
    expect(narration()).toMatch(/Done: 4! = 24/);

    const all = [];
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      all.push(narration());
    }
    expect(all.join(' | ')).toMatch(/fact\(3\) returned 6\. Now fact\(4\) = 4 \* 6 = 24/);
  });

  it('the stack gets as deep as n', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await openFactorial(user);
    await user.selectOptions(screen.getByLabelText('n'), '6');
    let deepest = 0;
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      deepest = Math.max(deepest, stackFrames().length);
    }
    expect(deepest).toBe(6);
    finish();
    expect(stackFrames()).toEqual([]);
  });

  it('offers n from 0 to 10', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await openFactorial(user);
    expect(screen.getByLabelText('n').options).toHaveLength(11);
  });
});

describe('Recursion page: Tower of Hanoi', () => {
  async function openHanoi(user) {
    await user.selectOptions(screen.getByLabelText('Example'), 'hanoi');
  }
  const pegDiscs = (container, peg) =>
    [...container.querySelectorAll(`[data-peg="${peg}"] [data-disc]`)].map((el) => Number(el.getAttribute('data-disc')));

  it('starts with every disc on peg A', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    await openHanoi(user);
    expect(screen.getByRole('img', { name: 'Tower of Hanoi pegs' })).toBeTruthy();
    expect(pegDiscs(container, 'A')).toEqual([3, 2, 1]);
    expect(pegDiscs(container, 'C')).toEqual([]);
    expect(codeLines()).toContain('hanoi(n, from, to, via):');
  });

  it('solves 3 discs in 7 moves, ending on peg C', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    await openHanoi(user);
    finish();
    expect(pegDiscs(container, 'C')).toEqual([3, 2, 1]);
    expect(pegDiscs(container, 'A')).toEqual([]);
    expect(narration()).toMatch(/Solved in 7 moves, which is 2\^3 - 1/);
    expect(screen.getByText(/^Moves so far/).textContent).toMatch(/7$/);
  });

  it('explains each move and shows the recursive calls on the stack', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await openHanoi(user);
    const all = [];
    let deepest = 0;
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      all.push(narration());
      deepest = Math.max(deepest, stackFrames().length);
    }
    expect(all.join(' | ')).toMatch(/Move disc 1 from peg A to peg C\. That is move number 1/);
    expect(all.join(' | ')).toMatch(/Move disc 3 from peg A to peg C\. That is move number 4/);
    expect(deepest).toBe(3);
    expect(stackFrames()).toEqual([]); // at the last step
  });

  it('5 discs take 31 moves', async () => {
    const user = userEvent.setup();
    const { container } = render(<RecursionPage />);
    await openHanoi(user);
    await user.selectOptions(screen.getByLabelText('Number of discs'), '5');
    finish();
    expect(narration()).toMatch(/Solved in 31 moves/);
    expect(pegDiscs(container, 'C')).toEqual([5, 4, 3, 2, 1]);
  });

  it('offers 1 to 5 discs and explains why the work doubles', async () => {
    const user = userEvent.setup();
    render(<RecursionPage />);
    await openHanoi(user);
    expect([...screen.getByLabelText('Number of discs').options].map((o) => o.value)).toEqual(['1', '2', '3', '4', '5']);
    expect(screen.getByLabelText('Why it matters').textContent).toMatch(/doubles with every extra disc/);
  });
});
