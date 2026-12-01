export function layoutTree(root, hGap = 54, vGap = 72, padding = 40) {
  const nodes = [];
  let inorderIndex = 0;

  function traverse(node, depth, parentCoords = null) {
    if (!node) return;

    // 1. Left subtree
    traverse(node.left, depth + 1, null);

    // 2. Current node gets the next available horizontal slot
    const x = padding + inorderIndex * hGap;
    const y = padding + depth * vGap;
    inorderIndex += 1;

    const entry = {
      value: node.value,
      x,
      y,
      parentX: parentCoords ? parentCoords.x : null,
      parentY: parentCoords ? parentCoords.y : null,
    };
    nodes.push(entry);

    // 3. Right subtree (we now know this node's exact x/y to pass as parent)
    traverse(node.right, depth + 1, { x, y });
  }

  traverse(root, 0, null);

  // Backfill parent coordinates for left children (whose parent x wasn't known during pre-order)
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