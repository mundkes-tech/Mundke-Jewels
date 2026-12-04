/** Shown at the foot of policy pages: this is a portfolio demo, not a real business. */
export default function SampleNote({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-3 text-xs tracking-wide text-muted ${className}`}>
      <span aria-hidden className="h-px w-6 bg-gold/70" />
      Sample content for a demo store.
    </p>
  );
}
