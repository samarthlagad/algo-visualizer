import { LINES } from '../../data/pseudocode.js';
import { countingPass } from './countingCore.js';

const L = LINES.counting;

export function getCountingSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const n = arr.length;

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: [], line: L.start });

  if (n > 0) {
    const min = Math.min(...arr);
    const max = Math.max(...arr);
    const present = [...new Set(arr.map((v) => v - min))].sort((a, b) => a - b);

    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      line: L.range,
      note: `The smallest value is ${min} and the largest is ${max}, so counting sort needs ${max - min + 1} buckets (one for each value from ${min} to ${max}). Only the buckets that will be used are drawn.`,
    });

    countingPass({
      arr,
      steps,
      L,
      keyOf: (v) => v - min,
      bucketKeys: present,
      labelFor: (key) => String(key + min),
      placeLine: L.placeBody,
      markSorted: true,
      describeKey: (v) => `Its bucket is ${v}.`,
      countTitle: 'Counts',
    });
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    line: L.done,
    note: 'Sorted without comparing any two elements with each other.',
  });

  return steps;
}
