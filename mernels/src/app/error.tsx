"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="px-[var(--gutter)] py-28" role="alert">
      <p className="eyebrow text-red">Something went wrong</p>
      <h1 className="display h-lg mt-3 text-choc">This page could not load.</h1>
      <p className="mt-4 text-choc/75">Nothing was submitted. Try again in a moment.</p>
      <button onClick={reset} className="btn btn-red mt-8">Try again</button>
    </div>
  );
}
