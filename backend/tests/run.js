import { processHierarchies } from '../treeProcessor.js';

const tests = [];

function test(name, fn) {
  tests.push({ name, fn });
}

function assertDeepEqual(actual, expected, path = '') {
  if (typeof actual !== typeof expected) {
    throw new Error(`Type mismatch at ${path || 'root'}: expected ${typeof expected}, got ${typeof actual}`);
  }

  if (actual === null || expected === null || typeof actual !== 'object') {
    if (actual !== expected) {
      throw new Error(`Value mismatch at ${path || 'root'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
    return;
  }

  if (Array.isArray(actual) !== Array.isArray(expected)) {
    throw new Error(`Array type mismatch at ${path || 'root'}`);
  }

  if (Array.isArray(actual)) {
    if (actual.length !== expected.length) {
      throw new Error(`Array length mismatch at ${path || 'root'}: expected ${expected.length}, got ${actual.length}`);
    }
    for (let i = 0; i < actual.length; i++) {
      assertDeepEqual(actual[i], expected[i], `${path}[${i}]`);
    }
    return;
  }

  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();

  if (actualKeys.length !== expectedKeys.length) {
    throw new Error(`Object keys mismatch at ${path || 'root'}: expected [${expectedKeys.join(', ')}], got [${actualKeys.join(', ')}]`);
  }

  for (let i = 0; i < actualKeys.length; i++) {
    const key = actualKeys[i];
    if (key !== expectedKeys[i]) {
      throw new Error(`Object key mismatch at ${path || 'root'}: expected key "${expectedKeys[i]}", got "${actualKeys[i]}"`);
    }
    assertDeepEqual(actual[key], expected[key], `${path}.${key}`);
  }
}

// 1. PDF Example Test
test('PDF Example', () => {
  const data = [
    "A->B", "A->C", "B->D", "C->E", "E->F",
    "X->Y", "Y->Z", "Z->X",
    "P->Q", "Q->R",
    "G->H", "G->H", "G->I",
    "hello", "1->2", "A->"
  ];

  const expected = {
    hierarchies: [
      {
        root: "A",
        tree: { "A": { "B": { "D": {} }, "C": { "E": { "F": {} } } } },
        depth: 4
      },
      {
        root: "X",
        tree: {},
        has_cycle: true
      },
      {
        root: "P",
        tree: { "P": { "Q": { "R": {} } } },
        depth: 3
      },
      {
        root: "G",
        tree: { "G": { "H": {}, "I": {} } },
        depth: 2
      }
    ],
    invalid_entries: ["hello", "1->2", "A->"],
    duplicate_edges: ["G->H"],
    summary: {
      total_trees: 3,
      total_cycles: 1,
      largest_tree_root: "A"
    }
  };

  const actual = processHierarchies(data);
  assertDeepEqual(actual, expected);
});

// 2. Self-loop and invalid nodes
test('Self loops and formatting', () => {
  const data = ["A->A", "A->B", "B->3", "C->D", "  E->F  "];
  const expected = {
    hierarchies: [
      {
        root: "A",
        tree: { "A": { "B": {} } },
        depth: 2
      },
      {
        root: "C",
        tree: { "C": { "D": {} } },
        depth: 2
      },
      {
        root: "E",
        tree: { "E": { "F": {} } },
        depth: 2
      }
    ],
    invalid_entries: ["A->A", "B->3"],
    duplicate_edges: [],
    summary: {
      total_trees: 3,
      total_cycles: 0,
      largest_tree_root: "A" // tie breaker: A vs C vs E -> A wins lexicographically
    }
  };

  const actual = processHierarchies(data);
  assertDeepEqual(actual, expected);
});

// 3. Multi-parent diamond case
test('Multi-parent (diamond) resolution', () => {
  const data = ["A->B", "C->B", "A->D", "B->E", "D->E"];
  // Step-by-step trace of edges:
  // 1. A->B (B parent is A)
  // 2. C->B (B already has parent A, so C->B is discarded)
  // 3. A->D (D parent is A)
  // 4. B->E (E parent is B)
  // 5. D->E (E already has parent B, so D->E is discarded)
  // Resulting tree should be:
  // Component 1 (A): A->B->E and A->D (Depth 3: A->B->E)
  // Component 2 (C): C has no outgoing edges because C->B was discarded. C has no incoming edges. C is not in any edge.
  // Wait, is C in any remaining edge? No, because C->B was discarded.
  // So C is not in the graph at all!
  const expected = {
    hierarchies: [
      {
        root: "A",
        tree: {
          "A": {
            "B": { "E": {} },
            "D": {}
          }
        },
        depth: 3
      }
    ],
    invalid_entries: [],
    duplicate_edges: [],
    summary: {
      total_trees: 1,
      total_cycles: 0,
      largest_tree_root: "A"
    }
  };

  const actual = processHierarchies(data);
  assertDeepEqual(actual, expected);
});

// 4. Multiple duplicates
test('Duplicate edges tracking', () => {
  const data = ["A->B", "A->B", "A->B", "B->C", "B->C"];
  const expected = {
    hierarchies: [
      {
        root: "A",
        tree: { "A": { "B": { "C": {} } } },
        depth: 3
      }
    ],
    invalid_entries: [],
    duplicate_edges: ["A->B", "B->C"],
    summary: {
      total_trees: 1,
      total_cycles: 0,
      largest_tree_root: "A"
    }
  };

  const actual = processHierarchies(data);
  assertDeepEqual(actual, expected);
});

// Run all tests
let passed = 0;
let failed = 0;

console.log('Running backend tests...\n');

for (const t of tests) {
  try {
    t.fn();
    console.log(`[PASS] ${t.name}`);
    passed++;
  } catch (error) {
    console.error(`[FAIL] ${t.name}`);
    console.error(error.message);
    failed++;
  }
}

console.log(`\nTests finished: ${passed} passed, ${failed} failed.`);
if (failed > 0) {
  process.exit(1);
}
