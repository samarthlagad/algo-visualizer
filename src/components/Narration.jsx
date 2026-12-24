const TONES = {
  info: { dot: 'bg-brand', border: 'border-l-brand', text: 'text-ink' },
  error: { dot: 'bg-swap', border: 'border-l-swap', text: 'text-swap' },
  success: { dot: 'bg-good', border: 'border-l-good', text: 'text-ink' },
};

/** The "what just happened" line under a visualization, styled like a console message. */
export default function Narration({ message, tone = 'info' }) {
  const t = TONES[tone] ?? TONES.info;
  return (
    <p
      role="status"
      aria-live="polite"
      className={`flex min-h-10 items-start gap-2.5 rounded-md border border-l-2 border-line bg-surface px-3 py-2 text-[13px] leading-relaxed transition-colors ${t.border} ${t.text}`}
    >
      <span className={`mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
      <span className="min-w-0">{message || 'Press Play, or step with the arrow keys.'}</span>
    </p>
  );
}
