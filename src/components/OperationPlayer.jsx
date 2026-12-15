import { useEffect } from 'react';
import { usePlayer } from '../hooks/usePlayer';
import Narration from './Narration';
import PlayerControls from './PlayerControls';

/**
 * Plays the steps of one data-structure operation. Mount it with a new `key`
 * for every operation so playback restarts from step 0 (and auto-plays).
 *
 * render(step) draws the structure for the current step.
 * extra(step)  optional content under the visualization (panels, code, chips).
 */
export default function OperationPlayer({ steps, autoPlay = true, render, extra }) {
  const { index, isPlaying, delay, play, next, prev, reset, togglePlay, seek, loop, setLoop, setDelay } =
    usePlayer(steps.length);

  useEffect(() => {
    if (autoPlay && steps.length > 1) play();
  }, [autoPlay, steps.length, play]);

  const step = steps[Math.min(index, steps.length - 1)];

  return (
    <div className="space-y-4">
      <Narration message={step.message} tone={step.error ? 'error' : 'info'} />
      {render(step)}
      {extra?.(step)}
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
