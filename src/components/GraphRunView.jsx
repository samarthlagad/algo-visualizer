import { useMemo } from 'react';
import { usePlayer } from '../hooks/usePlayer';
import GraphCanvas from './GraphCanvas';
import TraversalPanel from './TraversalPanel';
import PlayerControls from './PlayerControls';
import Narration from './Narration';
import Legend from './Legend';
import Button from './Button';

const noop = () => {};

/**
 * Read-only replay of a BFS or DFS run. The graph is a snapshot taken when
 * Run was pressed, so editing can never desync from the recorded steps.
 */
export default function GraphRunView({ run, onExit }) {
  const { steps, nodes, edges, directed, algo, start } = run;
  const { index, isPlaying, delay, setDelay, togglePlay, seek, loop, setLoop, next, prev, reset } =
    usePlayer(steps.length);

  const step = steps[index] ?? steps[0];
  const isQueue = algo === 'bfs';
  const isDone = index === steps.length - 1;

  // Edges that discovered each node, accumulated up to the current step
  const treeEdges = useMemo(
    () =>
      steps
        .slice(0, index + 1)
        .map((s) => s.treeEdge)
        .filter(Boolean),
    [steps, index]
  );

  const highlight = {
    current: step.current,
    visited: step.visited,
    discovered: step.discovered,
    treeEdges,
  };

  return (
    <div className="space-y-4">
      <Narration message={step.message} tone={isDone ? 'success' : 'info'} />

      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <GraphCanvas
          nodes={nodes}
          edges={edges}
          directed={directed}
          mode="view"
          selected={null}
          highlight={highlight}
          onAddNode={noop}
          onSelectNode={noop}
          onMoveNode={noop}
          onDeleteNode={noop}
          onDeleteEdge={noop}
          onClearSelection={noop}
        />
        <TraversalPanel
          kind={isQueue ? 'queue' : 'stack'}
          items={isQueue ? step.queue ?? [] : step.stack ?? []}
          visited={step.visited}
          current={step.current}
          done={isDone}
        />
      </div>

      <Legend
        items={[
          { color: 'compare', label: 'Visiting now' },
          { color: 'good', label: 'Visited (green edges show how each was reached)' },
          { color: 'range', label: `Waiting in the ${isQueue ? 'queue' : 'stack'}` },
          { color: 'idle', label: 'Not found yet' },
        ]}
      />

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
      >
        <span className="chip">
          {isQueue ? 'Breadth-first' : 'Depth-first'} from {start}
        </span>
        <Button size="sm" onClick={onExit}>
          Edit graph
        </Button>
      </PlayerControls>
    </div>
  );
}
