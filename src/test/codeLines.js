/**
 * The pseudocode panel colours tokens in separate spans, so a whole line is read from the
 * list item's text content, with the line number and the screen-reader marker removed.
 */
export const codeLines = () =>
  [...document.querySelectorAll('[aria-label="Pseudocode"] li')].map((li) =>
    li.textContent.replace(/\(current line\)/, '').replace(/^\d+/, '').trim()
  );
