/**
 * Splits one line of pseudocode into coloured tokens. The tokens always join
 * back into exactly the original text, so highlighting never changes what a
 * screen reader or a test sees.
 *
 * type: 'keyword' | 'function' | 'number' | 'comment' | 'op' | 'ident' | 'space'
 */
const KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'return', 'stop', 'break',
  'down', 'each', 'and', 'or', 'not', 'swap', 'copy', 'move', 'is', 'in',
]);
const LOOP_WORDS = new Set(['from', 'to']); // keywords only in "for i from 0 to n"

export function tokenizePseudo(text) {
  if (/^\(.*\)$/.test(text)) return [{ type: 'comment', text }];

  let code = text;
  let comment = '';
  const trailing = text.match(/^(.*\S)(\s{2,}\(.*\))$/);
  if (trailing) {
    code = trailing[1];
    comment = trailing[2];
  }

  const isLoopLine = /^\s*for\b/.test(code);
  const tokens = [];
  const push = (type, value) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === type && (type === 'op' || type === 'space')) last.text += value;
    else tokens.push({ type, text: value });
  };

  const pattern = /([A-Za-z_][A-Za-z0-9_]*)|(\d+)|(\s+)|([^\sA-Za-z0-9_])/g;
  let match;
  while ((match = pattern.exec(code)) !== null) {
    const [value, word, number, space] = match;
    if (word) {
      const isCall = code[match.index + word.length] === '(';
      if (isCall) push('function', value);
      else if (KEYWORDS.has(word) || (isLoopLine && LOOP_WORDS.has(word))) push('keyword', value);
      else push('ident', value);
    } else if (number) push('number', value);
    else if (space) push('space', value);
    else push('op', value);
  }

  if (comment) tokens.push({ type: 'comment', text: comment });
  return tokens;
}
