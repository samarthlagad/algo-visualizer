// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CircularQueuePage from './CircularQueuePage';
import DoublyLinkedListPage from './DoublyLinkedListPage';
import ArrayOperationsPage from './ArrayOperationsPage';

afterEach(cleanup);

const narration = () => document.querySelector('[aria-live="polite"]').textContent;
const finish = (user) => user.click(screen.getByRole('button', { name: 'Last step' }));
const goToStep = (n) =>
  fireEvent.change(screen.getByLabelText('Step'), { target: { value: String(n) } });
const lastStep = () => Number(screen.getByLabelText('Step').getAttribute('max'));

async function setField(user, label, text) {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  if (text !== '') await user.type(field, text);
}

describe('Circular queue page', () => {
  const arrayView = () => screen.getByRole('group', { name: 'Array view of the circular queue' }).textContent;

  async function enqueue(user, value) {
    await setField(user, 'Value to enqueue', String(value));
    await user.click(screen.getByRole('button', { name: 'Enqueue' }));
    await finish(user);
  }

  it('starts as an empty ring', () => {
    render(<CircularQueuePage />);
    expect(screen.getByRole('img', { name: 'Circular queue with 6 slots, 0 used' })).toBeTruthy();
    expect(screen.getByText('Empty: size = 0 is true')).toBeTruthy();
    expect(screen.getByText('Full: size = capacity is false')).toBeTruthy();
  });

  it('enqueue stores values at the rear and moves the rear pointer', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await enqueue(user, 11);
    await enqueue(user, 22);
    expect(arrayView()).toContain('11');
    expect(arrayView()).toContain('22');
    expect(screen.getByText('size 2 of 6')).toBeTruthy();
    expect(screen.getByText('rear =').textContent).toBe('rear = 1');
    expect(screen.getByText('front =').textContent).toBe('front = 0');
  });

  it('dequeue removes the oldest value and moves the front pointer', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await enqueue(user, 11);
    await enqueue(user, 22);
    await user.click(screen.getByRole('button', { name: 'Dequeue' }));
    await finish(user);
    expect(arrayView()).not.toContain('11');
    expect(arrayView()).toContain('22');
    expect(screen.getByText('front =').textContent).toBe('front = 1');
  });

  it('reports underflow on an empty queue', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await user.click(screen.getByRole('button', { name: 'Dequeue' }));
    await finish(user);
    expect(narration()).toMatch(/Queue is empty \(underflow\)/);
  });

  it('reports overflow and the full condition', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await user.selectOptions(screen.getByLabelText('Capacity'), '3');
    for (const v of [1, 2, 3]) await enqueue(user, v);
    expect(screen.getByText('Full: size = capacity is true')).toBeTruthy();

    await enqueue(user, 4);
    expect(narration()).toMatch(/Queue is full \(overflow\)/);
    expect(arrayView()).not.toContain('4');
  });

  it('the wrap-around example shows the rear pointer wrapping to slot 0', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await user.click(screen.getByRole('button', { name: 'Load wrap-around example' }));

    expect(screen.getByText('front =').textContent).toBe('front = 2');
    expect(screen.getByText('rear =').textContent).toBe('rear = 4');
    // the explanatory note about a queue that never wraps
    expect(screen.getByText(/would already report/).textContent).toMatch(/2.*free slots/);

    await setField(user, 'Value to enqueue', '66');
    await user.click(screen.getByRole('button', { name: 'Enqueue' }));
    goToStep(1);
    expect(narration()).toMatch(/\(4 \+ 1\) mod 5 = 0.*wrapped around/);
    await finish(user);
    expect(screen.getByText('rear =').textContent).toBe('rear = 0');
    expect(arrayView()).toContain('66');
  });

  it('changing capacity makes a new empty queue', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await enqueue(user, 5);
    await user.selectOptions(screen.getByLabelText('Capacity'), '8');
    expect(screen.getByRole('img', { name: 'Circular queue with 8 slots, 0 used' })).toBeTruthy();
  });

  it('rejects an invalid value', async () => {
    const user = userEvent.setup();
    render(<CircularQueuePage />);
    await setField(user, 'Value to enqueue', 'abc');
    expect(screen.getByRole('alert').textContent).toMatch(/not a whole number/);
    expect(screen.getByRole('button', { name: 'Enqueue' }).disabled).toBe(true);
  });

  it('explains why circular queues are useful', () => {
    render(<CircularQueuePage />);
    expect(screen.getByLabelText('Why circular queues are useful').textContent).toMatch(/mod capacity/);
  });
});

