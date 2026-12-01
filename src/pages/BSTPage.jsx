// src/pages/BSTPage.jsx
import React, { useState, useEffect } from "react";
import {
  fromArray,
  getInsertSteps,
  getSearchSteps,
  getDeleteSteps,
  countNodes,
  height,
} from "../algorithms/tree/bst";
import {
  getInorderSteps,
  getPreorderSteps,
  getPostorderSteps,
} from "../algorithms/tree/traversals";
import TreeView from "../components/TreeView";
import PlayerControls from "../components/PlayerControls";
import { complexity } from "../data/complexity";

const EMPTY_HIGHLIGHT = {
  current: null,
  visited: [],
  onStack: [],
  deleting: null,
  successor: null,
};

export default function BSTPage() {
  const [tree, setTree] = useState(() =>
    fromArray([50, 30, 70, 20, 40, 60, 80])
  );
  const [operation, setOperation] = useState("insert"); // "insert" | "search" | "delete"
  const [inputValue, setInputValue] = useState("");
  const [traversalType, setTraversalType] = useState("inorder");

  const [steps, setSteps] = useState(() => [
    {
      tree: fromArray([50, 30, 70, 20, 40, 60, 80]),
      highlight: EMPTY_HIGHLIGHT,
      visitedValues: [],
      stackValues: [],
      message:
        "Loaded sample BST (50, 30, 70, 20, 40, 60, 80). Choose Insert, Search, or Delete.",
    },
  ]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeStep = steps[stepIndex] || {
    tree,
    highlight: EMPTY_HIGHLIGHT,
    visitedValues: [],
    stackValues: [],
    message: "Ready.",
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIndex((prev) => prev + 1);
    }, 700);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length]);

  const handleOperationSubmit = (e) => {
    e.preventDefault();
    const num = Number(inputValue);
    if (inputValue.trim() === "" || Number.isNaN(num)) return;

    let rawSteps = [];
    if (operation === "insert") {
      rawSteps = getInsertSteps(tree, num);
    } else if (operation === "search") {
      rawSteps = getSearchSteps(tree, num);
    } else if (operation === "delete") {
      rawSteps = getDeleteSteps(tree, num);
    }

    const mappedSteps = rawSteps.map((s) => ({
      tree: s.tree,
      highlight: { ...EMPTY_HIGHLIGHT, ...s.highlight },
      visitedValues: [],
      stackValues: [],
      message: s.message,
    }));

    setSteps(mappedSteps);
    setStepIndex(0);
    // Session pattern: final step's tree becomes the new current tree
    setTree(mappedSteps[mappedSteps.length - 1].tree);
    setInputValue("");
    setIsPlaying(mappedSteps.length > 1);
  };

  const handleRunTraversal = () => {
    const runners = {
      inorder: getInorderSteps,
      preorder: getPreorderSteps,
      postorder: getPostorderSteps,
    };
    const rawSteps = runners[traversalType](tree);

    const mappedSteps = rawSteps.map((s) => ({
      tree: s.root,
      highlight: {
        ...EMPTY_HIGHLIGHT,
        current: s.current,
        visited: s.visited.map((n) => n.id),
        onStack: s.stack.map((n) => n.id),
      },
      visitedValues: s.visited,
      stackValues: s.stack,
      message: s.message,
    }));

    setSteps(mappedSteps);
    setStepIndex(0);
    setIsPlaying(mappedSteps.length > 1);
  };

  const handleRandom = () => {
    const count = Math.floor(Math.random() * 6) + 7; // 7 to 12 nodes
    const uniqueValues = new Set();
    while (uniqueValues.size < count) {
      uniqueValues.add(Math.floor(Math.random() * 199) - 99);
    }
    const newTree = fromArray([...uniqueValues]);
    setIsPlaying(false);
    setTree(newTree);
    setSteps([
      {
        tree: newTree,
        highlight: EMPTY_HIGHLIGHT,
        visitedValues: [],
        stackValues: [],
        message: `Generated random BST with ${count} nodes.`,
      },
    ]);
    setStepIndex(0);
  };

  const handleSortedChain = () => {
    const newTree = fromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    setIsPlaying(false);
    setTree(newTree);
    setSteps([
      {
        tree: newTree,
        highlight: EMPTY_HIGHLIGHT,
        visitedValues: [],
        stackValues: [],
        message:
          "Inserted 1..10 in sorted order (degenerate O(n) chain). Try searching for 10!",
      },
    ]);
    setStepIndex(0);
  };

  const handleClear = () => {
    setIsPlaying(false);
    setTree(null);
    setSteps([
      {
        tree: null,
        highlight: EMPTY_HIGHLIGHT,
        visitedValues: [],
        stackValues: [],
        message: "Tree cleared.",
      },
    ]);
    setStepIndex(0);
  };

  const activeComplexity =
    operation === "search"
      ? complexity?.bstSearch
      : operation === "delete"
      ? complexity?.bstDelete
      : complexity?.bst;

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4">
      {/* Header & Policies */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            Binary Search Tree (BST)
          </h2>
          <p className="text-xs text-slate-400">
            BST search mirrors binary search on a sorted array • Delete Case 3 uses{" "}
            <span className="text-purple-400 font-medium">inorder successor</span>{" "}
            (smallest in right subtree) • Duplicates ignored • Max 15 nodes
          </p>
        </div>

        {activeComplexity && (
          <div className="rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300">
            Avg:{" "}
            <span className="font-mono text-emerald-400">
              {activeComplexity.time.average}
            </span>{" "}
            | Worst:{" "}
            <span className="font-mono text-amber-400">
              {activeComplexity.time.worst}
            </span>{" "}
            | Space:{" "}
            <span className="font-mono text-sky-400">
              {activeComplexity.space}
            </span>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Current
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Visited / Target
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Deleting
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Inorder Successor
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-400 bg-slate-800" /> On Stack
        </span>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-700 bg-slate-800/50 p-3">
        {/* Insert / Search / Delete */}
        <form onSubmit={handleOperationSubmit} className="flex items-center gap-2">
          <select
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            className="rounded border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          >
            <option value="insert">Insert</option>
            <option value="search">Search</option>
            <option value="delete">Delete</option>
          </select>

          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Value..."
            className="w-24 rounded border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          />

          <button
            type="submit"
            className="rounded bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500"
          >
            Go
          </button>
        </form>

        <div className="h-6 w-px bg-slate-700" />

        {/* Traversals */}
        <div className="flex items-center gap-2">
          <select
            value={traversalType}
            onChange={(e) => setTraversalType(e.target.value)}
            className="rounded border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="inorder">Inorder (L-N-R)</option>
            <option value="preorder">Preorder (N-L-R)</option>
            <option value="postorder">Postorder (L-R-N)</option>
          </select>
          <button
            type="button"
            onClick={handleRunTraversal}
            className="rounded bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-500"
          >
            Traverse
          </button>
        </div>

        <div className="h-6 w-px bg-slate-700" />

        {/* Presets */}
        <button
          type="button"
          onClick={handleRandom}
          className="rounded border border-slate-600 bg-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-600"
        >
          Random (7–12)
        </button>

        <button
          type="button"
          onClick={handleSortedChain}
          className="rounded border border-slate-600 bg-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-600"
        >
          Sorted Chain (1–10)
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="rounded border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700"
        >
          Clear
        </button>

        <div className="ml-auto text-xs text-slate-400">
          Nodes: {countNodes(activeStep.tree)}/15 | Height: {height(activeStep.tree)}
        </div>
      </div>

      {/* Status Message */}
      <div className="rounded-md border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-amber-300">
        {activeStep.message}
      </div>

      {/* Tree SVG + Recursion Stack */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-3">
          <TreeView root={activeStep.tree} highlight={activeStep.highlight} />
        </div>

        <div className="flex flex-col rounded-lg border border-slate-700 bg-slate-900/50 p-3">
          <div className="mb-2 flex items-center justify-between border-b border-slate-700 pb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Call Stack
            </span>
            <span className="text-xs text-slate-500">
              Depth: {activeStep.stackValues.length}
            </span>
          </div>

          <div className="flex flex-1 flex-col-reverse justify-start gap-1.5 overflow-y-auto">
            {activeStep.stackValues.length === 0 ? (
              <div className="my-auto text-center text-xs text-slate-500">
                Stack empty
              </div>
            ) : (
              activeStep.stackValues.map((item, idx) => {
                const isTop = idx === activeStep.stackValues.length - 1;
                return (
                  <div
                    key={`${item.id}-${idx}`}
                    className={`flex items-center justify-between rounded border px-3 py-1.5 font-mono text-sm ${
                      isTop
                        ? "border-amber-500 bg-amber-500/20 text-amber-200"
                        : "border-sky-700/70 bg-sky-950/40 text-sky-200"
                    }`}
                  >
                    <span>visit({item.value})</span>
                    {isTop && (
                      <span className="text-[10px] uppercase text-amber-400">
                        top
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Visited Output Chips */}
      <div className="rounded-lg border border-slate-700 bg-slate-900/50 p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Visited Output
        </div>
        <div className="flex min-h-[34px] flex-wrap items-center gap-1.5">
          {activeStep.visitedValues.length === 0 ? (
            <span className="text-xs text-slate-500">
              Run a traversal to see nodes fill in here...
            </span>
          ) : (
            activeStep.visitedValues.map((node, idx) => (
              <React.Fragment key={node.id}>
                <span className="rounded border border-emerald-500/50 bg-emerald-600/25 px-2.5 py-0.5 font-mono text-sm font-semibold text-emerald-300">
                  {node.value}
                </span>
                {idx < activeStep.visitedValues.length - 1 && (
                  <span className="text-slate-500">→</span>
                )}
              </React.Fragment>
            ))
          )}
        </div>
      </div>

      {/* Step Player */}
      <PlayerControls
        currentStep={stepIndex}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onStepForward={() =>
          setStepIndex((prev) => Math.min(prev + 1, steps.length - 1))
        }
        onStepBack={() => setStepIndex((prev) => Math.max(prev - 1, 0))}
        onReset={() => {
          setIsPlaying(false);
          setStepIndex(0);
        }}
      />
    </div>
  );
}