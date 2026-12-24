// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SortingPage from './SortingPage';
import SearchPage from './SearchPage';
import PerformancePage from './PerformancePage';
import { codeLines } from '../test/codeLines';

afterEach(cleanup);

const narration = () => document.querySelector('[aria-live="polite"]').textContent;
const barValues = (container) =>
  [...container.querySelectorAll('[title^="Index "]')].map((el) => Number(el.getAttribute('title').split(': ')[1]));
const goToStep = (n) =>
  fireEvent.change(screen.getByLabelText('Step'), { target: { value: String(n) } });
const lastStep = () => Number(screen.getByLabelText('Step').getAttribute('max'));
const activeLine = () =>
  document.querySelector('[aria-current="step"]')?.textContent.replace(/\(current line\)/, '').replace(/^\d+/, '').trim();

async function setField(user, label, text) {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  if (text !== '') await user.type(field, text);
}

describe('new sorting algorithms on the sorting page', () => {
  async function choose(user, key) {
    await user.selectOptions(screen.getByLabelText('Algorithm'), key);
  }

  it('lists every algorithm', () => {
    render(<SortingPage />);
    const labels = [...screen.getByLabelText('Algorithm').options].map((o) => o.textContent);
    expect(labels).toEqual(
      expect.arrayContaining(['Shell Sort', 'Counting Sort', 'Radix Sort', 'Bubble Sort', 'Merge Sort'])
    );
    expect(labels).toHaveLength(8);
  });

  it('counting sort shows the counts, explains each read and compares nothing', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await choose(user, 'counting');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Counting Sort');
    expect(codeLines()).toContain('countingSort(A):');

    goToStep(1);
    expect(narration()).toMatch(/smallest value is 3 and the largest is 89, so counting sort needs 87 buckets/);
    goToStep(2);
    expect(narration()).toMatch(/Read 45 at index 0/);
    expect(screen.getByLabelText('Counts')).toBeTruthy();
    expect(screen.getByText('Reading')).toBeTruthy();
    expect(activeLine()).toBe('for each x in A:  count[x - min] = count[x - min] + 1');

    expect(screen.getByText(/^Comparisons/).textContent).toMatch(/0$/);
    expect(screen.getByText(/^Swaps/).textContent).toMatch(/0$/);
    expect(screen.getByText(/^Writes/).textContent).toMatch(/7$/);

    goToStep(lastStep());
    expect(barValues(container)).toEqual([3, 5, 12, 21, 45, 67, 89]);
    expect(narration()).toMatch(/without comparing any two elements/);
  });

  it('counting sort shows the output array while placing', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await choose(user, 'counting');
    // step 0 start, 1 range, 2-8 the seven reads, 9-15 the seven running totals, 16 the first placement
    goToStep(16);
    expect(narration()).toMatch(/Take 5 from index 6/);
    expect(screen.getByLabelText('Output array')).toBeTruthy();
    expect(screen.getByLabelText('Output array').textContent).toContain('5');
  });

  it('radix sort explains the passes and shows ten digit buckets', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await choose(user, 'radix');

    goToStep(1);
    expect(narration()).toMatch(/largest value is 89, which has 2 digits, so 2 passes/);
    goToStep(2);
    expect(narration()).toMatch(/Pass 1 of 2: sort every item by its ones digit/);
    expect(screen.getByLabelText('Digit place').textContent).toContain('ones digit (pass 1 of 2)');
    goToStep(3);
    expect(screen.getByLabelText('Digit counts cells').textContent).toMatch(/0123456789|0.*1.*2.*3.*4.*5.*6.*7.*8.*9/);
  });

  it('radix sort handles negative numbers from custom input', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await choose(user, 'radix');
    await setField(user, 'Custom array', '5, -3, 0, -8{Enter}');
    goToStep(1);
    expect(narration()).toMatch(/every key is value - -8/);
    goToStep(lastStep());
    expect(barValues(container)).toEqual([-8, -3, 0, 5]);
  });

  it('shell sort shows the current gap and compares elements that far apart', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await choose(user, 'shell');
    goToStep(1);
    expect(screen.getByLabelText('Current gap').textContent).toContain('gap = 3');
    expect(narration()).toMatch(/gap is 3/);
    goToStep(2);
    expect(narration()).toMatch(/places apart \(indexes 0 and 3\)/);
    expect(activeLine()).toBe('while j >= gap and A[j - gap] > A[j]:');
  });

  it('every new algorithm finishes with a sorted array and a highlighted closing line', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    for (const key of ['shell', 'counting', 'radix']) {
      await choose(user, key);
      goToStep(lastStep());
      expect(barValues(container)).toEqual([3, 5, 12, 21, 45, 67, 89]);
      expect(activeLine()).toBe('A is sorted');
    }
  });
});

