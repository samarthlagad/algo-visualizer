// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SortingPage from './SortingPage';
import SearchPage from './SearchPage';

afterEach(cleanup);

const barValues = (container) =>
  [...container.querySelectorAll('[title^="Index "]')].map((el) =>
    Number(el.getAttribute('title').split(': ')[1])
  );

const arrayField = () => screen.getByLabelText('Custom array');

async function typeArray(user, text) {
  const field = arrayField();
  await user.clear(field);
  if (text) await user.type(field, text);
}

describe('Sorting page: custom input', () => {
  it('starts with the default array and a valid status', () => {
    const { container } = render(<SortingPage />);
    expect(barValues(container)).toEqual([45, 12, 89, 3, 67, 21, 5]);
    expect(screen.getByText('Valid input. 7 elements.')).toBeTruthy();
    expect(screen.getByText('Current input: Default example')).toBeTruthy();
  });

  it('shows an error and blocks "Use this array" for invalid text', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);

    await typeArray(user, '1,,2');
    expect(screen.getByRole('alert').textContent).toMatch(/empty/i);
    expect(screen.getByRole('button', { name: 'Use this array' }).disabled).toBe(true);
    expect(arrayField().getAttribute('aria-invalid')).toBe('true');

    await typeArray(user, '1, abc');
    expect(screen.getByRole('alert').textContent).toMatch(/not a whole number/);

    await typeArray(user, '');
    expect(screen.getByRole('alert').textContent).toMatch(/at least one number/i);
  });

  it('applies a valid custom array to the visualizer', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);

    await typeArray(user, '9, 4, 7, 4');
    expect(screen.getByText('Valid input. 4 elements.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Use this array' }));

    expect(barValues(container)).toEqual([9, 4, 7, 4]);
    expect(screen.getByText('Current input: Your input')).toBeTruthy();
    expect(screen.getByLabelText('Array size').getAttribute('aria-label')).toBe('Array size');
  });

  it('applies with the Enter key', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await typeArray(user, '3, 2, 1{Enter}');
    expect(barValues(container)).toEqual([3, 2, 1]);
  });

  it('does not apply on Enter while the input is invalid', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await typeArray(user, '3, x{Enter}');
    expect(barValues(container)).toEqual([45, 12, 89, 3, 67, 21, 5]);
  });

  it('shows the maximum-length error', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    const field = arrayField();
    await user.clear(field);
    await user.click(field);
    await user.paste(Array.from({ length: 51 }, () => 1).join(','));
    expect(screen.getByRole('alert').textContent).toMatch(/Too many values \(51\).*maximum is 50/);
  });

  it('reset restores the default array', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await typeArray(user, '1, 2, 3{Enter}');
    await user.click(screen.getByRole('button', { name: 'Reset to default' }));

    expect(barValues(container)).toEqual([45, 12, 89, 3, 67, 21, 5]);
    expect((arrayField()).value).toBe('45, 12, 89, 3, 67, 21, 5');
    expect(screen.getByText('Current input: Default example')).toBeTruthy();
  });

  it('has all five presets and each one changes the array', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    const presets = within(screen.getByRole('group', { name: 'Input presets' }));

    for (const label of ['Random', 'Sorted', 'Reversed', 'Nearly sorted', 'Many duplicates']) {
      expect(presets.getByRole('button', { name: label })).toBeTruthy();
    }

    await user.click(presets.getByRole('button', { name: 'Sorted' }));
    let values = barValues(container);
    expect(values).toHaveLength(7);
    expect(values).toEqual([...values].sort((a, b) => a - b));
    expect(presets.getByRole('button', { name: 'Sorted' }).getAttribute('aria-pressed')).toBe('true');

    await user.click(presets.getByRole('button', { name: 'Reversed' }));
    values = barValues(container);
    expect(values).toEqual([...values].sort((a, b) => b - a));

    await user.click(presets.getByRole('button', { name: 'Many duplicates' }));
    values = barValues(container);
    expect(new Set(values).size).toBeLessThan(values.length);

    // the text field follows the preset
    expect(arrayField().value).toBe(values.join(', '));
  });

  it('runs the existing visualization engine on custom input', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await typeArray(user, '3, 1, 2{Enter}');

    // Jump to the last step with the step slider: the array must be sorted
    const slider = screen.getByLabelText('Step');
    const last = Number(slider.getAttribute('max'));
    expect(last).toBeGreaterThan(0);
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.change(slider, { target: { value: String(last) } });
    expect(barValues(container)).toEqual([1, 2, 3]);
  });

  it('negative numbers are drawn and sorted', async () => {
    const user = userEvent.setup();
    const { container } = render(<SortingPage />);
    await typeArray(user, '5, -3, 0, -8{Enter}');
    expect(barValues(container)).toEqual([5, -3, 0, -8]);
    const bars = [...container.querySelectorAll('[title^="Index "]')];
    expect(bars.every((b) => parseFloat(b.style.height) >= 3)).toBe(true);
  });

  it('keeps the chosen algorithm when the array changes', async () => {
    const user = userEvent.setup();
    render(<SortingPage />);
    await user.selectOptions(screen.getByLabelText('Algorithm'), 'merge');
    await typeArray(user, '4, 3, 2, 1{Enter}');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Merge Sort');
  });
});

