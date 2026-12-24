import { describe, it, expect } from 'vitest';
import { tokenizePseudo } from './highlight.js';
import { PSEUDOCODE } from '../data/pseudocode.js';

const types = (text) => tokenizePseudo(text).map((t) => `${t.type}:${t.text}`);

describe('pseudocode tokenizer', () => {
  it('joins back into exactly the original text for every pseudocode line', () => {
    for (const [algo, rows] of Object.entries(PSEUDOCODE)) {
      for (const [, , text] of rows) {
        const joined = tokenizePseudo(text).map((t) => t.text).join('');
        expect(joined, `${algo}: ${text}`).toBe(text);
      }
    }
  });

  it('marks keywords, function names and numbers', () => {
    expect(types('for i from 0 to n - 2:')).toEqual(
      expect.arrayContaining(['keyword:for', 'keyword:from', 'number:0', 'keyword:to', 'number:2'])
    );
    expect(types('mid = floor((low + high) / 2)')).toContain('function:floor');
    expect(types('if A[j] > A[j + 1]:')).toContain('keyword:if');
    expect(types('return -1')).toContain('keyword:return');
  });

  it('treats from and to as plain names outside a for loop', () => {
    const tokens = tokenizePseudo('hanoi(n, from, to, via):');
    expect(tokens.find((t) => t.text === 'from').type).toBe('ident');
    expect(tokens.find((t) => t.text === 'to').type).toBe('ident');
    expect(tokens.find((t) => t.text === 'hanoi').type).toBe('function');
  });

  it('recognises trailing and whole-line comments', () => {
    expect(tokenizePseudo('return -1   (not found)').at(-1)).toEqual({ type: 'comment', text: '   (not found)' });
    expect(tokenizePseudo('(each call hands its result back)')).toEqual([
      { type: 'comment', text: '(each call hands its result back)' },
    ]);
  });

  it('does not mistake a call such as merge(A, left, mid) for a comment', () => {
    expect(tokenizePseudo('merge(A, left, mid, right)').some((t) => t.type === 'comment')).toBe(false);
  });

  it('handles an empty string', () => {
    expect(tokenizePseudo('')).toEqual([]);
  });
});
