export const complexity = {
  bubble: {
    name: 'Bubble Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    description:
      'Steps through the list repeatedly, comparing adjacent bars and swapping them if they are out of order. Larger values bubble to the end on each pass; stops early in O(n) if a full pass makes zero swaps.',
  },
  selection: {
    name: 'Selection Sort',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: false,
    description:
      'Scans the unsorted region to find the smallest value and swaps it into the next sorted slot. Always makes the same number of comparisons regardless of input order, and long swaps can reorder equal values.',
  },
  insertion: {
    name: 'Insertion Sort',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    description:
      'Builds a sorted left section one bar at a time by sliding each new element left past larger neighbors until it fits. Nearly instant on almost-sorted data because the inner loop stops as soon as a smaller neighbor is reached.',
  },
  merge: {
    name: 'Merge Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    description:
      'Recursively splits the array in half down to single elements, then merges sorted halves back together in order. Guarantees O(n log n) speed on every input at the cost of extra memory for temporary subarrays.',
  },
  quick: {
    name: 'Quick Sort',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    description:
      'Picks a pivot element, partitions smaller values to its left and larger values to its right, then recurses on both sides. Very fast in practice, though a last-element pivot degrades to O(n²) on already-sorted input.',
  },
  linear: {
    name: 'Linear Search',
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    description:
      'Checks each element sequentially from left to right until it matches the target or reaches the end of the array. Stops immediately at the first matching index when duplicates are present.',
  },
  binary: {
    name: 'Binary Search',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
    description:
      'Repeatedly inspects the middle element of a sorted array and discards the half where the target cannot lie. Cuts the remaining search space in half on every comparison, requiring at most ⌊log₂(n)⌋ + 1 checks.',
  },
  circularQueue: {
    name: 'Circular Queue',
    space: 'O(n)',
    operations: [
      { name: 'Enqueue', complexity: 'O(1)' },
      { name: 'Dequeue', complexity: 'O(1)' },
      { name: 'Peek', complexity: 'O(1)' },
      { name: 'Full or empty check', complexity: 'O(1)' },
    ],
    description:
      'A queue stored in a fixed-size array whose front and rear indexes wrap around with modulo arithmetic. A queue that never wraps wastes every slot the front has already passed and reports "full" while most of the array is empty. The circular version reuses those slots, so a capacity of n really holds n items, and every operation stays O(1) with no shifting.',
  },
  doublyLinkedList: {
    name: 'Doubly Linked List',
    space: 'O(n)',
    operations: [
      { name: 'Insert at head or tail', complexity: 'O(1)' },
      { name: 'Insert at position', complexity: 'O(n)' },
      { name: 'Delete a known node', complexity: 'O(1)' },
      { name: 'Delete by value or position', complexity: 'O(n)' },
      { name: 'Traverse forward or backward', complexity: 'O(n)' },
    ],
    description:
      'Each node stores a pointer to the previous node as well as the next one. That costs extra memory, but it lets you walk the list in both directions, insert or delete at the tail in O(1) when you keep a tail pointer, and unlink a node you already hold without searching for its predecessor. Reaching a position takes O(n), but you can start from whichever end is nearer.',
  },
  array: {
    name: 'Array',
    space: 'O(n)',
    operations: [
      { name: 'Access or update by index', complexity: 'O(1)' },
      { name: 'Insert at end', complexity: 'O(1)' },
      { name: 'Insert at a position', complexity: 'O(n)' },
      { name: 'Delete at a position', complexity: 'O(n)' },
      { name: 'Linear search', complexity: 'O(n)' },
      { name: 'Binary search (sorted)', complexity: 'O(log n)' },
    ],
    description:
      'Elements sit next to each other in memory, so any index can be reached in O(1). The price is that inserting or deleting in the middle must shift every element after that position to keep the block contiguous, which is O(n). A fixed-size array also cannot grow once it is full.',
  },
  heap: {
    name: 'Binary Heap',
    space: 'O(n)',
    operations: [
      { name: 'Peek (read the root)', complexity: 'O(1)' },
      { name: 'Insert', complexity: 'O(log n)' },
      { name: 'Remove the root', complexity: 'O(log n)' },
      { name: 'Build from an array', complexity: 'O(n)' },
    ],
    description:
      'A complete binary tree stored in an array where every parent is smaller than its children (min-heap) or larger (max-heap). The best item is always at index 0. Inserting adds a leaf and sifts it up, and removing the root moves the last leaf to the top and sifts it down. Both walk at most one path of height log n. Building a heap by sifting down from the last parent is O(n), not O(n log n), because most nodes are near the bottom and barely move.',
  },
  priorityQueue: {
    name: 'Priority Queue',
    space: 'O(n)',
    operations: [
      { name: 'Enqueue with a priority', complexity: 'O(log n)' },
      { name: 'Dequeue the highest priority', complexity: 'O(log n)' },
      { name: 'Peek at the highest priority', complexity: 'O(1)' },
    ],
    description:
      'A queue where the item that leaves is the one with the highest priority, not the oldest one. A heap is the usual way to build one, which gives O(log n) for both enqueue and dequeue. A sorted array would make dequeue O(1) but enqueue O(n), and an unsorted array would make enqueue O(1) but dequeue O(n). Operating systems use priority queues for scheduling, and Dijkstra and Prim use them to pick the next closest vertex.',
  },
  hashTable: {
    name: 'Hash Table',
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(n)',
    space: 'O(n)',
    description:
      'A hash function turns a key into an array index, so a key can be found without searching. Two keys can land on the same index (a collision). Chaining keeps a list of keys in each bucket. Linear probing walks to the next free slot, and needs tombstones so that deleting does not break later searches. With a sensible load factor both give O(1) on average, but if many keys collide an operation can degrade to O(n).',
  },
  stack: {
    name: 'Stack (LIFO)',
    space: 'O(n)',
    operations: [
      { name: 'Push', complexity: 'O(1)' },
      { name: 'Pop', complexity: 'O(1)' },
      { name: 'Peek', complexity: 'O(1)' },
    ],
    description:
      'A Last-In, First-Out (LIFO) collection where elements are added and removed from the same end (the top). Backed by a dynamic array, pushing, popping, and peeking at the top all run in O(1) time.',
  },
  queue: {
    name: 'Queue (FIFO)',
    space: 'O(n)',
    operations: [
      { name: 'Enqueue', complexity: 'O(1)' },
      { name: 'Dequeue', complexity: 'O(1)*' },
      { name: 'Front', complexity: 'O(1)' },
    ],
    description:
      'A First-In, First-Out (FIFO) collection where new elements enter at the rear and leave from the front. *Note: JS Array.shift() / slice(1) is O(n) because remaining items shift; a circular buffer or head pointer achieves true O(1) dequeue.',
  },
  linkedList: {
    name: 'Singly Linked List',
    space: 'O(n)',
    operations: [
      { name: 'Insert Head', complexity: 'O(1)' },
      { name: 'Insert Tail', complexity: 'O(n)' },
      { name: 'Insert / Delete (i)', complexity: 'O(n)' },
      { name: 'Search / Traverse', complexity: 'O(n)' },
    ],
    description:
      'Nodes store a value and a next reference instead of contiguous memory. Prepending at HEAD is O(1), while inserting at tail (without a tail pointer), searching, traversing, or deleting requires O(n) pointer traversal.',
  },
  bfs: {
    name: 'Breadth-First Search',
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    description:
      'Visits the start node, then all of its neighbors, then their neighbors, level by level, using a queue. Every node is marked discovered when it is enqueued, so it enters the queue only once. In an unweighted graph it finds the fewest-edge path from the start to every reachable node.',
  },
  dfs: {
    name: 'Depth-First Search',
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    description:
      'Follows one path as deep as it can go, then backs up and tries the next branch, using a stack. It visits every reachable node once. It is the basis for cycle detection, topological sorting and finding connected components, but it does not find shortest paths.',
  },
  bst: 
  {
    name: "Binary Search Tree",
    time: {
      best: "O(log n)",
      average: "O(log n)",
      worst: "O(n)",
    },
    space: "O(n)",
    note: "Duplicate values are ignored. Unbalanced insertion order degrades the tree into a linked list.",
  },
  bstSearch: 
  {
    name: "BST Search",
    time: { best: "O(1)", average: "O(log n)", worst: "O(n)" },
    space: "O(h)",
    note: "O(n) worst case occurs on a degenerate (skewed/sorted) tree where height h = n.",
  },
  bstDelete: 
  {
    name: "BST Delete",
    time: { best: "O(log n)", average: "O(log n)", worst: "O(n)" },
    space: "O(h)",
    note: "O(n) worst case occurs on a degenerate tree; Case 3 locates and removes the inorder successor.",
  },
};