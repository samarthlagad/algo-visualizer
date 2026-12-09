/**
 * Heights for bar charts that may include negative numbers.
 * The shortest bar is drawn at the baseline (never invisible), the tallest at
 * the maximum. With only non-negative values this matches value / max.
 */
export function getBarScale(values) {
  const lo = Math.min(0, ...values);
  const hi = Math.max(1, ...values);
  return { lo, span: hi - lo };
}

export function barHeightPercent(value, { lo, span }, maxPercent = 100, minPercent = 3) {
  return Math.max(minPercent, ((value - lo) / span) * maxPercent);
}
