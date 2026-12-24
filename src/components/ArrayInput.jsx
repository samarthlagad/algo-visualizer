import { useId } from 'react';
import Button from './Button';
import { parseArrayInput, INPUT_LIMITS } from '../engine/input/parseArrayInput';
import { PRESETS } from '../engine/input/presets';

/**
 * Custom array field with live validation, five presets and a reset button.
 * Fully controlled: the page owns the text, so typing never remounts anything.
 *
 * Props:
 *   text, onTextChange       the field's text
 *   onApply(values)          called with the validated array
 *   onPreset(patternKey)     one of the PRESETS keys
 *   onReset()                restore the default input
 *   activeSource             'default' | 'custom' | a PRESETS key (for the current-input chip)
 *   maxLength, disabled
 */
export default function ArrayInput({
  text,
  onTextChange,
  onApply,
  onPreset,
  onReset,
  activeSource,
  maxLength,
  disabled = false,
}) {
  const id = useId();
  const parsed = parseArrayInput(text, { maxLength });
  const messageId = `${id}-message`;
  const hintId = `${id}-hint`;

  const apply = () => {
    if (parsed.ok && !disabled) onApply(parsed.values);
  };

  const sourceLabel =
    activeSource === 'default'
      ? 'Default example'
      : activeSource === 'custom'
        ? 'Your input'
        : (PRESETS[activeSource] ?? '');

  return (
    <section className="panel" aria-label="Input array">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-raised px-3 py-1.5">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          Custom array
        </label>
        {sourceLabel && <span className="chip">Current input: {sourceLabel}</span>}
      </div>

      <div className="space-y-2 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            id={id}
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            value={text}
            disabled={disabled}
            placeholder="45, 12, 89, 3, 67, 21, 5"
            aria-invalid={!parsed.ok}
            aria-describedby={`${messageId} ${hintId}`}
            onChange={(e) => onTextChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                apply();
              }
            }}
            className="field min-w-[14rem] flex-1 font-mono text-[13px]"
          />
          <Button variant="primary" onClick={apply} disabled={disabled || !parsed.ok}>
            Use this array
          </Button>
          <Button onClick={onReset} disabled={disabled}>
            Reset to default
          </Button>
        </div>

        <p
          id={messageId}
          role={parsed.ok ? 'status' : 'alert'}
          className={`flex items-center gap-1.5 text-xs ${parsed.ok ? 'text-good' : 'text-swap'}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${parsed.ok ? 'bg-good' : 'bg-swap'}`} aria-hidden="true" />
          {parsed.ok
            ? `Valid input. ${parsed.count} element${parsed.count === 1 ? '' : 's'}.`
            : parsed.error}
        </p>
        <p id={hintId} className="text-[11.5px] text-faint">
          Whole numbers from {INPUT_LIMITS.min} to {INPUT_LIMITS.max}, separated by commas. Up to{' '}
          {maxLength} values. Press Enter to use it.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2">
        <span className="text-xs text-muted">Presets</span>
        <div role="group" aria-label="Input presets" className="flex flex-wrap gap-1.5">
          {Object.entries(PRESETS).map(([key, label]) => (
            <Button
              key={key}
              size="sm"
              disabled={disabled}
              aria-pressed={activeSource === key}
              onClick={() => onPreset(key)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
