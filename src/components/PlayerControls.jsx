import { useEffect } from 'react';
import Button from './Button';

const MAX_DELAY = 1000;

function isTyping(target) {
  const tag = target?.tagName;
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON';
}

export default function PlayerControls({
  isPlaying,
  index,
  total,
  delay,
  onToggle,
  onPrev,
  onNext,
  onReset,
  onSeek,
  onDelayChange,
  children,
}) {
  const hasSteps = total > 1;
  const isAtEnd = !hasSteps || index >= total - 1;
  const speedValue = MAX_DELAY - delay;

  // Keyboard shortcuts: Space = play/pause, arrows = step, R = reset
  useEffect(() => {
    const onKey = (e) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Space' && hasSteps) {
        e.preventDefault();
        onToggle?.();
      } else if (e.key === 'ArrowRight' && !isAtEnd) {
        onNext?.();
      } else if (e.key === 'ArrowLeft' && index > 0) {
        onPrev?.();
      } else if (e.key.toLowerCase() === 'r') {
        onReset?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasSteps, isAtEnd, index, onToggle, onNext, onPrev, onReset]);

  return (
    <div className="sticky bottom-3 z-20 space-y-3 rounded-xl border border-line-strong bg-surface p-3 shadow-lg shadow-ink/10">
      {/* Row 1: transport + scrubber + speed */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <Button onClick={onPrev} disabled={index === 0} aria-label="Previous step" title="Previous step (←)">
            ◀
          </Button>
          <Button
            variant="primary"
            onClick={onToggle}
            disabled={!hasSteps}
            className="w-24"
            title="Play / pause (Space)"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </Button>
          <Button onClick={onNext} disabled={isAtEnd} aria-label="Next step" title="Next step (→)">
            ▶
          </Button>
          <Button onClick={onReset} disabled={index === 0 && !isPlaying} title="Back to start (R)">
            Reset
          </Button>
        </div>

        <div className="flex min-w-[10rem] flex-1 items-center gap-3">
          <input
            type="range"
            min="0"
            max={Math.max(0, total - 1)}
            value={index}
            disabled={!hasSteps || !onSeek}
            onChange={(e) => onSeek?.(Number(e.target.value))}
            aria-label="Step"
            className="w-full"
          />
          <span className="whitespace-nowrap font-mono text-xs text-muted">
            {total > 0 ? index + 1 : 0} / {total}
          </span>
        </div>

        <label className="flex items-center gap-2 text-sm text-muted">
          <span>Speed</span>
          <input
            type="range"
            min="50"
            max="950"
            step="50"
            value={speedValue}
            onChange={(e) => onDelayChange(MAX_DELAY - Number(e.target.value))}
            aria-label="Playback speed"
            className="w-28"
          />
        </label>
      </div>

      {/* Row 2: page-specific setup controls (New array, size, ...) */}
      {children && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
          {children}
        </div>
      )}
    </div>
  );
}
