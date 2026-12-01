// src/pages/BSTPage.jsx
import React, { useState, useEffect } from "react";
import {
  fromArray,
  getInsertSteps,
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

export default function BSTPage() {
  const [tree, setTree] = useState(() =>
    fromArray([50, 30, 70, 20, 40, 60, 80])
  );
  const [inputValue, setInputValue] = useState("");
  const [traversalType, setTraversalType] = useState("inorder");

  const [steps, setSteps] = useState(() => [
    {
      tree: fromArray([50, 30, 70, 20, 40, 60, 80]),
      highlight: { current: null, visited: [], onStack: [] },
      visitedValues: [],
      stackValues: [],
      message: "Loaded sample BST (50, 30, 70, 20, 40, 60, 80). Insert a value or run a traversal.",
    },
  ]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeStep = steps[stepIndex] || {
    tree,
    highlight: { current: null, visited: [], onStack: [] },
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
    }, 650);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length]);

  const handleInsert = (e) => {
    e.preventDefault();
    const num = Number(inputValue);
    if (inputValue.trim() === "" || Number.isNaN(num)) return;

    const rawSteps = getInsertSteps(tree, num);
    const mappedSteps = rawSteps.map((s) => ({
      tree: s.tree,
      highlight: s.highlight,
      visitedValues: [],
      stackValues: [],
      message: s.message,
    }));

    setSteps(mappedSteps);
    setStepIndex(0);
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
        highlight: { current: null, visited: [], onStack: [] },
        visitedValues: [],
        stackValues: [],
        message: `Generated random BST with ${count} nodes.`,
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
        highlight: { current: null, visited: [], onStack: [] },
        visitedValues: [],
        stackValues: [],
        message: "Tree cleared.",
      },
    ]);
    setStepIndex(0);
  };

  const info = complexity?.bst;

  return (
    <div className="mx-auto max-w-5xl space-y-5 p-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            Binary Search Tree (BST)
          </h2>
          <p className="text-sm text-slate-400">
            Duplicates ignored • Max 15 nodes • Amber: Current • Green: Visited • Blue ring: On stack
          </p>
        </div>
        {info && (
          <div className="rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300">
            Search/Insert: <span className="font-mono text-emerald-400">{info.time.average}</span>{" "}
            | Traversal: <span className="font-mono text-sky-400">O(n)</span>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-700 bg-slate-800/50 p-3">
        <form onSubmit={handleInsert} className="flex items-center gap-2">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Value..."
            className="w-28 rounded border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500"
          >
            Insert
          </button>
        </form>

        <div className="h-6 w-px bg-slate-700" />

        {/* Traversal Controls */}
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
            Run
          </button>
        </div>

        <div className="h-6 w-px bg-slate-700" />

        <button
          type="button"
          onClick={handleRandom}
          className="rounded border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-600"
        >
          Random (7–12)
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-300 hover:bg-slate-700"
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

      {/* Main Split: Tree SVG + Recursion Stack */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-3">
          <TreeView root={activeStep.tree} highlight={activeStep.highlight} />
        </div>

        {/* Recursion Call Stack Sidebar */}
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
                <span className="rounded bg-emerald-600/25 border border-emerald-500/50 px-2.5 py-0.5 font-mono text-sm font-semibold text-emerald-300">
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