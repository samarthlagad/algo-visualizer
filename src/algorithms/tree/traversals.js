// src/algorithms/tree/traversals.js

function runTraversal(root, order) {
  const steps = [];

  if (!root) {
    steps.push({
      root: null,
      current: null,
      visited: [],
      stack: [],
      message: "Tree is empty. Nothing to traverse.",
    });
    return steps;
  }

  const visited = []; // Array of { id, value }
  const stack = [];   // Array of { id, value }

  const recordStep = (currentId, message) => {
    steps.push({
      root,
      current: currentId,
      visited: [...visited],
      stack: [...stack],
      message,
    });
  };

  function dfs(node) {
    if (!node) return;

    // 1. Enter node (push onto call stack)
    stack.push({ id: node.id, value: node.value });
    recordStep(node.id, `Enter ${node.value} (pushed to call stack).`);

    // Preorder: visit before children
    if (order === "preorder") {
      visited.push({ id: node.id, value: node.value });
      recordStep(node.id, `Visit ${node.value}.`);
    }

    // Recurse Left
    if (node.left) {
      recordStep(node.id, `Go left from ${node.value} to ${node.left.value}.`);
      dfs(node.left);
    }

    // Inorder: visit between left and right children
    if (order === "inorder") {
      visited.push({ id: node.id, value: node.value });
      recordStep(node.id, `Visit ${node.value}.`);
    }

    // Recurse Right
    if (node.right) {
      recordStep(node.id, `Go right from ${node.value} to ${node.right.value}.`);
      dfs(node.right);
    }

    // Postorder: visit after both children
    if (order === "postorder") {
      visited.push({ id: node.id, value: node.value });
      recordStep(node.id, `Visit ${node.value}.`);
    }

    // 2. Leave node (pop from call stack)
    stack.pop();
    const nextTop = stack.length > 0 ? stack[stack.length - 1].id : null;
    recordStep(nextTop, `Done with ${node.value}, popping from stack.`);
  }

  dfs(root);

  steps.push({
    root,
    current: null,
    visited: [...visited],
    stack: [],
    message: `${order[0].toUpperCase() + order.slice(1)} traversal complete: ${visited
      .map((n) => n.value)
      .join(" → ")}`,
  });

  return steps;
}

export function getInorderSteps(root) {
  return runTraversal(root, "inorder");
}

export function getPreorderSteps(root) {
  return runTraversal(root, "preorder");
}

export function getPostorderSteps(root) {
  return runTraversal(root, "postorder");
}