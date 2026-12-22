"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { FrameManifest } from "@/app/components/three/HeroSequence";

interface SlabSequenceProps {
  /** Normalized progress 0..1 driven by the selected tab index */
  targetProgress: number;
  basePath?: string;
  posterUrl?: string;
}

function formatFrameUrl(basePath: string, pattern: string, oneBasedIndex: number): string {
  const padded = pattern.replace(/%0(\d+)d/, (_, width: string) =>
    String(oneBasedIndex).padStart(Number(width), "0"),
  );
  return `${basePath}/${padded}`;
}

export function SlabSequence({
  targetProgress,
  basePath = "/frames/slabs",
  posterUrl = "/images/slab.webp",
}: SlabSequenceProps) {
  const reduced = usePrefersReducedMotion();
  const [manifest, setManifest] = useState<FrameManifest | null>(null);
  const [readyCanvas, setReadyCanvas] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef(targetProgress);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    targetRef.current = Math.max(0, Math.min(1, targetProgress));
    wakeRef.current?.();
  }, [targetProgress]);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${basePath}/manifest.json`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) return null;
        const json = (await res.json()) as Partial<FrameManifest>;
        if (
          typeof json.count !== "number" ||
          json.count < 1 ||
          typeof json.width !== "number" ||
          typeof json.height !== "number" ||
          typeof json.pattern !== "string"
        ) {
          return null;
        }
        return json as FrameManifest;
      })
      .then((parsed) => {
        if (!controller.signal.aborted && parsed) {
          setManifest(parsed);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.warn("[SlabSequence] Failed to load manifest:", error);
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
    let currentFrame = targetRef.current * (count - 1);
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
        if (!cancelled) onLoad?.();
      };
      img.onerror = () => {
        if (!cancelled) {
          console.warn(`[SlabSequence] Failed to load frame ${idx + 1}.`);
        }
      };
      images[idx] = img;
    };

    const initialIdx = Math.max(0, Math.min(count - 1, Math.round(currentFrame)));
    loadFrame(initialIdx, () => {
      drawFrame(images[initialIdx]);
      drawnFrame = initialIdx;
      setReadyCanvas(true);
    });

    const preloadRest = () => {
      for (let i = 0; i < count; i += 1) {
        if (cancelled) return;
        if (i !== initialIdx) loadFrame(i);
      }
    };

    const usedIdle = typeof window.requestIdleCallback === "function";
    const idleHandle = usedIdle
      ? window.requestIdleCallback(preloadRest)
      : window.setTimeout(preloadRest, 180);

    const tick = () => {
      rafId = 0;
      if (cancelled) return;

      const target = Math.max(0, Math.min(count - 1, targetRef.current * (count - 1)));
      currentFrame += (target - currentFrame) * 0.14;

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

      if (Math.abs(target - currentFrame) >= 0.05) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!cancelled && rafId === 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    wakeRef.current = wake;
    wake();

    const handleResize = () => {
      const candidate = images[Math.max(0, drawnFrame)];
      if (candidate?.complete && candidate.naturalWidth > 0) {
        drawFrame(candidate);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      cancelled = true;
      wakeRef.current = null;
      setReadyCanvas(false);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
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
  }, [basePath, manifest, reduced]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-night">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={posterUrl}
        alt="Layered dark anodised hardware core"
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          readyCanvas && !reduced ? "opacity-0" : "opacity-100"
        }`}
      />
      {manifest && !reduced && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
