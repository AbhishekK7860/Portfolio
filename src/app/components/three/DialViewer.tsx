"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { FrameManifest } from "@/app/components/three/HeroSequence";

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function DialModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  useEffect(() => {
    return () => {
      useGLTF.clear(url);
    };
  }, [url]);

  return <primitive object={scene} scale={1.15} />;
}

function formatFrameUrl(basePath: string, pattern: string, oneBasedIndex: number): string {
  const padded = pattern.replace(/%0(\d+)d/, (_, width: string) =>
    String(oneBasedIndex).padStart(Number(width), "0"),
  );
  return `${basePath}/${padded}`;
}

interface DialViewerProps {
  framesBasePath?: string;
  modelUrl?: string;
  posterUrl?: string;
}

export function DialViewer({
  framesBasePath = "/frames/dial",
  modelUrl = "/models/dial.glb",
  posterUrl = "/images/dial.webp",
}: DialViewerProps) {
  const reduced = usePrefersReducedMotion();
  const [manifest, setManifest] = useState<FrameManifest | null>(null);
  const [hasModel, setHasModel] = useState(false);
  const [readyCanvas, setReadyCanvas] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const targetRef = useRef(0.18);
  const interactingRef = useRef(false);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${framesBasePath}/manifest.json`, { signal: controller.signal })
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
        console.warn("[DialViewer] Failed to load frame manifest:", error);
      });

    fetch(modelUrl, { method: "HEAD", signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted && res.ok) {
          setHasModel(true);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.warn("[DialViewer] Failed to probe 3D model:", error);
      });

    return () => controller.abort();
  }, [framesBasePath, modelUrl]);

  // Interactive cursor/drag turntable scrubber
  useEffect(() => {
    if (!manifest || hasModel || reduced) return;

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
      img.src = formatFrameUrl(framesBasePath, manifest.pattern, idx + 1);
      img.onload = () => {
        if (!cancelled) onLoad?.();
      };
      img.onerror = () => {
        if (!cancelled) {
          console.warn(`[DialViewer] Failed to load dial frame ${idx + 1}.`);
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
      : window.setTimeout(preloadRest, 220);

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
  }, [framesBasePath, hasModel, manifest, reduced]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced || hasModel || !manifest || !containerRef.current) return;
    if (event.pointerType === "touch" && !interactingRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    targetRef.current = Math.max(0, Math.min(1, ratio));
    wakeRef.current?.();
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    interactingRef.current = true;
    handlePointerMove(event);
  };

  const handlePointerUp = () => {
    interactingRef.current = false;
  };

  const staticFallback = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={posterUrl}
      alt="Precision ceramic and brushed-titanium 3D rotary dial"
      className={`h-full w-full object-cover transition-opacity duration-200 ${
        readyCanvas && !reduced && !hasModel ? "opacity-0" : "opacity-100"
      }`}
    />
  );

  const isInteractiveFrames = Boolean(manifest && !hasModel && !reduced);

  return (
    <figure
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-line bg-paper-2 select-none ${
        isInteractiveFrames ? "cursor-ew-resize" : ""
      }`}
    >
      {hasModel && !reduced ? (
        <SceneErrorBoundary fallback={staticFallback}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.25, 3.8], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            aria-label="Interactive 3D ceramic and titanium rotary dial"
          >
            <ambientLight intensity={0.45} />
            <directionalLight position={[4, 5, 5]} intensity={1.3} />
            <directionalLight position={[-4, -2, -3]} intensity={0.4} />
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.2}
                position={[0, 4, 2]}
                rotation={[Math.PI / 2.2, 0, 0]}
                scale={[8, 4, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.2}
                position={[-4, 1, 2]}
                rotation={[0, Math.PI / 3, 0]}
                scale={[4, 4, 1]}
              />
              <Lightformer
                form="ring"
                intensity={0.9}
                position={[4, 0, -2]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={4}
              />
            </Environment>
            <Suspense fallback={null}>
              <DialModel url={modelUrl} />
              <ContactShadows position={[0, -1.05, 0]} opacity={0.28} scale={5} blur={2.4} far={3} />
            </Suspense>
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate
              autoRotateSpeed={0.9}
              minPolarAngle={Math.PI * 0.28}
              maxPolarAngle={Math.PI * 0.72}
            />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        <>
          {staticFallback}
          {isInteractiveFrames && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}
        </>
      )}
      <figcaption className="pointer-events-none absolute bottom-3 left-4 bg-paper/85 px-2 py-0.5 text-xs text-ink backdrop-blur-xs rounded-[2px]">
        {hasModel && !reduced
          ? "Interactive 3D — drag to inspect"
          : isInteractiveFrames
            ? "Interactive 3D — move or drag to rotate"
            : "Hardware study"}
      </figcaption>
    </figure>
  );
}
