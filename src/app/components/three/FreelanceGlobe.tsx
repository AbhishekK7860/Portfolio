"use client";

/**
 * Interactive 3D WebGL Globe powered by `cobe` (prebuilt open-source library).
 * Pinned to Prayagraj, India (25.4358° N, 81.8463° E) for global freelance reach.
 */
import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const PRAYAGRAJ: [number, number] = [25.4358, 81.8463];

export function FreelanceGlobe() {
  const reduced = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerDelta = useRef(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (reduced || failed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let width = Math.max(240, canvas.offsetWidth || 360);
    let phi = 1.45;
    let rafId = 0;
    let lost = false;

    let globe: ReturnType<typeof createGlobe>;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width: width * 2,
        height: width * 2,
        phi,
        theta: 0.28,
        dark: 1,
        diffuse: 1.4,
        mapSamples: 14000,
        mapBrightness: 5.5,
        baseColor: [0.16, 0.16, 0.18],
        markerColor: [0.88, 0.31, 0.15],
        glowColor: [0.18, 0.18, 0.2],
        markers: [{ location: PRAYAGRAJ, size: 0.09 }],
        opacity: 0.94,
      });
    } catch (error: unknown) {
      console.warn("[FreelanceGlobe] WebGL globe init failed:", error);
      queueMicrotask(() => setFailed(true));
      return;
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      window.cancelAnimationFrame(rafId);
      console.warn("[FreelanceGlobe] WebGL context lost.");
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const onResize = () => {
      width = Math.max(240, canvas.offsetWidth || 360);
      if (!lost) {
        globe.update({ width: width * 2, height: width * 2 });
      }
    };
    window.addEventListener("resize", onResize, { passive: true });

    const tick = () => {
      if (lost) return;
      if (pointerInteracting.current === null) {
        phi += 0.004;
      }
      globe.update({ phi: phi + pointerDelta.current });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      lost = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      globe.destroy();
    };
  }, [failed, reduced]);

  if (reduced || failed) {
    return (
      <div className="mx-auto flex aspect-square w-full max-w-[360px] flex-col items-center justify-center rounded-full border border-line-night-strong bg-night-2 text-center">
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
        <p className="mt-3 font-mono text-xs text-on-night">Prayagraj, India</p>
        <p className="mt-1 text-xs text-on-night-muted">25.4358° N, 81.8463° E</p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px] select-none">
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D globe pinned to Prayagraj, India"
        onPointerDown={(event) => {
          pointerInteracting.current = event.clientX - pointerDelta.current * 200;
        }}
        onPointerUp={() => {
          pointerInteracting.current = null;
        }}
        onPointerCancel={() => {
          pointerInteracting.current = null;
        }}
        onPointerOut={() => {
          pointerInteracting.current = null;
        }}
        onPointerMove={(event) => {
          if (pointerInteracting.current !== null) {
            const delta = event.clientX - pointerInteracting.current;
            pointerDelta.current = delta / 200;
          }
        }}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />
      <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap border border-line-night bg-night/90 px-2.5 py-1 font-mono text-[11px] text-on-night-muted rounded-[2px]">
        <span aria-hidden="true" className="mr-2 inline-block h-1.5 w-1.5 bg-accent" />
        Prayagraj, India · Drag to spin
      </p>
    </div>
  );
}
