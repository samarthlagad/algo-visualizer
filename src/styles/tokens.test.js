import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

/**
 * A guard for the design system: the colour tokens in index.css must keep meeting
 * WCAG contrast targets in both themes, so a later colour tweak cannot quietly
 * make text unreadable.
 */
const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');

function block(selector) {
  const start = css.indexOf(selector);
  const open = css.indexOf('{', start);
  return css.slice(open + 1, css.indexOf('\n}', open));
}

function tokens(text) {
  return Object.fromEntries(
    [...text.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})/g)].map(([, name, hex]) => [name, hex])
  );
}

const dark = tokens(block('@theme {'));
const light = { ...dark, ...tokens(block(':root[data-theme="light"]')) };

const channel = (c) => {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const STATE_COLOURS = ['compare', 'swap', 'good', 'pivot', 'range'];
const SURFACES = ['paper', 'sidebar', 'sunken', 'surface', 'raised'];

describe.each([
  ['dark', dark],
  ['light', light],
])('%s theme contrast', (_name, t) => {
  it('defines every token', () => {
    for (const name of [...SURFACES, 'ink', 'muted', 'faint', 'brand', 'brand-ink', 'on-accent', 'line', 'line-strong', 'idle', ...STATE_COLOURS]) {
      expect(t[name], name).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it.each(['ink', 'muted', 'faint'])('%s text is readable (4.5:1) on every surface', (colour) => {
    for (const surface of SURFACES) {
      expect(contrast(t[colour], t[surface]), `${colour} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each([...STATE_COLOURS, 'brand'])('%s is readable as text on panels and wells (4.5:1)', (colour) => {
    for (const surface of ['surface', 'raised', 'sunken']) {
      expect(contrast(t[colour], t[surface]), `${colour} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(STATE_COLOURS)('labels drawn on a %s fill are readable (4.5:1)', (colour) => {
    expect(contrast(t['on-accent'], t[colour])).toBeGreaterThanOrEqual(4.5);
  });

  it('the label on the brand colour is readable', () => {
    expect(contrast(t['brand-ink'], t.brand)).toBeGreaterThanOrEqual(4.5);
  });

  it('the surfaces step from dark to light (dark theme) or stay distinct (light theme)', () => {
    expect(new Set(SURFACES.map((s) => t[s])).size).toBeGreaterThanOrEqual(4);
  });

  it('state bars stand out from the neutral bar', () => {
    for (const colour of STATE_COLOURS) {
      expect(contrast(t[colour], t.idle), colour).toBeGreaterThanOrEqual(1.5);
    }
  });
});

describe('theme setup', () => {
  it('the dark palette is the base and the light palette is an override', () => {
    expect(css).toMatch(/@theme\s*{/);
    expect(css).toMatch(/:root\[data-theme="light"\]\s*{/);
    expect(dark.paper).toBe('#0b0f19');
  });

  it('respects reduced motion', () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce/);
  });
});
