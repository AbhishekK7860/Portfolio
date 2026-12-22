"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { ArrowsOutSimple, ArrowsInSimple } from "@phosphor-icons/react";
import type { Group } from "three";
import { motion } from "motion/react";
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

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[DialViewer] 3D render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

type DialViewMode = "3d" | "film";

const PART_OFFSETS: ReadonlyArray<{ name: string; zOffset: number }> = [
  { name: "backplate", zOffset: 0.62 },
  { name: "ceramic_body", zOffset: 0.12 },
  { name: "accent_index", zOffset: 0.12 },
  { name: "titanium_bezel", zOffset: -0.32 },
  { name: "lens_barrel", zOffset: -0.68 },
  { name: "inner_optic", zOffset: -0.84 },
  { name: "optical_glass", zOffset: -1.12 },
];

function DialModel({ url, exploded }: { url: string; exploded: boolean }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<Group>(null);
  const explodedRef = useRef(exploded);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  const baseZMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const { name } of PART_OFFSETS) {
      const obj = clonedScene.getObjectByName(name);
      if (obj) map.set(name, obj.position.z);
    }
    return map;
  }, [clonedScene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const factor = explodedRef.current ? 1 : 0;
    const root = groupRef.current;
    if (!root) return;

    root.position.y = Math.sin(t * 0.85) * 0.035;

    for (const { name, zOffset } of PART_OFFSETS) {
      const obj = root.getObjectByName(name);
      const baseZ = baseZMap.get(name);
      if (!obj || baseZ === undefined) continue;
      const targetZ = baseZ + zOffset * factor;
      obj.position.z += (targetZ - obj.position.z) * Math.min(1, dt * 6.5);
    }
  });

  // Slightly smaller scale keeps exploded glass & rim comfortably framed on desktop and 390px mobile
  return (
    <group ref={groupRef} scale={0.94} rotation={[0.08, -0.55, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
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
  modelUrl = "/models/optical_dial.glb",
  posterUrl = "/images/dial.webp",
}: DialViewerProps) {
  const reduced = usePrefersReducedMotion();
  const [mode, setMode] = useState<DialViewMode>("3d");
  const [exploded, setExploded] = useState(false);
  const [manifest, setManifest] = useState<FrameManifest | null>(null);
  const [readyCanvas, setReadyCanvas] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLElement>(null);
  const targetRef = useRef(0.18);
  const interactingRef = useRef(false);
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (reduced || mode !== "film" || manifest) return;
    const controller = new AbortController();

    fetch(`${framesBasePath}/manifest.json`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          console.warn(`[DialViewer] Manifest returned HTTP ${res.status}.`);
          return null;
        }
        const json: unknown = await res.json();
        if (typeof json !== "object" || json === null) {
          console.warn("[DialViewer] Manifest payload is not an object.");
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
          console.warn("[DialViewer] Invalid manifest shape.");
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
        console.warn("[DialViewer] Failed to load frame manifest:", error);
      });

    return () => controller.abort();
  }, [framesBasePath, manifest, mode, reduced]);

  useEffect(() => {
    if (mode !== "film" || !manifest || reduced) return;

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
  }, [framesBasePath, manifest, mode, reduced]);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced || mode !== "film" || !manifest || !containerRef.current) return;
    if (event.pointerType === "touch" && !interactingRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0) return;
    targetRef.current = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    wakeRef.current?.();
  };

  const staticFallback = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={posterUrl}
      alt="Precision ceramic and brushed-titanium 3D rotary dial"
      className={`h-full w-full object-cover transition-opacity duration-200 ${
        mode === "film" && readyCanvas && !reduced ? "opacity-0" : "opacity-100"
      }`}
    />
  );

  const live3dActive = mode === "3d" && !reduced && !contextLost;

  return (
    <figure
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={(event) => {
        interactingRef.current = true;
        handlePointerMove(event);
      }}
      onPointerUp={() => {
        interactingRef.current = false;
      }}
      onPointerLeave={() => {
        interactingRef.current = false;
      }}
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-line bg-paper-2 select-none sm:aspect-[16/10] ${
        reduced ? "" : mode === "film" ? "cursor-ew-resize" : "cursor-grab active:cursor-grabbing"
      }`}
    >
      {/* Hide interactive mode controls when prefers-reduced-motion keeps preview static */}
      {!reduced && (
        <div className="pointer-events-auto absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Dial view mode"
            className="inline-flex border border-line-strong bg-paper/95 p-0.5 rounded-[2px]"
          >
            {(
              [
                { id: "3d", label: "Live 3D" },
                { id: "film", label: "Turntable" },
              ] as const
            ).map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(item.id)}
                  className={`relative px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                    active ? "text-paper" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dial-mode-pill"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-ink rounded-[1px]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {live3dActive && (
            <button
              type="button"
              onClick={() => setExploded((prev) => !prev)}
              aria-pressed={exploded}
              className="inline-flex items-center gap-1.5 border border-line-strong bg-paper/95 px-2.5 py-1 text-xs font-medium text-ink transition-transform duration-150 hover:border-ink active:scale-[0.97] rounded-[2px]"
            >
              {exploded ? (
                <>
                  <ArrowsInSimple size={13} aria-hidden="true" />
                  <span>Assemble</span>
                </>
              ) : (
                <>
                  <ArrowsOutSimple size={13} aria-hidden="true" />
                  <span>Explode layers</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {live3dActive ? (
        <SceneErrorBoundary fallback={staticFallback}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [3.4, 1.05, 4.1], fov: 34 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const handleLost = (event: Event) => {
                event.preventDefault();
                console.warn("[DialViewer] WebGL context lost.");
                setContextLost(true);
              };
              canvas.addEventListener("webglcontextlost", handleLost, { once: true });
            }}
            aria-label="Interactive Blender 3D optical dial — drag to orbit"
          >
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 5, 5]} intensity={1.9} />
            <directionalLight position={[-4, -2, -3]} intensity={0.6} />
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[0, 4, 2]}
                rotation={[Math.PI / 2.2, 0, 0]}
                scale={[8, 4, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.5}
                position={[-4, 1, 2]}
                rotation={[0, Math.PI / 3, 0]}
                scale={[4, 4, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.1}
                position={[4, 0, -2]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={4}
              />
            </Environment>
            <Suspense fallback={null}>
              <DialModel url={modelUrl} exploded={exploded} />
              <ContactShadows
                position={[0, -1.2, 0]}
                resolution={256}
                opacity={0.28}
                scale={6}
                blur={2.4}
                far={3.5}
              />
            </Suspense>
            <OrbitControls
              enableZoom={false}
              enablePan={false}
              autoRotate={!exploded}
              autoRotateSpeed={0.85}
              minPolarAngle={Math.PI * 0.25}
              maxPolarAngle={Math.PI * 0.72}
            />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        <>
          {staticFallback}
          {mode === "film" && manifest && !reduced && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}
        </>
      )}

      <figcaption className="pointer-events-none absolute bottom-3 left-4 bg-paper/95 px-2 py-0.5 font-mono text-[11px] text-ink rounded-[2px]">
        {reduced || contextLost
          ? "Static optical dial preview"
          : live3dActive
            ? exploded
              ? "Blender GLB — exploded optical assembly"
              : "Blender GLB — drag to orbit"
            : "Interactive turntable — move to rotate"}
      </figcaption>
    </figure>
  );
}
