// src/algorithms/tree/bstSteps.js
import { createNode, insert, deleteNode, countNodes } from "./bst";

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

export function getInsertSteps(root, value) {
  const steps = [];

  if (countNodes(root) >= 15) {
    steps.push({
      tree: root,
      highlight: { current: null, visited: [], onStack: [], deleting: null, successor: null },
      message: "Tree reached maximum capacity (15 nodes).",
    });
    return steps;
  }

  if (!root) {
    const nextTree = createNode(value);
    steps.push({
      tree: nextTree,
      highlight: { current: null, visited: [nextTree.id], onStack: [], deleting: null, successor: null },
      message: `Tree is empty. Inserted ${value} as root.`,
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
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} already exists. Duplicates are ignored.`,
      });
      return steps;
    }

    if (value < curr.value) {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} < ${curr.value}, going left.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        tree: root,
        highlight: { current: curr.id, visited: [], onStack: [], deleting: null, successor: null },
        message: `${value} > ${curr.value}, going right.`,
      });
      curr = curr.right;
    }
  }

  const nextTree = insert(root, value);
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
      deleting: null,
      successor: null,
    },
    message: `Inserted ${value} into the tree.`,
  });

  return steps;
}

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

  const targetNode = curr;

  // Case 1: Leaf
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

  // Case 2: One child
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

  // Case 3: Two children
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