export function ConceptBanner() {
  return (
    <div className="relative z-[60] flex min-h-[var(--banner-h)] py-1.5 items-center justify-center bg-ink px-4 text-center text-[0.75rem] font-semibold leading-tight text-cream">
      <p>
        Independent redesign concept by G. Studio. Not the official Mer-Nel&rsquo;s website. Orders here are demonstrations.
      </p>
    </div>
  );
}

export function OrderDisclosure({ className = "" }: { className?: string }) {
  return (
    <p
      role="note"
      className={`rounded-lg border border-choc/20 bg-cream-deep px-4 py-3 text-[0.875rem] leading-snug text-choc ${className}`}
    >
      <strong>Demonstration only.</strong> This is an independent G. Studio concept. Orders are saved to a demo database,
      are never charged, and are not sent to Mer-Nel&rsquo;s. Prices and sizes are placeholders.
    </p>
  );
}
