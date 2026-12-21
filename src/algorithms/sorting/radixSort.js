import { LINES } from '../../data/pseudocode.js';
import { countingPass } from './countingCore.js';

const L = LINES.radix;

const PLACE_NAME = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands' };
const placeName = (exp) => PLACE_NAME[exp] ?? `${exp}s`;

/** Least-significant-digit radix sort, base 10. Only if there are negative numbers are the keys shifted. */
export function getRadixSortSteps(input) {
  const arr = [...input];
  const steps = [];
  const n = arr.length;

  steps.push({ array: [...arr], comparing: [], swapped: [], sorted: [], line: L.start });

  if (n > 0) {
    // Only shift when there are negatives; otherwise the digits are those of the numbers themselves.
    const shift = Math.min(0, ...arr);
    const maxKey = Math.max(...arr) - shift;
    const passes = Math.max(1, String(maxKey).length);

    steps.push({
      array: [...arr],
      comparing: [],
      swapped: [],
      sorted: [],
      line: L.range,
      note:
        shift < 0
          ? `The smallest value is ${shift}, so every key is value - ${shift} to make it 0 or more. The largest key is ${maxKey}, which has ${passes} digit${passes === 1 ? '' : 's'}, so ${passes} pass${passes === 1 ? '' : 'es'} are needed.`
          : `The largest value is ${maxKey}, which has ${passes} digit${passes === 1 ? '' : 's'}, so ${passes} pass${passes === 1 ? '' : 'es'} are needed, from the ones digit up.`,
    });

    let exp = 1;
    for (let pass = 1; pass <= passes; pass++, exp *= 10) {
      const place = { kind: 'text', title: 'Digit place', text: `${placeName(exp)} digit (pass ${pass} of ${passes})` };

      steps.push({
        array: [...arr],
        comparing: [],
        swapped: [],
        sorted: [],
        line: L.pass,
        aux: [place],
        note: `Pass ${pass} of ${passes}: sort every item by its ${placeName(exp)} digit, keeping items with equal digits in their current order.`,
      });

      const digitOf = (v) => Math.floor((v - shift) / exp) % 10;

      countingPass({
        arr,
        steps,
        L,
        keyOf: digitOf,
        bucketKeys: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        labelFor: (digit) => String(digit),
        placeLine: L.place,
        markSorted: pass === passes,
        extraAux: [place],
        describeKey: (v, digit) => `Its ${placeName(exp)} digit is ${digit}.`,
        countTitle: 'Digit counts',
      });
    }
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapped: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    line: L.done,
    note: 'Every digit place has been sorted, so the array is sorted. No elements were compared with each other.',
  });

  return steps;
}
