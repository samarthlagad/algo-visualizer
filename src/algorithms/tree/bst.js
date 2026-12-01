// src/algorithms/tree/bst.js

export function createNode(value, left = null, right = null) {
  return { value, left, right };
}

export function insert(root, value) {
  if (!root) return createNode(value);
  if (value === root.value) return root; // Ignore duplicates

  if (value < root.value) {
    return createNode(root.value, insert(root.left, value), root.right);
  }
  return createNode(root.value, root.left, insert(root.right, value));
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

export function getInsertSteps(root, value) {
  const steps = [];

  if (countNodes(root) >= 15) {
    steps.push({
      tree: root,
      current: null,
      target: null,
      message: "Tree reached maximum capacity (15 nodes).",
    });
    return steps;
  }

  if (!root) {
    const nextTree = createNode(value);
    steps.push({
      tree: nextTree,
      current: null,
      target: value,
      message: `Tree is empty. Inserted ${value} as root.`,
    });
    return steps;
  }

  let curr = root;
  while (curr) {
    steps.push({
      tree: root,
      current: curr.value,
      target: null,
      message: `Comparing ${value} with ${curr.value}...`,
    });

    if (value === curr.value) {
      steps.push({
        tree: root,
        current: curr.value,
        target: null,
        message: `${value} already exists. Duplicates are ignored.`,
      });
      return steps;
    }

    if (value < curr.value) {
      steps.push({
        tree: root,
        current: curr.value,
        target: null,
        message: `${value} < ${curr.value}, going left.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        tree: root,
        current: curr.value,
        target: null,
        message: `${value} > ${curr.value}, going right.`,
      });
      curr = curr.right;
    }
  }

  const nextTree = insert(root, value);
  steps.push({
    tree: nextTree,
    current: null,
    target: value,
    message: `Inserted ${value} into the tree.`,
  });

  return steps;
}

// Add this to the bottom of src/algorithms/tree/bst.js

export function layoutTree(root, hGap = 54, vGap = 72, padding = 44) {
  const nodes = [];
  let inorderIndex = 0;

  function traverse(node, depth) {
    if (!node) return;
    traverse(node.left, depth + 1);

    const x = padding + inorderIndex * hGap;
    const y = padding + depth * vGap;
    inorderIndex += 1;

    nodes.push({
      value: node.value,
      x,
      y,
      parentX: null,
      parentY: null,
    });

    traverse(node.right, depth + 1);
  }

  traverse(root, 0);

  const coordMap = new Map(nodes.map((n) => [n.value, { x: n.x, y: n.y }]));

  function attachParents(node, parentVal = null) {
    if (!node) return;
    if (parentVal !== null) {
      const targetNode = nodes.find((n) => n.value === node.value);
      const pCoord = coordMap.get(parentVal);
      targetNode.parentX = pCoord.x;
      targetNode.parentY = pCoord.y;
    }
    attachParents(node.left, node.value);
    attachParents(node.right, node.value);
  }

  attachParents(root);
  return nodes;
}