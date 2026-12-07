import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { reelAsset, reelFrames } from "../assets/images";

export interface ReelHandle {
  /** Jump to a time (seconds) in the 0 to 4.90 s open sequence. Used for scroll scrubbing. */
  seek: (t: number) => void;
  /** Play the open sequence once and hold on the open frame (RED_BOX_MOTION_SPEC pattern B). */
  playOnce: () => void;
}

/** VP9 alpha WebM does not decode on Safari/iOS: use the frame-sequence canvas there (or with ?reel=frames). */
function needsFrameFallback() {
  if (typeof window === "undefined") return false;
  if (/[?&]reel=frames/.test(window.location.search)) return true;
  const v = document.createElement("video");
  const can = v.canPlayType('video/webm; codecs="vp9"');
  const safari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
  return !can || safari;
}

/**
 * Transparent Mer-Nel's red-box unboxing clip. Exposes seek() for ScrollTrigger scrubbing.
 * `still` renders only the open-frame image (reduced motion), as the spec requires.
 */
const BoxReel = forwardRef<ReelHandle, { className?: string; still?: boolean }>(function BoxReel({ className = "", still = false }, ref) {
  const [fallback] = useState(needsFrameFallback);
  const [url, setUrl] = useState<string>("");
  const [ready, setReady] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const lastIdx = useRef(-1);
  const raf = useRef(0);

  // Inline data: URIs are turned into a Blob URL so seeking is cheap and reliable.
  useEffect(() => {
    if (still || fallback) return;
    let revoke = "";
    let dead = false;
    const src = reelAsset.webm;
    if (src.startsWith("data:")) {
      fetch(src).then((r) => r.blob()).then((b) => {
        if (dead) return;
        revoke = URL.createObjectURL(b);
        setUrl(revoke);
      });
    } else setUrl(src);
    return () => { dead = true; if (revoke) URL.revokeObjectURL(revoke); };
  }, [still, fallback]);

  // Frame-sequence fallback preload
  useEffect(() => {
    if (still || !fallback) return;
    images.current = reelFrames.map((s) => { const i = new Image(); i.decoding = "async"; i.src = s; return i; });
    images.current[0].onload = () => { draw(0); setReady(true); };
    return () => { images.current = []; };
  }, [still, fallback]);

  function draw(i: number) {
    const c = canvas.current;
    const img = images.current[i];
    if (!c || !img || !img.complete) return;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    lastIdx.current = i;
  }

  useImperativeHandle(ref, () => ({
    seek(t: number) {
      const clamped = Math.max(0, Math.min(reelAsset.openTime, t));
      if (fallback) {
        const n = reelFrames.length;
        const i = Math.round((clamped / reelAsset.openTime) * (n - 1));
        if (i !== lastIdx.current) draw(i);
      } else if (video.current && video.current.readyState >= 2 && Math.abs(video.current.currentTime - clamped) > 0.02) {
        video.current.currentTime = clamped;
      }
    },
    playOnce() {
      cancelAnimationFrame(raf.current);
      const end = reelAsset.openTime;
      if (fallback) {
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(end, (now - start) / 1000);
          const n = reelFrames.length;
          const i = Math.round((t / end) * (n - 1));
          if (i !== lastIdx.current) draw(i);
          if (t < end) raf.current = requestAnimationFrame(step);
        };
        raf.current = requestAnimationFrame(step);
        return;
      }
      const v = video.current;
      if (!v) return;
      v.currentTime = 0;
      void v.play().catch(() => { v.currentTime = end; });
      const watch = () => {
        if (v.currentTime >= end) { v.pause(); v.currentTime = end; return; }
        raf.current = requestAnimationFrame(watch);
      };
      raf.current = requestAnimationFrame(watch);
    },
  }), [fallback]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const box = { aspectRatio: `${reelAsset.width} / ${reelAsset.height}` };
  if (still) {
    return (
      <div className={`relative max-w-full ${className}`} style={box}>
        <img src={reelAsset.open} width={reelAsset.width} height={reelAsset.height} alt={reelAsset.alt} className="reel-shadow h-full w-full object-contain" />
      </div>
    );
  }
  return (
    <div className={`relative max-w-full ${className}`} style={box}>
      {fallback ? (
        <canvas ref={canvas} width={480} height={639} role="img" aria-label={reelAsset.alt} className="reel-shadow h-full w-full object-contain" />
      ) : (
        <video
          ref={video}
          src={url || undefined}
          muted
          playsInline
          preload="auto"
          aria-label={reelAsset.alt}
          onLoadedData={() => { if (video.current) video.current.currentTime = 0.001; setReady(true); }}
          className="reel-shadow h-full w-full object-contain"
        />
      )}
      {/* closed-box still shows until the first frame is decoded (the clip is transparent, so it must not overlap afterwards) */}
      <img
        src={reelAsset.closed}
        width={reelAsset.width}
        height={reelAsset.height}
        alt=""
        aria-hidden="true"
        className="reel-shadow pointer-events-none absolute inset-0 h-full w-full object-contain"
        style={{ opacity: ready ? 0 : 1 }}
      />
    </div>
  );
});

export default BoxReel;
