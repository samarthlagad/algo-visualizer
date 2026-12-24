/** Short strings such as "avg O(n log n)" for the page header. One string each, so they read as one unit. */
export function complexityMeta(info) {
  if (!info) return [];
  const out = [];
  if (info.average) out.push(`avg ${info.average}`);
  if (info.worst && info.worst !== info.average) out.push(`worst ${info.worst}`);
  if (info.space) out.push(`space ${info.space}`);
  return out;
}

/** The execution state shown in the status bar. */
export function executionStatus({ isPlaying, index, total }) {
  if (total <= 1) return 'Ready';
  if (isPlaying) return 'Running';
  if (index >= total - 1) return 'Finished';
  if (index === 0) return 'Ready';
  return 'Paused';
}