describe('Doubly linked list page', () => {
  const nodeCount = (container) => container.querySelectorAll('[data-node]').length;
  const forwardText = () => screen.getByText('Forward (follow next):').parentElement.textContent;
  const backwardText = () => screen.getByText('Backward (follow prev):').parentElement.textContent;

  async function run(user, operation, { value, position } = {}) {
    await user.selectOptions(screen.getByLabelText('Operation'), operation);
    if (value !== undefined) await setField(user, 'Value', String(value));
    if (position !== undefined) await setField(user, 'Position', String(position));
    await user.click(screen.getByRole('button', { name: 'Run' }));
    await finish(user);
  }

  it('starts with the sample list in both directions', () => {
    const { container } = render(<DoublyLinkedListPage />);
    expect(nodeCount(container)).toBe(3);
    expect(forwardText()).toContain('10 → 20 → 30');
    expect(backwardText()).toContain('30 → 20 → 10');
  });

  it('inserts at a position and keeps both directions consistent', async () => {
    const user = userEvent.setup();
    const { container } = render(<DoublyLinkedListPage />);
    await run(user, 'insertAt', { value: 25, position: 1 });
    expect(nodeCount(container)).toBe(4);
    expect(forwardText()).toContain('10 → 25 → 20 → 30');
    expect(backwardText()).toContain('30 → 20 → 25 → 10');
  });

  it('inserts at the head and the tail', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await run(user, 'insertHead', { value: 5 });
    await run(user, 'insertTail', { value: 99 });
    expect(forwardText()).toContain('5 → 10 → 20 → 30 → 99');
    expect(backwardText()).toContain('99 → 30 → 20 → 10 → 5');
  });

  it('shows each pointer assignment as its own step', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'insertAt');
    await setField(user, 'Value', '25');
    await setField(user, 'Position', '1');
    await user.click(screen.getByRole('button', { name: 'Run' }));

    const messages = [];
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      messages.push(narration());
    }
    const text = messages.join(' | ');
    expect(text).toMatch(/Set new\.prev/);
    expect(text).toMatch(/Set new\.next/);
    expect(text).toMatch(/previous node's next/);
    expect(text).toMatch(/displaced node's prev/);
  });

  it('deletes by value and by position', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await run(user, 'deleteValue', { value: 20 });
    expect(forwardText()).toContain('10 → 30');
    await run(user, 'deleteAt', { position: 0 });
    expect(forwardText()).toContain('30');
    expect(backwardText()).toContain('30');
  });

  it('reports a value that is not in the list and leaves it unchanged', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await run(user, 'deleteValue', { value: 99 });
    expect(narration()).toMatch(/Reached null without finding 99/);
    expect(forwardText()).toContain('10 → 20 → 30');
  });

  it('traverses backward', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await run(user, 'backward');
    expect(narration()).toMatch(/backward traversal visited 3 nodes \(30, 20, 10\)/);
  });

  it('an emptied list rejects delete and shows null head and tail', async () => {
    const user = userEvent.setup();
    const { container } = render(<DoublyLinkedListPage />);
    await user.click(screen.getByRole('button', { name: 'Empty list' }));
    expect(nodeCount(container)).toBe(0);
    expect(screen.getByText('Empty list: head and tail are both null')).toBeTruthy();
    await run(user, 'deleteAt', { position: 0 });
    expect(narration()).toMatch(/list is empty/);
  });

  it('rejects an out-of-range position with a message', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await run(user, 'insertAt', { value: 1, position: 9 });
    expect(narration()).toMatch(/Position 9 is out of range/);
  });

  it('validates the inputs', async () => {
    const user = userEvent.setup();
    render(<DoublyLinkedListPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'insertAt');
    await setField(user, 'Position', 'x');
    expect(screen.getByRole('alert').textContent).toMatch(/Position/);
    expect(screen.getByRole('button', { name: 'Run' }).disabled).toBe(true);
  });

  it('draws head and tail pointers', () => {
    render(<DoublyLinkedListPage />);
    expect(screen.getByLabelText('head pointer')).toBeTruthy();
    expect(screen.getByLabelText('tail pointer')).toBeTruthy();
  });
});