describe('Search page: custom input and target', () => {
  const summary = () => screen.getByLabelText('Result and explanation').textContent;

  it('linear search finds the default target and explains why', () => {
    render(<SearchPage />);
    expect(summary()).toMatch(/Found 67 at index 4 after 5 comparisons/);
    expect(summary()).toMatch(/Linear search looks at each position/);
  });

  it('reports an unsuccessful search and explains it', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    const target = screen.getByLabelText('Target');
    await user.clear(target);
    await user.type(target, '100');
    expect(summary()).toMatch(/100 is not in the array/);
    expect(summary()).toMatch(/all 7 positions/);
  });

  it('"Pick a value that is missing" produces a failed search', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.click(screen.getByRole('button', { name: 'Pick a value that is missing' }));
    expect(summary()).toMatch(/is not in the array/);
  });

  it('"Pick a value from the array" produces a successful search', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.click(screen.getByRole('button', { name: 'Pick a value from the array' }));
    expect(summary()).toMatch(/^Found /);
  });

  it('rejects an invalid target and hides the result', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    const target = screen.getByLabelText('Target');
    await user.clear(target);
    await user.type(target, '3.5');
    expect(screen.getByText(/Only whole numbers are allowed/)).toBeTruthy();
    expect(screen.getByText('Enter a valid target to begin the search.')).toBeTruthy();
    expect(screen.queryByLabelText('Result and explanation')).toBeNull();

    await user.clear(target);
    expect(screen.getByText('Enter a target number.')).toBeTruthy();
  });

  it('searches a custom array', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await typeArray(user, '8, 6, 7, 5{Enter}');
    const target = screen.getByLabelText('Target');
    await user.clear(target);
    await user.type(target, '7');
    expect(summary()).toMatch(/Found 7 at index 2/);
  });

  it('binary search refuses an unsorted array and does not change it', async () => {
    const user = userEvent.setup();
    const { container } = render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');

    const alert = screen.getByText('This array is not sorted');
    expect(alert).toBeTruthy();
    expect(screen.queryByLabelText('Result and explanation')).toBeNull();
    expect(barValues(container)).toEqual([45, 12, 89, 3, 67, 21, 5]); // untouched
    expect(arrayField().value).toBe('45, 12, 89, 3, 67, 21, 5');
  });

  it('"Sort a copy" searches a sorted copy and keeps the original input', async () => {
    const user = userEvent.setup();
    const { container } = render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    await user.click(screen.getByRole('button', { name: 'Sort a copy and search that' }));

    const note = screen.getByLabelText('Sorted copy in use').textContent;
    expect(note).toMatch(/\[3, 5, 12, 21, 45, 67, 89\]/);
    expect(note).toMatch(/Your input is unchanged: \[45, 12, 89, 3, 67, 21, 5\]/);

    expect(barValues(container)).toEqual([3, 5, 12, 21, 45, 67, 89]);
    expect(arrayField().value).toBe('45, 12, 89, 3, 67, 21, 5'); // original text kept
    expect(summary()).toMatch(/Found 67 at index 5/);

    await user.click(screen.getByRole('button', { name: 'Stop using a sorted copy' }));
    expect(screen.getByText('This array is not sorted')).toBeTruthy();
  });

  it('binary search works directly on an already sorted array, with no warning', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    await typeArray(user, '2, 5, 8, 12, 16, 23, 38{Enter}');

    expect(screen.queryByText('This array is not sorted')).toBeNull();
    const target = screen.getByLabelText('Target');
    await user.clear(target);
    await user.type(target, '6');
    expect(summary()).toMatch(/6 is not in the array/);
    expect(summary()).toMatch(/between 5 and 8/);
  });

  it('the Sorted preset makes binary search available', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    expect(screen.getByText('This array is not sorted')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Sorted' }));
    expect(screen.queryByText('This array is not sorted')).toBeNull();
  });

  it('"Use linear search instead" leaves the warning', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await user.selectOptions(screen.getByLabelText('Search algorithm'), 'binary');
    await user.click(screen.getByRole('button', { name: 'Use linear search instead' }));
    expect(screen.queryByText('This array is not sorted')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Linear Search');
  });

  it('validates the array field on the search page too', async () => {
    const user = userEvent.setup();
    render(<SearchPage />);
    await typeArray(user, '1, 2,, 4');
    expect(screen.getAllByRole('alert')[0].textContent).toMatch(/empty/i);
  });
});
