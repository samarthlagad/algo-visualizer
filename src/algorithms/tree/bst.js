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
      highlight: { current: null, visited: [], onStack: [] },
      message: "Tree reached maximum capacity (15 nodes).",
    });
    return steps;
  }

  if (!root) {
    const nextTree = createNode(value);
    steps.push({
      tree: nextTree,
      highlight: { current: null, visited: [nextTree.id], onStack: [] },
      message: `Tree is empty. Inserted ${value} as root.`,
    });
    return steps;
  }

  let curr = root;
  while (curr) {
    steps.push({
      tree: root,
      highlight: { current: curr.id, visited: [], onStack: [] },
      message: `Comparing ${value} with ${curr.value}...`,
    });

    if (value === curr.value) {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [] },
        message: `${value} already exists. Duplicates are ignored.`,
      });
      return steps;
    }

    if (value < curr.value) {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [] },
        message: `${value} < ${curr.value}, going left.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [] },
        message: `${value} > ${curr.value}, going right.`,
      });
      curr = curr.right;
    }
  }

  const nextTree = insert(root, value);
  // Find the newly created node ID for green target highlight
  let insertedNode = nextTree;
  while (insertedNode && insertedNode.value !== value) {
    insertedNode = value < insertedNode.value ? insertedNode.left : insertedNode.right;
  }

  steps.push({
    tree: nextTree,
    highlight: {
      current: null,
      visited: insertedNode ? [insertedNode.id] : [],
      onStack: [],
    },
    message: `Inserted ${value} into the tree.`,
  });

  return steps;
}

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
      id: node.id,
      value: node.value,
      x,
      y,
      parentX: null,
      parentY: null,
    });

    traverse(node.right, depth + 1);
  }

  traverse(root, 0);

  const coordMap = new Map(nodes.map((n) => [n.id, { x: n.x, y: n.y }]));

  function attachParents(node, parentId = null) {
    if (!node) return;
    if (parentId !== null) {
      const targetNode = nodes.find((n) => n.id === node.id);
      const pCoord = coordMap.get(parentId);
      targetNode.parentX = pCoord.x;
      targetNode.parentY = pCoord.y;
    }
    attachParents(node.left, node.id);
    attachParents(node.right, node.id);
  }

  attachParents(root);
  return nodes;
}