import { flushSync } from "react-dom";

/** Navigate with a shared-image View Transition where supported; fall back without blocking. */
export function navigateWithViewTransition(navigate: () => void) {
  if (typeof document === "undefined") {
    navigate();
    return;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => { finished: Promise<void> };
  };
  if (!doc.startViewTransition || reduced) {
    navigate();
    return;
  }
  try {
    const transition = doc.startViewTransition(() => flushSync(navigate));
    void transition.finished.catch(() => undefined);
  } catch {
    navigate();
  }
}
