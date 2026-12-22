"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, type MotionValue } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export interface FrameManifest {
  count: number;
  width: number;
  height: number;
  pattern: string;
  fps?: number;
  source?: string;
  totalBytes?: number;
}

interface HeroSequenceProps {
  /** Normalized scroll progress (0..1) from the hero scroll container */
  progress: MotionValue<number>;
  basePath?: string;
}

function formatFrameUrl(basePath: string, pattern: string, oneBasedIndex: number): string {
  const padded = pattern.replace(/%0(\d+)d/, (_, width: string) =>
    String(oneBasedIndex).padStart(Number(width), "0"),
  );
  return `${basePath}/${padded}`;
}

export function HeroSequence({
  progress,
  basePath = "/frames/hero",
}: HeroSequenceProps) {
  const reduced = usePrefersReducedMotion();
  const [manifest, setManifest] = useState<FrameManifest | null>(null);
  const [readyCanvas, setReadyCanvas] = useState(false);
  const [pct, setPct] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const tiltXRaw = useMotionValue(0);
  const tiltYRaw = useMotionValue(0);
  const rotateX = useSpring(tiltXRaw, { stiffness: 180, damping: 26 });
  const rotateY = useSpring(tiltYRaw, { stiffness: 180, damping: 26 });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${basePath}/manifest.json`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          console.warn(`[HeroSequence] Manifest returned HTTP ${res.status}.`);
          return null;
        }
        const json: unknown = await res.json();
        if (typeof json !== "object" || json === null) {
          console.warn("[HeroSequence] Manifest payload is not an object.");
          return null;
        }
        const candidate = json as Partial<FrameManifest>;
        if (
          typeof candidate.count !== "number" ||
          candidate.count < 1 ||
          typeof candidate.width !== "number" ||
          typeof candidate.height !== "number" ||
          typeof candidate.pattern !== "string"
        ) {
          console.warn("[HeroSequence] Invalid frame manifest shape.");
          return null;
        }
        return candidate as FrameManifest;
      })
      .then((parsed) => {
        if (!controller.signal.aborted && parsed) {
          setManifest(parsed);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.warn("[HeroSequence] Failed to load manifest:", error);
      });

    return () => controller.abort();
  }, [basePath]);

  useEffect(() => {
    if (!manifest || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = manifest.count;
    const images: HTMLImageElement[] = new Array(count);

    let cancelled = false;
    let rafId = 0;
    let currentFrame = 0;
    let drawnFrame = -1;

    const drawFrame = (img: HTMLImageElement) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.clearRect(0, 0, targetW, targetH);

      // Cover crop keeps warm studio background edge-to-edge inside frame
      const scale = Math.max(targetW / img.naturalWidth, targetH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (targetW - drawW) * 0.5;
      const offsetY = (targetH - drawH) * 0.5;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const loadFrame = (idx: number, onLoad?: () => void) => {
      const img = new Image();
      img.decoding = "async";
      img.src = formatFrameUrl(basePath, manifest.pattern, idx + 1);
      img.onload = () => {
        if (!cancelled) {
          onLoad?.();
        }
      };
      img.onerror = () => {
        if (!cancelled) {
          console.warn(`[HeroSequence] Failed to load frame ${idx + 1}.`);
        }
      };
      images[idx] = img;
    };

    loadFrame(0, () => {
      drawFrame(images[0]);
      drawnFrame = 0;
      setReadyCanvas(true);
    });

    const preloadRest = () => {
      for (let i = 1; i < count; i += 1) {
        if (cancelled) return;
        loadFrame(i);
      }
    };

    const usedIdle = typeof window.requestIdleCallback === "function";
    const idleHandle = usedIdle
      ? window.requestIdleCallback(preloadRest)
      : window.setTimeout(preloadRest, 120);

    const tick = () => {
      rafId = 0;
      if (cancelled) return;

      const target = Math.max(0, Math.min(count - 1, progress.get() * (count - 1)));
      currentFrame += (target - currentFrame) * 0.16;

      const desired = Math.round(currentFrame);
      if (desired !== drawnFrame) {
        let best = desired;
        if (!(images[best]?.complete && images[best].naturalWidth > 0)) {
          for (let offset = 1; offset < count; offset += 1) {
            const left = desired - offset;
            const right = desired + offset;
            if (left >= 0 && images[left]?.complete && images[left].naturalWidth > 0) {
              best = left;
              break;
            }
            if (right < count && images[right]?.complete && images[right].naturalWidth > 0) {
              best = right;
              break;
            }
          }
        }

        const candidate = images[best];
        if (candidate?.complete && candidate.naturalWidth > 0) {
          drawFrame(candidate);
          drawnFrame = best;
        }
      }

      if (Math.abs(target - currentFrame) >= 0.001) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      const nextPct = Math.round(Math.max(0, Math.min(1, progress.get())) * 100);
      setPct((prev) => (Math.abs(prev - nextPct) >= 1 || nextPct === 0 || nextPct === 100 ? nextPct : prev));
      if (!cancelled && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const unsubscribeProgress = progress.on("change", wakeLoop);
    wakeLoop();

    const handleResize = () => {
      const candidate = images[Math.max(0, drawnFrame)];
      if (candidate?.complete && candidate.naturalWidth > 0) {
        drawFrame(candidate);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      cancelled = true;
      setReadyCanvas(false);
      unsubscribeProgress();
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", handleResize);
      if (usedIdle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
      for (const img of images) {
        if (img) {
          img.onload = null;
          img.onerror = null;
          img.removeAttribute("src");
        }
      }
    };
  }, [basePath, manifest, progress, reduced]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch" || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltXRaw.set(-ny * 5);
    tiltYRaw.set(nx * 5);
  };

  const handlePointerLeave = () => {
    tiltXRaw.set(0);
    tiltYRaw.set(0);
  };

  if (!manifest) {
    return (
      <div
        aria-hidden="true"
        className="flex aspect-[16/10] w-full items-center justify-center rounded-[2px] border border-line bg-paper-2"
      >
        <div className="h-24 w-24 border border-line-strong" />
      </div>
    );
  }

  const staticIndex = reduced ? Math.max(1, Math.round(manifest.count * 0.85)) : 1;
  const posterSrc = formatFrameUrl(basePath, manifest.pattern, staticIndex);

  const stageLabel = reduced
    ? "Exploded 7-layer stack"
    : pct < 22
      ? "Assembled chassis"
      : pct < 52
        ? "Optical glass plates"
        : pct < 82
          ? "Internal logic core"
          : "Exploded 7-layer stack";

  return (
    <div
      ref={wrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full select-none"
      style={{ perspective: "1200px" }}
    >
      <motion.div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-line bg-paper-2 will-change-transform"
        style={reduced ? undefined : { rotateX, rotateY }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={posterSrc}
          alt="Exploded modular 3D hardware core"
          fetchPriority="high"
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            readyCanvas && !reduced ? "opacity-0" : "opacity-100"
          }`}
        />

        {!reduced && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          />
        )}
      </motion.div>

      {/* Synchronized scroll telemetry strip */}
      <div className="mt-2.5 flex items-center justify-between gap-4 border-t border-line pt-2 font-mono text-[11px] text-ink-muted">
        <span className="truncate">{stageLabel}</span>
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="tabular-nums text-ink">
            {reduced ? "85%" : `${String(pct).padStart(2, "0")}%`}
          </span>
          {!reduced && (
            <span className="relative h-[2px] w-16 overflow-hidden bg-line-strong" aria-hidden="true">
              <span
                className="absolute inset-y-0 left-0 w-full origin-left bg-accent will-change-transform"
                style={{ transform: `scaleX(${Math.max(0.04, pct / 100)})` }}
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
