// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

afterEach(cleanup);
beforeEach(() => {
  window.location.hash = '';
  localStorage.clear();
});

// [sidebar label, page heading, route id]
const NAV = [
  ['Sorting', 'Bubble Sort', 'sorting'],
  ['Searching', 'Linear Search', 'searching'],
  ['Recursion', 'Recursion', 'recursion'],
  ['Array operations', 'Array operations', 'arrays'],
  ['Stack & queue', 'Stack (LIFO)', 'structures'],
  ['Circular queue', 'Circular queue', 'circularQueue'],
  ['Linked list', 'Singly Linked List', 'linkedList'],
  ['Doubly linked list', 'Doubly linked list', 'doublyLinkedList'],
  ['Binary search tree', 'Binary search tree', 'bst'],
  ['Heap & priority queue', 'Heap', 'heap'],
  ['Hash table', 'Hash table', 'hashTable'],
  ['Graph editor', 'Graph editor', 'graph'],
  ['Performance lab', 'Performance lab', 'performance'],
];

const nav = () => screen.getByRole('navigation', { name: 'Visualizers' });

describe('application shell', () => {
  it('lists every section in the sidebar, grouped, with an icon each', () => {
    render(<App />);
    const buttons = within(nav()).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(NAV.map(([label]) => label));
    buttons.forEach((b) => expect(b.querySelector('svg')).not.toBeNull());
    for (const group of ['Algorithms', 'Data structures', 'Graphs', 'Experiments']) {
      expect(within(nav()).getByText(group)).toBeTruthy();
    }
  });

  it('opens on Sorting with that item marked as the current page', async () => {
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Bubble Sort' })).toBeTruthy();
    const current = within(nav()).getByRole('button', { name: 'Sorting' });
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(within(nav()).getAllByRole('button').filter((b) => b.getAttribute('aria-current')).length).toBe(1);
  });

  it.each(NAV)('opens %s without an error', async (label, title, id) => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(nav()).getByRole('button', { name: label }));
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeTruthy();
    expect(screen.queryByText('This page hit an error')).toBeNull();
    expect(within(nav()).getByRole('button', { name: label }).getAttribute('aria-current')).toBe('page');
    expect(window.location.hash).toBe(`#${id}`);
  });

  it('starts on the section named in the URL', async () => {
    window.location.hash = '#heap';
    render(<App />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Heap' })).toBeTruthy();
  });

  it('is dark by default and switches to light and back, remembering the choice', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');

    const group = screen.getAllByRole('group', { name: 'Theme' })[0];
    await user.click(within(group).getByRole('button', { name: 'Light' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(within(group).getByRole('button', { name: 'Light' }).getAttribute('aria-pressed')).toBe('true');

    await user.click(within(group).getByRole('button', { name: 'Dark' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('restores a saved light theme', () => {
    localStorage.setItem('theme', 'light');
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('lists the keyboard shortcuts', () => {
    render(<App />);
    const list = screen.getAllByLabelText('Keyboard shortcuts')[0];
    expect(list.textContent).toMatch(/Space.*play or pause/);
  });

  it('on a small screen the menu opens a drawer, which closes on selection and on Escape', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const dialog = screen.getByRole('dialog', { name: 'Navigation' });
    await user.click(within(dialog).getByRole('button', { name: 'Hash table' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByRole('heading', { level: 1, name: 'Hash table' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('the top bar names the current section', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(nav()).getByRole('button', { name: 'Circular queue' }));
    await screen.findByRole('heading', { level: 1, name: 'Circular queue' });
    expect(screen.getAllByText('Circular queue').length).toBeGreaterThan(1);
  });
});
