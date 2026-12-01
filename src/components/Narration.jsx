/** One consistent "what just happened" strip used under every visualization. */
export default function Narration({ message, tone = 'info' }) {
  const tones = {
    info: 'border-line text-ink',
    error: 'border-swap/50 text-swap',
    success: 'border-good/50 text-good',
  };
  return (
    <p
      role="status"
      aria-live="polite"
      className={`min-h-[2.75rem] rounded-lg border bg-surface px-4 py-2.5 text-sm ${tones[tone] ?? tones.info}`}
    >
      {message || 'Press Play, or step with the arrow keys.'}
    </p>
  );
}
