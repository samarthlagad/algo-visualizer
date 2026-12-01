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
// Add these functions to src/algorithms/tree/bst.js (keep existing createNode, insert, fromArray, height, countNodes, getInsertSteps, layoutTree)

export function getSearchSteps(root, value) {
  const steps = [];

  if (!root) {
    steps.push({
      tree: null,
      highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
      message: `Tree is empty. ${value} not found.`,
    });
    return steps;
  }

  let curr = root;
  while (curr) {
    steps.push({
      tree: root,
      highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
      message: `Comparing ${value} with ${curr.value}...`,
    });

    if (value === curr.value) {
      steps.push({
        tree: root,
        highlight: { current: null, visited: [curr.id], onStack: [], deleting: null, successor: null },
        message: `Found ${value}! (Same logic as binary search on a sorted array.)`,
      });
      return steps;
    }

    if (value < curr.value) {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} < ${curr.value}, go left.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} > ${curr.value}, go right.`,
      });
      curr = curr.right;
    }
  }

  steps.push({
    tree: root,
    highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
    message: `Reached null — ${value} is not in the tree.`,
  });

  return steps;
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

  // Case 3: Two children -> replace with inorder successor (smallest in right subtree)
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

// Helper to immutably swap a single node's displayed value mid-animation
function replaceNodeValue(root, targetId, newValue) {
  if (!root) return null;
  if (root.id === targetId) {
    return createNode(newValue, root.left, root.right, root.id);
  }
  return createNode(
    root.value,
    replaceNodeValue(root.left, targetId, newValue),
    replaceNodeValue(root.right, targetId, newValue),
    root.id
  );
}

export function getDeleteSteps(root, value) {
  const steps = [];

  if (!root) {
    steps.push({
      tree: null,
      highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
      message: `Cannot delete ${value}: tree is empty.`,
    });
    return steps;
  }

  // 1. Walk down to find target node
  let curr = root;
  while (curr && curr.value !== value) {
    steps.push({
      tree: root,
      highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
      message: `Searching for ${value}: comparing with ${curr.value}...`,
    });

    if (value < curr.value) {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} < ${curr.value}, go left.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} > ${curr.value}, go right.`,
      });
      curr = curr.right;
    }
  }

  if (!curr) {
    steps.push({
      tree: root,
      highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
      message: `Value ${value} not found in the tree. Tree unchanged.`,
    });
    return steps;
  }

  // Node found -> identify which of the 3 cases applies
  const targetNode = curr;

  // CASE 1: Leaf
  if (!targetNode.left && !targetNode.right) {
    steps.push({
      tree: root,
      highlight: { current: null, visited: [], onStack: [], deleting: targetNode.id, successor: null },
      message: `Case 1 (Leaf): ${value} has no children. Removing it.`,
    });

    const finalTree = deleteNode(root, value);
    steps.push({
      tree: finalTree,
      highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
      message: `Removed leaf ${value}.`,
    });
    return steps;
  }

  // CASE 2: One child
  if (!targetNode.left || !targetNode.right) {
    const onlyChild = targetNode.left || targetNode.right;
    const side = targetNode.left ? "left" : "right";

    steps.push({
      tree: root,
      highlight: {
        current: null,
        visited: [onlyChild.id],
        onStack: [],
        deleting: targetNode.id,
        successor: null,
      },
      message: `Case 2 (One child): ${value} has only a ${side} child (${onlyChild.value}). Bypassing ${value}.`,
    });

    const finalTree = deleteNode(root, value);
    steps.push({
      tree: finalTree,
      highlight: {
        current: null,
        visited: [onlyChild.id],
        onStack: [],
        deleting: null,
        successor: null,
      },
      message: `Replaced ${value} with its child ${onlyChild.value}.`,
    });
    return steps;
  }

  // CASE 3: Two children
  steps.push({
    tree: root,
    highlight: {
      current: null,
      visited: [],
      onStack: [],
      deleting: targetNode.id,
      successor: null,
    },
    message: `Case 3 (Two children): ${value} has two children. Finding inorder successor in right subtree...`,
  });

  // Walk left down the right subtree to locate the inorder successor
  let succ = targetNode.right;
  steps.push({
    tree: root,
    highlight: {
      current: succ.id,
      visited: [],
      onStack: [],
      deleting: targetNode.id,
      successor: succ.id,
    },
    message: `Step into right subtree at ${succ.value}.`,
  });

  while (succ.left) {
    succ = succ.left;
    steps.push({
      tree: root,
      highlight: {
        current: succ.id,
        visited: [],
        onStack: [],
        deleting: targetNode.id,
        successor: succ.id,
      },
      message: `Go left to ${succ.value} (searching for smallest value in right subtree).`,
    });
  }

  steps.push({
    tree: root,
    highlight: {
      current: null,
      visited: [],
      onStack: [],
      deleting: targetNode.id,
      successor: succ.id,
    },
    message: `Inorder successor found: ${succ.value}.`,
  });

  // Intermediate visual step: copy successor value up before deleting duplicate successor node
  const copiedTree = replaceNodeValue(root, targetNode.id, succ.value);
  steps.push({
    tree: copiedTree,
    highlight: {
      current: null,
      visited: [targetNode.id],
      onStack: [],
      deleting: succ.id,
      successor: null,
    },
    message: `Copied ${succ.value} into ${value}'s position. Now removing original ${succ.value} node...`,
  });

  // Final tree: original successor removed
  const finalTree = deleteNode(root, value);
  steps.push({
    tree: finalTree,
    highlight: {
      current: null,
      visited: [targetNode.id],
      onStack: [],
      deleting: null,
      successor: null,
    },
    message: `Deleted ${value} and promoted inorder successor ${succ.value}.`,
  });

  return steps;
}