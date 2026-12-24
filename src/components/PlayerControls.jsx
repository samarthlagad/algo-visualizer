import { useEffect } from 'react';
import Icon from './icons';

const MAX_DELAY = 1000;
const MIN_SPEED = 50;
const MAX_SPEED = 950;
const NORMAL_DELAY = 650; // the default speed, shown as 1.0x

function isTyping(target) {
  const tag = target?.tagName;
  return tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'BUTTON';
}

function IconButton({ icon, label, shortcut, onClick, disabled, pressed, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      aria-keyshortcuts={shortcut}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={`btn btn-icon text-muted hover:text-ink ${className}`}
    >
      <Icon name={icon} size={16} />
    </button>
  );
}

/**
 * The debugger-style transport bar. Play is the primary control; the rest are quieter.
 * Keyboard: Space play/pause, Left/Right step, Home/End jump, L loop, R reset.
 */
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
  loop = false,
  onLoopChange,
  onDelayChange,
  children,
}) {
  const hasSteps = total > 1;
  const isAtEnd = !hasSteps || index >= total - 1;
  const speedValue = MAX_DELAY - delay;
  const speedLabel = `${(NORMAL_DELAY / delay).toFixed(1)}x`;
  const stepPct = hasSteps ? (index / (total - 1)) * 100 : 0;
  const speedPct = ((speedValue - MIN_SPEED) / (MAX_SPEED - MIN_SPEED)) * 100;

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
      } else if (e.key === 'Home' && onSeek) {
        e.preventDefault();
        onSeek(0);
      } else if (e.key === 'End' && onSeek) {
        e.preventDefault();
        onSeek(total - 1);
      } else if (e.key.toLowerCase() === 'l' && onLoopChange) {
        onLoopChange(!loop);
      } else if (e.key.toLowerCase() === 'r') {
        onReset?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasSteps, isAtEnd, index, total, loop, onToggle, onNext, onPrev, onReset, onSeek, onLoopChange]);

  return (
    <div
      role="group"
      aria-label="Playback controls"
      className="sticky bottom-2 z-20 rounded-md border border-line-strong bg-raised shadow-[0_10px_30px_-12px_rgba(0,0,0,0.55)]"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2">
        <div className="flex items-center gap-1">
          {onSeek && (
            <IconButton icon="first" label="First step" shortcut="Home" onClick={() => onSeek(0)} disabled={index === 0} />
          )}
          <IconButton icon="prev" label="Previous step" shortcut="ArrowLeft" onClick={onPrev} disabled={index === 0} />

          <button
            type="button"
            onClick={onToggle}
            disabled={!hasSteps}
            aria-keyshortcuts="Space"
            title="Play or pause (Space)"
            className="btn btn-primary mx-1 h-8 w-[5.5rem]"
          >
            <Icon name={isPlaying ? 'pause' : 'play'} size={14} />
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          <IconButton icon="next" label="Next step" shortcut="ArrowRight" onClick={onNext} disabled={isAtEnd} />
          {onSeek && (
            <IconButton icon="last" label="Last step" shortcut="End" onClick={() => onSeek(total - 1)} disabled={isAtEnd} />
          )}

          <span className="mx-1.5 h-5 w-px bg-line-strong" aria-hidden="true" />

          <IconButton icon="reset" label="Reset" shortcut="R" onClick={onReset} disabled={index === 0 && !isPlaying} />
          {onLoopChange && (
            <IconButton
              icon="loop"
              label="Loop"
              shortcut="L"
              pressed={loop}
              onClick={() => onLoopChange(!loop)}
              className={loop ? 'text-brand' : ''}
            />
          )}
        </div>

        <div className="flex min-w-[11rem] flex-1 items-center gap-3">
          <input
            type="range"
            min="0"
            max={Math.max(0, total - 1)}
            value={index}
            disabled={!hasSteps || !onSeek}
            onChange={(e) => onSeek?.(Number(e.target.value))}
            aria-label="Step"
            style={{ '--pct': `${stepPct}%` }}
            className="w-full"
          />
          <span className="whitespace-nowrap font-mono text-xs tabular-nums text-muted">
            {total > 0 ? index + 1 : 0} / {total}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-muted">
          <Icon name="speed" size={15} />
          <input
            type="range"
            min={MIN_SPEED}
            max={MAX_SPEED}
            step="50"
            value={speedValue}
            onChange={(e) => onDelayChange(MAX_DELAY - Number(e.target.value))}
            aria-label="Playback speed"
            title="Playback speed"
            style={{ '--pct': `${speedPct}%` }}
            className="w-24"
          />
          <span className="w-9 font-mono tabular-nums text-ink">{speedLabel}</span>
        </label>
      </div>

      {children && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-3 py-2">{children}</div>
      )}
    </div>
  );
}
