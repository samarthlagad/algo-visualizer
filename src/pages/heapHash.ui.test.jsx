// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HeapPage from './HeapPage';
import HashTablePage from './HashTablePage';

afterEach(cleanup);

const narration = () => document.querySelector('[aria-live="polite"]').textContent;
const finish = (user) => user.click(screen.getByRole('button', { name: 'Last step' }));
const goToStep = (n) =>
  fireEvent.change(screen.getByLabelText('Step'), { target: { value: String(n) } });

async function setField(user, label, text) {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  if (text !== '') await user.type(field, text);
}

describe('Heap page', () => {
  const cells = (container) =>
    [...container.querySelectorAll('[data-heap-cell]')].map((el) => el.textContent).filter((t) => t !== '').map(Number);
  const rootChip = () => screen.getByText(/^Root \(/).textContent;

  async function insert(user, value) {
    await setField(user, 'Value', String(value));
    await user.click(screen.getByRole('button', { name: 'Insert' }));
    await finish(user);
  }

  function expectMinHeap(values) {
    values.forEach((v, i) => {
      if (i > 0) expect(values[Math.floor((i - 1) / 2)]).toBeLessThanOrEqual(v);
    });
  }

  it('starts as an empty min-heap', () => {
    render(<HeapPage />);
    expect(screen.getByRole('img', { name: 'min-heap tree with 0 items' })).toBeTruthy();
    expect(screen.getByText('Empty heap')).toBeTruthy();
  });

  it('insert sifts the value up, and the tree and array agree', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    for (const v of [5, 3, 8, 1]) await insert(user, v);
    expect(cells(container)).toEqual([1, 3, 8, 5]);
    expect(screen.getByRole('img', { name: 'min-heap tree with 4 items' })).toBeTruthy();
    expect(container.querySelectorAll('[data-heap-node]')).toHaveLength(4);
    expect(rootChip()).toMatch(/1$/);
  });

  it('explains each comparison and swap while sifting up', async () => {
    const user = userEvent.setup();
    render(<HeapPage />);
    for (const v of [5, 3, 8]) await insert(user, v);
    await setField(user, 'Value', '1');
    await user.click(screen.getByRole('button', { name: 'Insert' }));

    const all = [];
    for (let i = 0; i <= Number(screen.getByLabelText('Step').getAttribute('max')); i++) {
      goToStep(i);
      all.push(narration());
    }
    const text = all.join(' | ');
    expect(text).toMatch(/Add 1 at the end of the array \(index 3\)/);
    expect(text).toMatch(/Compare 1 with its parent 3/);
    expect(text).toMatch(/smaller than its parent, so swap them/);
  });

  it('remove root moves the last item up and sifts it down', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    for (const v of [5, 3, 8, 1]) await insert(user, v);
    await user.click(screen.getByRole('button', { name: 'Remove root' }));
    goToStep(1);
    expect(narration()).toMatch(/Remove 1.*move the last item, 5, into the root/);
    expect(screen.getByText('Removed: 1')).toBeTruthy();
    await finish(user);
    expect(cells(container)).toEqual([3, 5, 8]);
    expectMinHeap(cells(container));
  });

  it('removing from an empty heap is reported', async () => {
    const user = userEvent.setup();
    render(<HeapPage />);
    await user.click(screen.getByRole('button', { name: 'Remove root' }));
    await finish(user);
    expect(narration()).toMatch(/heap is empty/);
  });

  it('peek reads the root without changing the heap', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    for (const v of [5, 3]) await insert(user, v);
    await user.click(screen.getByRole('button', { name: 'Peek' }));
    await finish(user);
    expect(narration()).toMatch(/Peek reads it without removing it/);
    expect(cells(container)).toEqual([3, 5]);
  });

  it('heapify turns the typed array into a heap, starting from the array as typed', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    await user.click(screen.getByRole('button', { name: 'Heapify' }));
    expect(cells(container)).toEqual([9, 4, 7, 1, 8, 2, 6, 3, 5]);
    expect(narration()).toMatch(/not yet a min-heap/);
    await finish(user);
    expect(cells(container)).toHaveLength(9);
    expectMinHeap(cells(container));
    expect(rootChip()).toMatch(/1$/);
  });

  it('validates the heapify input', async () => {
    const user = userEvent.setup();
    render(<HeapPage />);
    await setField(user, 'Array to heapify', '1,,2');
    expect(screen.getByRole('button', { name: 'Heapify' }).disabled).toBe(true);
    expect(screen.getAllByRole('alert')[0].textContent).toMatch(/empty/i);
    await setField(user, 'Array to heapify', Array.from({ length: 16 }, () => 1).join(','));
    expect(screen.getAllByRole('alert')[0].textContent).toMatch(/Too many values/);
  });

  it('switching to a max-heap rebuilds the existing items with heapify', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    for (const v of [5, 3, 8, 1]) await insert(user, v);
    await user.selectOptions(screen.getByLabelText('Heap type'), 'max');
    await finish(user);
    expect(rootChip()).toMatch(/^Root \(largest\)\s*8$/);
    const values = cells(container);
    values.forEach((v, i) => {
      if (i > 0) expect(values[Math.floor((i - 1) / 2)]).toBeGreaterThanOrEqual(v);
    });
    expect(screen.getByRole('img', { name: /max-heap tree with 4 items/ })).toBeTruthy();
  });

  it('refuses a 16th item', async () => {
    const user = userEvent.setup();
    const { container } = render(<HeapPage />);
    for (let i = 0; i < 15; i++) await insert(user, i);
    expect(cells(container)).toHaveLength(15);
    await insert(user, 99);
    expect(narration()).toMatch(/heap is full/);
    expect(cells(container)).toHaveLength(15);
  });

  it('shows the index arithmetic for the node being examined', async () => {
    const user = userEvent.setup();
    render(<HeapPage />);
    for (const v of [5, 3, 8]) await insert(user, v);
    await setField(user, 'Value', '1');
    await user.click(screen.getByRole('button', { name: 'Insert' }));
    goToStep(0);
    expect(screen.getByLabelText('Index arithmetic for the current node').textContent).toMatch(/Index 3: parent 1/);
  });

  describe('priority queue view', () => {
    async function openPq(user) {
      await user.click(screen.getByRole('button', { name: 'Priority queue' }));
    }

    it('switches wording and shows a task name field', async () => {
      const user = userEvent.setup();
      render(<HeapPage />);
      await openPq(user);
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Priority queue');
      expect(screen.getByLabelText('Task name')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Enqueue' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Dequeue' })).toBeTruthy();
      expect(screen.getByLabelText('About priority queues').textContent).toMatch(/not first-in first-out/);
    });

    it('the task example serves the most urgent task first', async () => {
      const user = userEvent.setup();
      render(<HeapPage />);
      await openPq(user);
      await user.click(screen.getByRole('button', { name: 'Load task example' }));
      expect(rootChip()).toMatch(/1$/);

      await user.click(screen.getByRole('button', { name: 'Dequeue' }));
      goToStep(0);
      expect(narration()).toMatch(/1 \(Server down\)/);
      await finish(user);
      expect(rootChip()).toMatch(/2$/);

      await user.click(screen.getByRole('button', { name: 'Dequeue' }));
      await finish(user);
      expect(rootChip()).toMatch(/3$/);
    });

    it('enqueue keeps the task name with its priority', async () => {
      const user = userEvent.setup();
      const { container } = render(<HeapPage />);
      await openPq(user);
      await setField(user, 'Task name', 'Backup');
      await setField(user, 'Priority', '2');
      await user.click(screen.getByRole('button', { name: 'Enqueue' }));
      await finish(user);
      expect(container.querySelector('[data-heap-node="0"]').textContent).toMatch(/2.*Backup|Backup.*2/);
    });
  });
});

