// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SortingPage from './SortingPage';
import SearchPage from './SearchPage';
import { codeLines } from '../test/codeLines';

afterEach(cleanup);

const activeLine = () => {
  const el = document.querySelector('[aria-current="step"]');
  return el ? el.textContent.replace(/\(current line\)/, '').replace(/^\d+/, '').trim() : null;
};

const goToStep = (n) =>
  fireEvent.change(screen.getByLabelText('Step'), { target: { value: String(n) } });

describe('code synchronization on the sorting page', () => {
  it('shows the pseudocode and highlights the header line first', () => {
    render(<SortingPage />);
    expect(screen.getByLabelText('Pseudocode')).toBeTruthy();
    expect(activeLine()).toBe('bubbleSort(A):');
  });

  it('moves the highlight to the compare line, then the swap line', () => {
    render(<SortingPage />);
    goToStep(1); // first comparison: 45 vs 12
    expect(activeLine()).toBe('if A[j] > A[j + 1]:');
    goToStep(2); // 45 > 12, so they swap
    expect(activeLine()).toBe('swap A[j] and A[j + 1]');
  });

  it('highlights exactly one line at every step', () => {
    render(<SortingPage />);
    const last = Number(screen.getByLabelText('Step').getAttribute('max'));
    for (let i = 0; i <= last; i++) {
      goToStep(i);
      expect(document.querySelectorAll('[aria-current="step"]')).toHaveLength(1);
    }
  });

  it('ends on a closing line', () => {
    render(<SortingPage />);
    goToStep(Number(screen.getByLabelText('Step').getAttribute('max')));
    expect(['A is sorted', 'if not swapped: stop']).toContain(activeLine());
  });

  it('switches to the pseudocode of the chosen algorithm', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await user.selectOptions(screen.getByLabelText('Algorithm'), 'quick');
    expect(codeLines()).toContain('p = partition(A, low, high)');
    goToStep(2);
    expect(activeLine()).toBe('if A[j] < pivot:');
  });

  it('works on custom input', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await user.selectOptions(screen.getByLabelText('Algorithm'), 'selection');
    const field = screen.getByLabelText('Custom array');
    await user.clear(field);
    await user.type(field, '3, 1, 2{Enter}');
    goToStep(1);
    expect(activeLine()).toBe('if A[j] < A[min]:');
  });
});

describe('code synchronization on the search page', () => {
  it('highlights the loop of linear search as it checks each element', () => {
    render(<SearchPage />);
    expect(activeLine()).toBe('linearSearch(A, target):');
    goToStep(1);
    expect(activeLine()).toBe('if A[i] == target:');
    goToStep(Number(screen.getByLabelText('Step').getAttribute('max')));
    expect(activeLine()).toBe('return i');
  });

  it('highlights nothing while binary search is blocked on an unsorted array', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    expect(screen.getByLabelText('Pseudocode')).toBeTruthy();
    expect(document.querySelectorAll('[aria-current="step"]')).toHaveLength(0);
  });

  it('binary search highlights the branch it takes', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    await user.click(screen.getByRole('button', { name: 'Sorted' }));
    const target = screen.getByLabelText('Target');
    await user.clear(target);
    await user.type(target, '9999'.slice(0, 3)); // 999 is larger than any preset value
    goToStep(1);
    expect(activeLine()).toBe('mid = (low + high) / 2');
    goToStep(2);
    expect(activeLine()).toBe('else if A[mid] < target: low = mid + 1');
  });
});

describe('playback controls', () => {
  it('jump buttons go to the first and last step', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    const slider = screen.getByLabelText('Step');
    const last = Number(slider.getAttribute('max'));

    await user.click(screen.getByRole('button', { name: 'Last step' }));
    expect(Number(slider.value)).toBe(last);
    await user.click(screen.getByRole('button', { name: 'First step' }));
    expect(Number(slider.value)).toBe(0);
  });

  it('Home, End and arrow keys control playback', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    const slider = screen.getByLabelText('Step');
    const last = Number(slider.getAttribute('max'));

    await user.keyboard('{End}');
    expect(Number(slider.value)).toBe(last);
    await user.keyboard('{Home}');
    expect(Number(slider.value)).toBe(0);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(Number(slider.value)).toBe(2);
    await user.keyboard('{ArrowLeft}');
    expect(Number(slider.value)).toBe(1);
  });

  it('keyboard shortcuts are ignored while typing in the array field', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    const slider = screen.getByLabelText('Step');
    await user.click(screen.getByLabelText('Custom array'));
    await user.keyboard('{End}{ArrowRight}');
    expect(Number(slider.value)).toBe(0);
  });

  it('the loop button toggles and the L key toggles it too', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    const loop = screen.getByRole('button', { name: 'Loop' });
    expect(loop.getAttribute('aria-pressed')).toBe('false');
    await user.click(loop);
    expect(loop.getAttribute('aria-pressed')).toBe('true');
    await user.click(document.body);
    await user.keyboard('l');
    expect(loop.getAttribute('aria-pressed')).toBe('false');
  });

  it('shows the playback speed as a multiple of normal', () => {
    render(<SortingPage />);
    expect(screen.getByText('1.0x')).toBeTruthy();
  });
});
