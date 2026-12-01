// src/algorithms/tree/layout.js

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