describe('Hash table page', () => {
  const bucketText = (container, i) => container.querySelector(`[data-bucket="${i}"]`).textContent;
  const slotText = (container, i) => container.querySelector(`[data-slot="${i}"]`).textContent;

  async function operate(user, name, key) {
    if (key !== undefined) await setField(user, 'Key', key);
    await user.click(screen.getByRole('button', { name }));
    await finish(user);
  }

  it('starts with seven empty buckets and an invitation to hash a key', () => {
    const { container } = render(<HashTablePage />);
    expect(container.querySelectorAll('[data-bucket]')).toHaveLength(7);
    expect(screen.getByText(/Enter a key to see how the hash function turns it/)).toBeTruthy();
  });

  it('insert hashes the key and stores it in its bucket', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    expect(bucketText(container, 1)).toContain('15');
    const working = screen.getByLabelText('Hash function working').textContent;
    expect(working).toMatch(/key\s*15.*index\s*1/);
    expect(working).toMatch(/15 mod 7 = 1/);
  });

  it('shows the character-code working for a word key', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    await operate(user, 'Insert', 'cat');
    const working = screen.getByLabelText('Hash function working').textContent;
    expect(working).toMatch(/c99\+a97\+t116/);
    expect(working).toMatch(/= 312/);
    expect(working).toMatch(/312 mod 7 = 4/);
    expect(bucketText(container, 4)).toContain('cat');
  });

  it('chaining puts colliding keys in the same bucket and reports the collision', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    await operate(user, 'Insert', '22');
    expect(bucketText(container, 1)).toMatch(/15.*22/);
    expect(screen.getByText(/Collisions this operation/).textContent).toMatch(/1$/);
    expect(narration()).toMatch(/Add "22" to the end of the chain in bucket 1/);
  });

  it('search follows the chain and reports found or missing', async () => {
    const user = userEvent.setup();
    render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    await operate(user, 'Insert', '22');
    await operate(user, 'Search', '22');
    expect(narration()).toMatch(/equal to "22"\? Yes, found it/);
    await operate(user, 'Search', '29');
    expect(narration()).toMatch(/end of the chain was reached without finding "29"/);
  });

  it('delete removes only that key from the chain', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    for (const k of ['15', '22', '29']) await operate(user, 'Insert', k);
    await operate(user, 'Delete', '22');
    expect(bucketText(container, 1)).toMatch(/15.*29/);
    expect(bucketText(container, 1)).not.toContain('22');
  });

  it('reports a duplicate and a missing delete', async () => {
    const user = userEvent.setup();
    render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    await operate(user, 'Insert', '15');
    expect(narration()).toMatch(/already in the table/);
    await operate(user, 'Delete', '99');
    expect(narration()).toMatch(/Nothing was deleted/);
  });

  it('shows the load factor', async () => {
    const user = userEvent.setup();
    render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    expect(screen.getByText(/^Load factor/).textContent).toMatch(/0\.14/);
  });

  describe('linear probing', () => {
    async function useLinear(user) {
      await user.selectOptions(screen.getByLabelText('Collision handling'), 'linear');
    }

    it('switches to a slot array', async () => {
      const user = userEvent.setup();
      const { container } = render(<HashTablePage />);
      await useLinear(user);
      expect(container.querySelectorAll('[data-slot]')).toHaveLength(7);
      expect(container.querySelectorAll('[data-bucket]')).toHaveLength(0);
    });

    it('a colliding key probes to the next slot', async () => {
      const user = userEvent.setup();
      const { container } = render(<HashTablePage />);
      await useLinear(user);
      await operate(user, 'Insert', '15');
      await operate(user, 'Insert', '22');
      expect(slotText(container, 1)).toContain('15');
      expect(slotText(container, 2)).toContain('22');
      expect(narration()).toMatch(/Slot 2 is empty, so "22" is stored here/);
    });

    it('explains the probe arithmetic with a wrap-around', async () => {
      const user = userEvent.setup();
      render(<HashTablePage />);
      await useLinear(user);
      await user.selectOptions(screen.getByLabelText('Table size'), '3');
      await operate(user, 'Insert', '2');
      await user.clear(screen.getByLabelText('Key'));
      await user.type(screen.getByLabelText('Key'), '5');
      await user.click(screen.getByRole('button', { name: 'Insert' }));
      const all = [];
      for (let i = 0; i <= Number(screen.getByLabelText('Step').getAttribute('max')); i++) {
        goToStep(i);
        all.push(narration());
      }
      expect(all.join(' | ')).toMatch(/\(2 \+ 1\) mod 3 = 0/);
    });

    it('delete leaves a tombstone and a later key is still found', async () => {
      const user = userEvent.setup();
      const { container } = render(<HashTablePage />);
      await useLinear(user);
      for (const k of ['15', '22', '29']) await operate(user, 'Insert', k);
      await operate(user, 'Delete', '22');
      expect(slotText(container, 2)).toContain('tombstone');
      expect(narration()).toMatch(/tombstone, not as empty/);
      await operate(user, 'Search', '29');
      expect(narration()).toMatch(/Slot 3 holds "29". Found it/);
    });
  });

  it('the collision example loads four keys that all hash to index 1', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    await user.click(screen.getByRole('button', { name: 'Load collision example' }));
    expect(narration()).toMatch(/hash to index 1/);
    expect(bucketText(container, 1)).toMatch(/1.*8.*15.*22/);
    expect(screen.getByText(/^Keys/).textContent).toMatch(/4$/);
  });

  it('changing the table size makes a new empty table', async () => {
    const user = userEvent.setup();
    const { container } = render(<HashTablePage />);
    await operate(user, 'Insert', '15');
    await user.selectOptions(screen.getByLabelText('Table size'), '5');
    expect(container.querySelectorAll('[data-bucket]')).toHaveLength(5);
    expect(screen.getByText(/^Keys/).textContent).toMatch(/0$/);
  });

  it('rejects invalid keys', async () => {
    const user = userEvent.setup();
    render(<HashTablePage />);
    await setField(user, 'Key', 'a b');
    expect(screen.getByRole('alert').textContent).toMatch(/letters and digits/);
    for (const name of ['Insert', 'Search', 'Delete']) {
      expect(screen.getByRole('button', { name }).disabled).toBe(true);
    }
    await setField(user, 'Key', 'abcdefghi');
    expect(screen.getByRole('alert').textContent).toMatch(/at most 8/);
  });

  it('explains collisions and both strategies', () => {
    render(<HashTablePage />);
    const text = screen.getByLabelText('About collisions').textContent;
    expect(text).toMatch(/Separate chaining/);
    expect(text).toMatch(/Linear probing/);
    expect(text).toMatch(/tombstones/);
  });
});
