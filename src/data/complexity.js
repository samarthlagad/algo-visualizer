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
  shell: {
    name: 'Shell Sort',
    best: 'O(n log n)',
    average: 'about O(n^1.5)',
    worst: 'O(n^2)',
    space: 'O(1)',
    stable: false,
    description:
      'Insertion sort is fast on nearly sorted data but slow when a value is far from its place, because it moves one position at a time. Shell sort first sorts elements that are a large gap apart, which moves values long distances quickly, then shrinks the gap until it reaches 1. The last pass is an ordinary insertion sort on an almost sorted array. The running time depends on the gap sequence: with the simple n/2, n/4, ..., 1 gaps used here the worst case is O(n^2), while better sequences do much better. It sorts in place but is not stable.',
  },
  counting: {
    name: 'Counting Sort',
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
    stable: true,
    description:
      'A non-comparison sort: it never compares two elements. It counts how many times each value occurs (k is the number of distinct values from the smallest to the largest), turns the counts into running totals that say where each value ends, then places every element directly into its position. Going through the input right to left keeps equal values in their original order, which makes it stable and lets radix sort use it. It is excellent when k is small compared with n, and wasteful when the values are spread over a huge range.',
  },
  radix: {
    name: 'Radix Sort',
    best: 'O(d(n + b))',
    average: 'O(d(n + b))',
    worst: 'O(d(n + b))',
    space: 'O(n + b)',
    stable: true,
    description:
      'Another non-comparison sort. It sorts by one digit at a time, from the least significant digit to the most significant, using a stable counting sort for each digit. Because each pass keeps equal digits in their previous order, the earlier passes are not undone and after the last digit the array is fully sorted. d is the number of digits and b is the base (10 here), so it takes d passes of O(n + b) work. It beats comparison sorts when the numbers have few digits, but it only works on keys that can be split into digits.',
  },
  jump: {
    name: 'Jump Search',
    best: 'O(1)',
    average: 'O(sqrt n)',
    worst: 'O(sqrt n)',
    space: 'O(1)',
    description:
      'Needs a sorted array. It jumps ahead in blocks of about sqrt(n) elements until it reaches a block whose last element is not smaller than the target, then scans that one block from the left. The block size balances the number of jumps (n / m) against the length of the final scan (m), and sqrt(n) makes both about sqrt(n). That is faster than linear search but slower than binary search, and its advantage is that it only ever moves forward, which helps when going backwards is expensive.',
  },
  interpolation: {
    name: 'Interpolation Search',
    best: 'O(1)',
    average: 'O(log log n)',
    worst: 'O(n)',
    space: 'O(1)',
    description:
      'Needs a sorted array. Instead of always probing the middle like binary search, it estimates where the target should be from its value compared with the values at both ends, the way you open a dictionary near the back when looking for a word starting with W. When the values are spread fairly evenly it needs only about log log n probes, which is faster than binary search. When they are very uneven, for example growing exponentially, the guesses are poor and it can degrade to O(n).',
  },
  binaryRecursive: {
    name: 'Binary Search (recursive)',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(log n)',
    description:
      'The same algorithm as binary search, written so that each step is a function call on the left or right half. It halves the range every call, so it makes at most about log n calls. The difference from the loop version is memory: every call waits on the call stack for the deeper call to return, so the recursion needs O(log n) stack space, while the loop needs O(1). The call stack panel shows each call being added and each result being returned.',
  },
  factorial: {
    name: 'Factorial (recursion)',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    description:
      'n! = n * (n - 1)!, so fact(n) makes one call to fact(n - 1) and multiplies the answer. The calls form a single chain n deep. Nothing can be multiplied until the base case is reached, so n calls pile up on the call stack, which is the O(n) memory. Then the results flow back up, one multiplication per call, so the time is O(n) too. A loop does the same work in O(1) memory.',
  },
  fibonacci: {
    name: 'Fibonacci (plain recursion)',
    best: 'O(2^n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(n)',
    description:
      'fib(n) calls fib(n - 1) and fib(n - 2), and each of those makes two calls again, so the number of calls roughly doubles every time n grows by 1 (more exactly it grows like 1.618^n). The same values are recalculated over and over: fib(2) is worked out from scratch many times. The memory is only O(n), because at any moment the stack holds one path from the root down, and that path is at most n calls long.',
  },
  fibonacciMemo: {
    name: 'Fibonacci (memoization)',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    description:
      'Memoization keeps a table of answers that have already been calculated. Before doing any work a call checks the table, and a hit returns immediately without making further calls. Every value from 0 to n is now calculated exactly once, so the total is about 2n - 1 calls instead of an exponential number. The price is O(n) extra memory for the table, on top of the O(n) call stack.',
  },
  hanoi: {
    name: 'Tower of Hanoi',
    best: 'O(2^n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(n)',
    description:
      'To move n discs, move the n - 1 above the largest out of the way, move the largest, then move the n - 1 back on top of it. That is T(n) = 2T(n - 1) + 1 moves, which solves to 2^n - 1. Every extra disc doubles the work, and this is the minimum possible, not just what this algorithm happens to do. The recursion is only n calls deep, so it needs O(n) stack space.',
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