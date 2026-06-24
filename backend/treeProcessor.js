export function processHierarchies(data) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const validEdges = [];
  const seenDuplicates = new Set();
  const seenEdges = new Set();

  for (const item of data) {
    const entry = String(item).trim();
    const match = entry.match(/^([A-Z])->([A-Z])$/);

    if (!match || match[1] === match[2]) {
      invalidEntries.push(entry);
      continue;
    }

    const parent = match[1];
    const child = match[2];
    const edgeKey = `${parent}->${child}`;

    if (seenEdges.has(edgeKey)) {
      if (!seenDuplicates.has(edgeKey)) {
        duplicateEdges.push(edgeKey);
        seenDuplicates.add(edgeKey);
      }
    } else {
      seenEdges.add(edgeKey);
      validEdges.push({ parent, child, key: edgeKey });
    }
  }

  const finalEdges = [];
  const childParentMap = new Map();

  for (const edge of validEdges) {
    if (childParentMap.has(edge.child)) {
      continue;
    }
    childParentMap.set(edge.child, edge.parent);
    finalEdges.push(edge);
  }

  const adjList = new Map();
  const childrenMap = new Map();
  const parentMap = new Map();
  const allNodes = new Set();

  for (const edge of finalEdges) {
    allNodes.add(edge.parent);
    allNodes.add(edge.child);

    if (!adjList.has(edge.parent)) adjList.set(edge.parent, []);
    if (!adjList.has(edge.child)) adjList.set(edge.child, []);
    adjList.get(edge.parent).push(edge.child);
    adjList.get(edge.child).push(edge.parent);

    if (!childrenMap.has(edge.parent)) childrenMap.set(edge.parent, []);
    childrenMap.get(edge.parent).push(edge.child);

    parentMap.set(edge.child, edge.parent);
  }

  const visited = new Set();
  const components = [];

  for (const edge of finalEdges) {
    if (!visited.has(edge.parent)) {
      components.push(traverseComponent(edge.parent));
    }
    if (!visited.has(edge.child)) {
      components.push(traverseComponent(edge.child));
    }
  }

  function traverseComponent(startNode) {
    const comp = [];
    const queue = [startNode];
    visited.add(startNode);

    while (queue.length > 0) {
      const curr = queue.shift();
      comp.push(curr);

      const neighbors = adjList.get(curr) || [];
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return comp;
  }

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestTreeRoot = '';
  let maxDepth = -1;

  for (const component of components) {
    const roots = component.filter(node => !parentMap.has(node));

    if (roots.length === 1) {
      const rootNode = roots[0];
      const treeStructure = { [rootNode]: buildTreeObject(rootNode) };
      const depth = getTreeDepth(rootNode);

      hierarchies.push({
        root: rootNode,
        tree: treeStructure,
        depth
      });

      totalTrees++;

      if (depth > maxDepth) {
        maxDepth = depth;
        largestTreeRoot = rootNode;
      } else if (depth === maxDepth) {
        if (!largestTreeRoot || rootNode < largestTreeRoot) {
          largestTreeRoot = rootNode;
        }
      }
    } else {
      const rootNode = [...component].sort()[0];

      hierarchies.push({
        root: rootNode,
        tree: {},
        has_cycle: true
      });

      totalCycles++;
    }
  }

  function buildTreeObject(node) {
    const children = childrenMap.get(node) || [];
    const childObj = {};
    const sortedChildren = [...children].sort();

    for (const child of sortedChildren) {
      childObj[child] = buildTreeObject(child);
    }
    return childObj;
  }

  function getTreeDepth(node) {
    const children = childrenMap.get(node) || [];
    if (children.length === 0) return 1;

    let maxChildDepth = 0;
    for (const child of children) {
      maxChildDepth = Math.max(maxChildDepth, getTreeDepth(child));
    }
    return 1 + maxChildDepth;
  }

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  };
}
