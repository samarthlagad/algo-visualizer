import { describe, it, expect } from 'vitest';
import { fromArray, height } from './bst.js';
import { getInsertSteps, getDeleteSteps } from './bstSteps.js';
import { getInorderSteps, getPreorderSteps, getPostorderSteps } from './traversals.js';

const inorder = (n) => (n ? [...inorder(n.left), n.value, ...inorder(n.right)] : []);
const values = (steps) => steps.at(-1).visited.map((v) => v.value);
const tree = fromArray([50, 30, 70, 20, 40, 60, 80]);

describe('traversals', () => {
  it('inorder, preorder and postorder match the paper answers', () => {
    expect(values(getInorderSteps(tree))).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(values(getPreorderSteps(tree))).toEqual([50, 30, 20, 40, 70, 60, 80]);
    expect(values(getPostorderSteps(tree))).toEqual([20, 40, 30, 60, 80, 70, 50]);
  });

  it('handles an empty tree', () => {
    expect(getInorderSteps(null).length).toBeGreaterThan(0);
  });

  it('a chain has height n', () => {
    expect(height(fromArray([1, 2, 3, 4, 5]))).toBe(5);
  });
});

describe('delete', () => {
  it.each([20, 30, 50, 99])('keeps the tree ordered after deleting %i', (v) => {
    const before = JSON.stringify(tree);
    const result = getDeleteSteps(tree, v).at(-1).tree;
    const expected = [20, 30, 40, 50, 60, 70, 80].filter((x) => x !== v);
    expect(inorder(result)).toEqual(expected);
    expect(JSON.stringify(tree)).toBe(before); // original untouched
  });

  it('survives 300 random insert and delete runs', () => {
    for (let k = 0; k < 300; k++) {
      let t = null;
      const set = new Set();
      for (let i = 0; i < 12; i++) {
        const v = Math.floor(Math.random() * 30);
        t = getInsertSteps(t, v).at(-1).tree;
        set.add(v);
      }
      for (let i = 0; i < 10; i++) {
        const v = Math.floor(Math.random() * 30);
        t = getDeleteSteps(t, v).at(-1).tree;
        set.delete(v);
      }
      expect(inorder(t)).toEqual([...set].sort((a, b) => a - b));
    }
  });
});