describe('Array operations page', () => {
  const cells = (container) =>
    [...container.querySelectorAll('[data-cell]')].map((el) => el.textContent).filter((t) => t !== '');

  async function run(user, operation, { index, value } = {}) {
    await user.selectOptions(screen.getByLabelText('Operation'), operation);
    if (index !== undefined) await setField(user, 'Index', String(index));
    if (value !== undefined) await setField(user, /Value|Target/, String(value));
    await user.click(screen.getByRole('button', { name: 'Run' }));
    await finish(user);
  }

  it('starts with the sample array in a fixed block', () => {
    const { container } = render(<ArrayOperationsPage />);
    expect(cells(container)).toEqual(['12', '7', '25', '3', '18']);
    expect(screen.getByText('length 5 of capacity 12')).toBeTruthy();
  });

  it('insert shifts the elements after the index to the right', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await run(user, 'insert', { index: 1, value: 99 });
    expect(cells(container)).toEqual(['12', '99', '7', '25', '3', '18']);
    expect(screen.getByText('Elements shifted so far').parentElement.textContent).toMatch(/4/);
  });

  it('shows the element being copied while shifting', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'insert');
    await setField(user, 'Index', '0');
    await setField(user, 'Value', '1');
    await user.click(screen.getByRole('button', { name: 'Run' }));
    goToStep(1); // the first copy is 18, from index 4 to index 5
    expect(narration()).toMatch(/Copy 18 from index 4 to index 5/);
    expect(container.querySelector('[data-cell="4"]').className).toMatch(/border-range/);
    expect(container.querySelector('[data-cell="5"]').className).toMatch(/border-good/);
  });

  it('delete shifts the elements after the index to the left', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await run(user, 'delete', { index: 0 });
    expect(cells(container)).toEqual(['7', '25', '3', '18']);
  });

  it('update changes one cell with no shifting', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await run(user, 'update', { index: 2, value: 50 });
    expect(cells(container)).toEqual(['12', '7', '50', '3', '18']);
    expect(screen.getByText('Elements shifted so far').parentElement.textContent).toMatch(/0/);
  });

  it('traversal visits every element', async () => {
    const user = userEvent.setup();
    render(<ArrayOperationsPage />);
    await run(user, 'traverse');
    expect(narration()).toMatch(/visiting 5 elements: 12, 7, 25, 3, 18|after visiting 5 elements/);
  });

  it('an out-of-range index is reported and nothing changes', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await run(user, 'insert', { index: 9, value: 1 });
    expect(narration()).toMatch(/out of range/);
    expect(cells(container)).toEqual(['12', '7', '25', '3', '18']);
  });

  it('linear search works on any order and shows its pseudocode', async () => {
    const user = userEvent.setup();
    render(<ArrayOperationsPage />);
    await run(user, 'linear', { value: 25 });
    expect(narration()).toBe('Found 25 at index 2.');
    expect(screen.getByLabelText('Pseudocode')).toBeTruthy();
  });

  it('linear search reports a missing value', async () => {
    const user = userEvent.setup();
    render(<ArrayOperationsPage />);
    await run(user, 'linear', { value: 77 });
    expect(narration()).toBe('77 is not in the array.');
  });

  it('binary search refuses an unsorted array and only sorts when asked', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'binary');

    expect(screen.getByText('Binary search needs a sorted array')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Run' }).disabled).toBe(true);
    expect(cells(container)).toEqual(['12', '7', '25', '3', '18']); // untouched

    await user.click(screen.getByRole('button', { name: 'Sort the array' }));
    expect(cells(container)).toEqual(['3', '7', '12', '18', '25']);
    expect(screen.queryByText('Binary search needs a sorted array')).toBeNull();

    await setField(user, 'Target', '18');
    await user.click(screen.getByRole('button', { name: 'Run' }));
    await finish(user);
    expect(narration()).toBe('Found 18 at index 3.');
  });

  it('binary search explains each discarded half', async () => {
    const user = userEvent.setup();
    render(<ArrayOperationsPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'binary');
    await user.click(screen.getByRole('button', { name: 'Sort the array' }));
    await setField(user, 'Target', '25');
    await user.click(screen.getByRole('button', { name: 'Run' }));

    const all = [];
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      all.push(narration());
    }
    expect(all.join(' | ')).toMatch(/is smaller than 25, so 25 can only be to the right\. Discard the left half/);
  });

  it('"Use linear search instead" switches the operation', async () => {
    const user = userEvent.setup();
    render(<ArrayOperationsPage />);
    await user.selectOptions(screen.getByLabelText('Operation'), 'binary');
    await user.click(screen.getByRole('button', { name: 'Use linear search instead' }));
    expect(screen.getByLabelText('Operation').value).toBe('linear');
    expect(screen.queryByText('Binary search needs a sorted array')).toBeNull();
  });

  it('fills the array until it is full and then rejects another insert', async () => {
    const user = userEvent.setup();
    const { container } = render(<ArrayOperationsPage />);
    for (let i = 0; i < 7; i++) await run(user, 'insert', { index: 0, value: i });
    expect(cells(container)).toHaveLength(12);
    await run(user, 'insert', { index: 0, value: 99 });
    expect(narration()).toMatch(/array is full/);
    expect(cells(container)).toHaveLength(12);
  });
});
