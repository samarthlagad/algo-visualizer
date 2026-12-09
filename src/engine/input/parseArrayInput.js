/**
 * Parsing and validation for user-typed arrays and targets.
 * Pure functions, no React, so they can be tested on their own.
 */

export const INPUT_LIMITS = Object.freeze({ min: -999, max: 999 });

export const SORTING_MAX_LENGTH = 50;
export const SEARCH_MAX_LENGTH = 30;

const WHOLE_NUMBER = /^[+-]?\d+$/;
const DECIMAL_NUMBER = /^[+-]?(\d+\.\d*|\.\d+)$/;

const outOfRange = (text) =>
  `"${text}" is out of range. Use whole numbers from ${INPUT_LIMITS.min} to ${INPUT_LIMITS.max}.`;

/** Returns { ok: true, value } or { ok: false, error } for a single token. */
function parseWholeNumber(raw) {
  const token = raw.trim();

  if (WHOLE_NUMBER.test(token)) {
    const value = Number(token);
    if (value < INPUT_LIMITS.min || value > INPUT_LIMITS.max) {
      return { ok: false, error: outOfRange(token) };
    }
    return { ok: true, value: value === 0 ? 0 : value }; // turns -0 into 0
  }
  if (DECIMAL_NUMBER.test(token)) {
    return { ok: false, error: `Only whole numbers are allowed ("${token}" has a decimal point).` };
  }
  if (/^\S+\s+\S+/.test(token)) {
    return { ok: false, error: `Separate numbers with commas ("${token}" has a space between values).` };
  }
  return { ok: false, error: `"${token}" is not a whole number.` };
}

/**
 * Parses text like "45, 12, 89" (an optional surrounding [ ] is allowed).
 * Returns { ok: true, values, count } or { ok: false, error, count }.
 */
export function parseArrayInput(text, { maxLength = SORTING_MAX_LENGTH } = {}) {
  let body = String(text ?? '').trim();

  if (body.startsWith('[') && body.endsWith(']')) body = body.slice(1, -1).trim();

  if (body === '') {
    return { ok: false, count: 0, error: 'Enter at least one number, separated by commas.' };
  }

  const tokens = body.split(',');

  if (tokens.length > maxLength) {
    return {
      ok: false,
      count: tokens.length,
      error: `Too many values (${tokens.length}). The maximum is ${maxLength}.`,
    };
  }

  const values = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].trim() === '') {
      return {
        ok: false,
        count: tokens.length,
        error: `Value ${i + 1} is empty. Check for a double comma or a comma at the start or end.`,
      };
    }
    const parsed = parseWholeNumber(tokens[i]);
    if (!parsed.ok) {
      return { ok: false, count: tokens.length, error: `Value ${i + 1}: ${parsed.error}` };
    }
    values.push(parsed.value);
  }

  return { ok: true, values, count: values.length };
}

/** Parses the search target field. Returns { ok: true, value } or { ok: false, error }. */
export function parseTargetInput(text) {
  const token = String(text ?? '').trim();
  if (token === '') return { ok: false, error: 'Enter a target number.' };
  return parseWholeNumber(token);
}

export function isSortedAscending(values) {
  for (let i = 1; i < values.length; i++) if (values[i - 1] > values[i]) return false;
  return true;
}

export function sortedCopy(values) {
  return [...values].sort((a, b) => a - b);
}