describe('new searching algorithms on the search page', () => {
  async function setUp(user, algo, arrayText, target) {
    await setField(user, 'Custom array', `${arrayText}{Enter}`);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), algo);
    await setField(user, 'Target', String(target));
  }
  const summary = () => screen.getByLabelText('Result and explanation').textContent;

  it('lists all five searches', () => {
    render(<SearchPage />);
    const labels = [...screen.getByLabelText('Search algorithm').options].map((o) => o.textContent);
    expect(labels).toEqual([
      'Linear Search',
      'Binary Search',
      'Binary Search (recursive)',
      'Jump Search',
      'Interpolation Search',
    ]);
  });

  it.each(['jump', 'interpolation', 'binaryRecursive'])('%s refuses an unsorted array and does not change it', async (algo) => {
    const user = userEvent.setup();
    const { container } = render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), algo);
    expect(screen.getByText('This array is not sorted')).toBeTruthy();
    expect(screen.getByText('Needs a sorted array')).toBeTruthy();
    expect(narration()).toMatch(/is waiting for a sorted array/);
    expect(barValues(container)).toEqual([45, 12, 89, 3, 67, 21, 5]);
    expect(screen.queryByLabelText('Result and explanation')).toBeNull();
  });

  it('jump search skips blocks, scans one block and explains it', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await setUp(user, 'jump', '2, 5, 8, 12, 16, 23, 38, 45, 52', 23);

    expect(summary()).toMatch(/Found 23 at index 5/);
    expect(summary()).toMatch(/blocks of 3/);

    goToStep(2);
    expect(narration()).toMatch(/Check the last element of the block \(indexes 0 to 2\): 8/);
    goToStep(3);
    expect(narration()).toMatch(/cannot be in this block\. Skip all 3 elements/);
    expect(activeLine()).toBe('prev = prev + m;  if prev >= n: return -1');
    expect(screen.getByLabelText('Pseudocode').textContent).toContain('jumpSearch(A, target)');
  });

  it('jump search reports a value that is not there', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await setUp(user, 'jump', '2, 5, 8, 12, 16, 23, 38, 45, 52', 24);
    expect(summary()).toMatch(/24 is not in the array/);
  });

  it('interpolation search finds a uniform array in one probe and shows the estimate', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await setUp(user, 'interpolation', '10, 20, 30, 40, 50', 40);
    expect(summary()).toMatch(/Found 40 at index 3 after 1 comparison\./);
    expect(summary()).toMatch(/estimated the position/);
    goToStep(2); // 0 start, 1 init, 2 the probe
    expect(narration()).toMatch(/Estimate: 0 \+ floor\(\(40 - 10\) \* \(4 - 0\) \/ \(50 - 10\)\) = index 3/);
  });

  it('interpolation search explains an out-of-range target', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await setUp(user, 'interpolation', '10, 20, 30, 40, 50', 5);
    expect(summary()).toMatch(/5 is not in the array/);
    goToStep(lastStep());
    expect(narration()).toMatch(/5 is smaller than 10/);
  });

  it('recursive binary search shows the call stack growing and shrinking', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await setUp(user, 'binaryRecursive', '2, 5, 8, 12, 16, 23, 38', 38);

    expect(summary()).toMatch(/Found 38 at index 6/);
    expect(summary()).toMatch(/calls deep/);
    expect(summary()).toMatch(/O\(log n\) memory/);

    goToStep(0);
    expect(screen.getByLabelText('Call stack').textContent).toMatch(/No calls active/);
    goToStep(1);
    expect(screen.getByLabelText('Call stack').textContent).toContain('binarySearch(low=0, high=6)');
    expect(narration()).toMatch(/Call number 1/);

    let deepest = 0;
    for (let i = 0; i <= lastStep(); i++) {
      goToStep(i);
      const frames = document.querySelectorAll('[aria-label="Call stack, newest call at the top"] li');
      deepest = Math.max(deepest, frames.length);
    }
    expect(deepest).toBeGreaterThanOrEqual(3);

    goToStep(lastStep());
    expect(screen.getByLabelText('Call stack').textContent).toMatch(/No calls active/);
    expect(narration()).toMatch(/first call returns 6/);
  });

  it('"Sort a copy" works for the new algorithms too', async () => {
    const user = userEvent.setup();
    const { container } = render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'jump');
    await user.click(screen.getByRole('button', { name: 'Sort a copy and search that' }));
    expect(screen.getByLabelText('Sorted copy in use').textContent).toMatch(/Your input is unchanged: \[45, 12, 89, 3, 67, 21, 5\]/);
    expect(barValues(container)).toEqual([3, 5, 12, 21, 45, 67, 89]);
    expect(summary()).toMatch(/Found 67 at index 5/);
  });

  it('shows the complexity of the chosen algorithm', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'interpolation');
    expect(screen.getByText('O(log log n)')).toBeTruthy();
  });
});

describe('Performance lab offers the new sorts', () => {
  it('lists all eight algorithms', () => {
    render(<PerformancePage />);
    for (const name of ['Shell Sort', 'Counting Sort', 'Radix Sort', 'Bubble Sort', 'Quick Sort']) {
      expect(screen.getByLabelText(name)).toBeTruthy();
    }
  });
});
