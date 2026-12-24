export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Low-memory phone or data saver; set on <html> before first paint. */
export const isLite = () => "lite" in document.documentElement.dataset;
export const haptic = () => { try { navigator.vibrate?.([8, 40, 12]); } catch { /* unsupported */ } };
