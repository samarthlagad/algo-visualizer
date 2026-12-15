// src/pages/BSTPage.jsx
import React, { useState, useEffect } from "react";
import { fromArray, countNodes, height } from "../algorithms/tree/bst";
import {
  getInsertSteps,
  getSearchSteps,
  getDeleteSteps,
} from "../algorithms/tree/bstSteps";
import {
  getInorderSteps,
  getPreorderSteps,
  getPostorderSteps,
} from "../algorithms/tree/traversals";
import { usePlayer } from "../hooks/usePlayer";
import TreeView from "../components/TreeView";
import PlayerControls from "../components/PlayerControls";
import PageHeader from "../components/PageHeader";
import Narration from "../components/Narration";
import Legend from "../components/Legend";
import { complexity } from "../data/complexity";

const EMPTY_HIGHLIGHT = {
  current: null,
  visited: [],
  onStack: [],
  deleting: null,
  successor: null,
};

function BSTSession({ steps, autoPlay }) {
  const player = usePlayer(steps.length);
  const { index, play } = player;
  const { isPlaying, delay, togglePlay, next, prev, reset, seek, loop, setLoop, setDelay } = player;

  useEffect(() => {
    if (autoPlay && steps.length > 1) {
      play();
    }
  }, [autoPlay, steps.length, play]);

  const activeStep = steps[index] || steps[0];

  return (
    <div className="space-y-5">
      <Narration message={activeStep.message} />

      {/* Tree SVG + Recursion Stack */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="md:col-span-3">
          <TreeView root={activeStep.tree} highlight={activeStep.highlight} />
        </div>

        <div className="panel flex flex-col p-3">
          <div className="mb-2 flex items-center justify-between border-b border-line-strong pb-1.5">
            <span className="text-sm font-semibold text-ink">
              Call stack
            </span>
            <span className="text-xs text-faint">
              Depth: {activeStep.stackValues.length}
            </span>
          </div>

          <div className="flex flex-1 flex-col-reverse justify-start gap-1.5 overflow-y-auto">
            {activeStep.stackValues.length === 0 ? (
              <div className="my-auto text-center text-xs text-faint">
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
                        ? "border-compare bg-compare/20 text-compare"
                        : "border-range/70 bg-range/40 text-range"
                    }`}
                  >
                    <span>visit({item.value})</span>
                    {isTop && (
                      <span className="text-[10px] text-compare">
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
      <div className="panel p-3">
        <div className="mb-2 text-sm font-semibold text-ink">
          Visit order
        </div>
        <div className="flex min-h-[34px] flex-wrap items-center gap-1.5">
          {activeStep.visitedValues.length === 0 ? (
            <span className="text-xs text-faint">
              Run a traversal and the nodes appear here in the order they are visited.
            </span>
          ) : (
            activeStep.visitedValues.map((node, idx) => (
              <React.Fragment key={node.id}>
                <span className="rounded border border-good/50 bg-good/25 px-2.5 py-0.5 font-mono text-sm font-semibold text-good">
                  {node.value}
                </span>
                {idx < activeStep.visitedValues.length - 1 && (
                  <span className="text-faint">→</span>
                )}
              </React.Fragment>
            ))
          )}
        </div>
      </div>

      {/* Shared Project PlayerControls */}
      <PlayerControls
        isPlaying={isPlaying}
        index={index}
        total={steps.length}
        delay={delay}
        onToggle={togglePlay}
        onPrev={prev}
        onNext={next}
        onReset={reset}
        onSeek={seek}
        loop={loop}
        onLoopChange={setLoop}
        onDelayChange={setDelay}
      />
    </div>
  );
}

export default function BSTPage() {
  const initialTree = fromArray([50, 30, 70, 20, 40, 60, 80]);
  const [tree, setTree] = useState(initialTree);
  const [operation, setOperation] = useState("insert");
  const [inputValue, setInputValue] = useState("");
  const [traversalType, setTraversalType] = useState("inorder");

  const [session, setSession] = useState({
    runId: 0,
    autoPlay: false,
    steps: [
      {
        tree: initialTree,
        highlight: EMPTY_HIGHLIGHT,
        visitedValues: [],
        stackValues: [],
        message:
          "Loaded sample BST (50, 30, 70, 20, 40, 60, 80). Choose Insert, Search, or Delete.",
      },
    ],
  });

  const startSession = (mappedSteps, nextTree, autoPlay = true) => {
    setTree(nextTree);
    setSession((prev) => ({
      runId: prev.runId + 1,
      autoPlay,
      steps: mappedSteps,
    }));
  };

  const handleOperationSubmit = (e) => {
    e.preventDefault();
    const num = Number(inputValue);
    if (inputValue.trim() === "" || Number.isNaN(num)) return;

    const runners = {
      insert: getInsertSteps,
      search: getSearchSteps,
      delete: getDeleteSteps,
    };
    const rawSteps = runners[operation](tree, num);

    const mappedSteps = rawSteps.map((s) => ({
      tree: s.tree,
      highlight: { ...EMPTY_HIGHLIGHT, ...s.highlight },
      visitedValues: [],
      stackValues: [],
      message: s.message,
    }));

    setInputValue("");
    startSession(mappedSteps, mappedSteps[mappedSteps.length - 1].tree, true);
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

    startSession(mappedSteps, tree, true);
  };

  const handleRandom = () => {
    const count = Math.floor(Math.random() * 6) + 7;
    const uniqueValues = new Set();
    while (uniqueValues.size < count) {
      uniqueValues.add(Math.floor(Math.random() * 199) - 99);
    }
    const newTree = fromArray([...uniqueValues]);
    startSession(
      [
        {
          tree: newTree,
          highlight: EMPTY_HIGHLIGHT,
          visitedValues: [],
          stackValues: [],
          message: `Generated random BST with ${count} nodes.`,
        },
      ],
      newTree,
      false
    );
  };

  const handleSortedChain = () => {
    const newTree = fromArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    startSession(
      [
        {
          tree: newTree,
          highlight: EMPTY_HIGHLIGHT,
          visitedValues: [],
          stackValues: [],
          message:
            "Inserted 1..10 in sorted order (degenerate O(n) chain). Try searching for 10!",
        },
      ],
      newTree,
      false
    );
  };

  const handleClear = () => {
    startSession(
      [
        {
          tree: null,
          highlight: EMPTY_HIGHLIGHT,
          visitedValues: [],
          stackValues: [],
          message: "Tree cleared.",
        },
      ],
      null,
      false
    );
  };

  const activeComplexity =
    operation === "search"
      ? complexity?.bstSearch
      : operation === "delete"
      ? complexity?.bstDelete
      : complexity?.bst;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Binary search tree"
        subtitle="Smaller values go left, larger go right. Insert, search and delete, then run a traversal. Duplicates are ignored and the tree holds up to 15 nodes."
      >
        {activeComplexity && (
          <>
            <span className="chip">Average <strong className="font-mono text-good">{activeComplexity.time.average}</strong></span>
            <span className="chip">Worst <strong className="font-mono text-compare">{activeComplexity.time.worst}</strong></span>
            <span className="chip">Space <strong className="font-mono text-range">{activeComplexity.space}</strong></span>
          </>
        )}
      </PageHeader>

      <Legend
        items={[
          { color: 'compare', label: 'Current' },
          { color: 'good', label: 'Visited or target' },
          { color: 'swap', label: 'Being deleted' },
          { color: 'pivot', label: 'Inorder successor' },
          { color: 'range', label: 'On call stack' },
        ]}
      />

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3 panel p-3">
        <form onSubmit={handleOperationSubmit} className="flex items-center gap-2">
          <select
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            className="field"
          >
            <option value="insert">Insert</option>
            <option value="search">Search</option>
            <option value="delete">Delete</option>
          </select>

          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Value"
            className="w-24 rounded border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand focus:outline-none"
          />

          <button
            type="submit"
            className="btn btn-primary btn-sm"
          >
            Run
          </button>
        </form>

        <div className="h-6 w-px bg-line" />

        <div className="flex items-center gap-2">
          <select
            value={traversalType}
            onChange={(e) => setTraversalType(e.target.value)}
            className="field"
          >
            <option value="inorder">Inorder (L-N-R)</option>
            <option value="preorder">Preorder (N-L-R)</option>
            <option value="postorder">Postorder (L-R-N)</option>
          </select>
          <button
            type="button"
            onClick={handleRunTraversal}
            className="btn btn-sm"
          >
            Traverse
          </button>
        </div>

        <div className="h-6 w-px bg-line" />

        <button
          type="button"
          onClick={handleRandom}
          className="btn btn-sm"
        >
          Random tree
        </button>

        <button
          type="button"
          onClick={handleSortedChain}
          className="btn btn-sm"
        >
          Sorted chain (1 to 10)
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="btn btn-sm"
        >
          Clear
        </button>

        <div className="ml-auto text-xs text-muted">
          Nodes {countNodes(tree)} of 15, height {height(tree)}
        </div>
      </div>

      {/* Keyed Playback Session */}
      <BSTSession
        key={session.runId}
        steps={session.steps}
        autoPlay={session.autoPlay}
      />
    </div>
  );
}