// src/pages/BSTPage.jsx
import React, { useState, useEffect } from "react";
import {
  fromArray,
  getInsertSteps,
  countNodes,
  height,
} from "../algorithms/tree/bst";
import TreeView from "../components/TreeView";
import PlayerControls from "../components/PlayerControls";
import { complexity } from "../data/complexity";

export default function BSTPage() {
  const [tree, setTree] = useState(() => fromArray([50, 30, 70, 20, 40, 60, 80]));
  const [inputValue, setInputValue] = useState("");
  const [steps, setSteps] = useState([
    {
      tree: fromArray([50, 30, 70, 20, 40, 60, 80]),
      current: null,
      target: null,
      message: "Loaded sample balanced BST. Duplicates are ignored on insert.",
    },
  ]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeStep = steps[stepIndex] || {
    tree,
    current: null,
    target: null,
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

    const newSteps = getInsertSteps(tree, num);
    setSteps(newSteps);
    setStepIndex(0);
    setTree(newSteps[newSteps.length - 1].tree);
    setInputValue("");
    setIsPlaying(newSteps.length > 1);
  };

  const handleRandom = () => {
    const count = Math.floor(Math.random() * 6) + 7; // 7 to 12 nodes
    const uniqueValues = new Set();
    while (uniqueValues.size < count) {
      uniqueValues.add(Math.floor(Math.random() * 199) - 99); // -99 to 99
    }
    const newTree = fromArray([...uniqueValues]);
    setIsPlaying(false);
    setTree(newTree);
    setSteps([
      {
        tree: newTree,
        current: null,
        target: null,
        message: `Generated random BST with ${count} nodes (duplicates ignored).`,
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
        current: null,
        target: null,
        message: "Tree cleared.",
      },
    ]);
    setStepIndex(0);
  };

  const info = complexity.bst;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            Binary Search Tree (BST)
          </h2>
          <p className="text-sm text-slate-400">
            Duplicate policy: duplicates are ignored. Max capacity: 15 nodes.
          </p>
        </div>
        {info && (
          <div className="rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs text-slate-300">
            Avg: <span className="font-mono text-emerald-400">{info.time.average}</span>{" "}
            | Worst: <span className="font-mono text-amber-400">{info.time.worst}</span>{" "}
            | Space: <span className="font-mono text-sky-400">{info.space}</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-700 bg-slate-800/50 p-3">
        <form onSubmit={handleInsert} className="flex items-center gap-2">
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Value (e.g. -5, 0, 42)"
            className="w-44 rounded border border-slate-600 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-500"
          >
            Insert
          </button>
        </form>

        <button
          type="button"
          onClick={handleRandom}
          className="rounded border border-slate-600 bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-100 hover:bg-slate-600"
        >
          Random Tree (7–12)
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

      {/* SVG Canvas */}
      <TreeView
        root={activeStep.tree}
        current={activeStep.current}
        target={activeStep.target}
      />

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