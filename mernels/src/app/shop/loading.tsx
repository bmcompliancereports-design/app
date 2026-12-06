export default function Loading() {
  return (
    <div className="px-[var(--gutter)] pb-24 pt-16" aria-busy="true" aria-live="polite">
      <p className="sr-only">Loading cakes…</p>
      <div className="h-16 w-2/3 max-w-xl animate-pulse rounded bg-choc/10" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="aspect-square animate-pulse rounded bg-choc/10" />)}
      </div>
    </div>
  );
}
