/**
 * One stable counting pass, shared by counting sort and radix sort.
 *
 *   1. count     read every item and add 1 to its bucket
 *   2. prefix    turn the counts into running totals (where each bucket ends)
 *   3. place     walk the input right to left, dropping each item into the
 *                output array at its bucket's next free position from the end
 *                (right to left keeps equal keys in their original order)
 *   4. write     copy the output back into A
 *
 * Reading A and placing into `output` are not writes to A. Only step 4 writes to A,
 * so a pass costs n writes. No elements are ever compared with each other.
 */
export function countingPass({
  arr,
  steps,
  L,
  keyOf,
  bucketKeys,
  labelFor,
  placeLine,
  markSorted,
  extraAux = [],
  describeKey,
  countTitle = 'Counts',
}) {
  const n = arr.length;
  const counts = new Map(bucketKeys.map((k) => [k, 0]));
  const output = Array(n).fill(null);

  const record = (line, extra) =>
    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      line,
      ...extra,
    });

  const countsPanel = (title, active, note) => ({
    kind: 'cells',
    title,
    cells: bucketKeys.map((k) => ({
      label: labelFor(k),
      value: counts.get(k),
      tone: k === active ? 'active' : undefined,
    })),
    note,
  });

  const outputPanel = (activePos) => ({
    kind: 'cells',
    title: 'Output array',
    cells: output.map((v, i) => ({
      label: String(i),
      value: v,
      tone: i === activePos ? 'active' : v === null ? 'muted' : undefined,
    })),
  });

  // 1. count
  for (let i = 0; i < n; i++) {
    const key = keyOf(arr[i]);
    counts.set(key, counts.get(key) + 1);
    record(L.count, {
      comparing: [i],
      aux: [countsPanel(countTitle, key), ...extraAux],
      note: `Read ${arr[i]} at index ${i}. ${describeKey(arr[i], key)} Add 1 to that count.`,
    });
  }

  // 2. prefix sums
  let running = 0;
  for (const key of bucketKeys) {
    running += counts.get(key);
    counts.set(key, running);
    record(L.prefix, {
      aux: [countsPanel('Running totals', key, 'Each total is the position just after the last item with that key.'), ...extraAux],
      note: `${running} item${running === 1 ? ' has' : 's have'} a key up to ${labelFor(key)}, so the last item with key ${labelFor(key)} will end at output position ${running - 1}.`,
    });
  }

  // 3. place, right to left
  for (let i = n - 1; i >= 0; i--) {
    const key = keyOf(arr[i]);
    const pos = counts.get(key) - 1;
    counts.set(key, pos);
    output[pos] = arr[i];
    record(placeLine, {
      comparing: [i],
      aux: [countsPanel('Running totals', key), outputPanel(pos), ...extraAux],
      note: `Take ${arr[i]} from index ${i}. Its running total drops to ${pos}, so it goes to output position ${pos}. Going right to left keeps equal items in their original order (stable).`,
    });
  }

  // 4. copy back
  for (let k = 0; k < n; k++) {
    arr[k] = output[k];
    record(L.write, {
      swapped: [k],
      sorted: markSorted ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
      aux: [outputPanel(k), ...extraAux],
      note: `Copy output[${k}] = ${output[k]} back into A[${k}].`,
    });
  }
}
