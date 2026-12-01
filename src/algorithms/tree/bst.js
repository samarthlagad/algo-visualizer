// src/algorithms/tree/bst.js

let nextNodeId = 1;

export function createNode(value, left = null, right = null, id = null) {
  return {
    id: id ?? `node-${nextNodeId++}`,
    value,
    left,
    right,
  };
}

export function insert(root, value) {
  if (!root) return createNode(value);
  if (value === root.value) return root; // Duplicate policy: ignore

  if (value < root.value) {
    return createNode(root.value, insert(root.left, value), root.right, root.id);
  }
  return createNode(root.value, root.left, insert(root.right, value), root.id);
}

export function deleteNode(root, value) {
  if (!root) return null;

  if (value < root.value) {
    return createNode(root.value, deleteNode(root.left, value), root.right, root.id);
  }
  if (value > root.value) {
    return createNode(root.value, root.left, deleteNode(root.right, value), root.id);
  }

  // Case 1: Leaf
  if (!root.left && !root.right) return null;

  // Case 2: One child
  if (!root.left) return root.right;
  if (!root.right) return root.left;

  // Case 3: Two children -> replace with inorder successor
  let successor = root.right;
  while (successor.left) {
    successor = successor.left;
  }

  return createNode(
    successor.value,
    root.left,
    deleteNode(root.right, successor.value),
    root.id
  );
}

export function fromArray(values) {
  return values.reduce((tree, val) => insert(tree, val), null);
}

export function height(root) {
  if (!root) return 0;
  return 1 + Math.max(height(root.left), height(root.right));
}

export function countNodes(root) {
  if (!root) return 0;
  return 1 + countNodes(root.left) + countNodes(root.right);
}