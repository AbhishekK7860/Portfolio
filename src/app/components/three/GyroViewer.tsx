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
import { ArrowsInSimple, ArrowsOutSimple, Gauge } from "@phosphor-icons/react";
import type { Group } from "three";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[GyroViewer] 3D render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface GyroModelProps {
  url: string;
  turbo: boolean;
  exploded: boolean;
}

function GyroModel({ url, turbo, exploded }: GyroModelProps) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<Group>(null);
  const turboRef = useRef(turbo);
  const explodedRef = useRef(exploded);

  useEffect(() => {
    turboRef.current = turbo;
  }, [turbo]);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = turboRef.current ? 2.6 : 0.72;
    const scaleTarget = explodedRef.current ? 1.24 : 1.0;
    const root = groupRef.current;
    if (!root) return;

    root.position.y = Math.sin(state.clock.getElapsedTime() * 0.9) * 0.04;

    const rOuter = root.getObjectByName("ring_outer");
    const rMid = root.getObjectByName("ring_mid");
    const rInner = root.getObjectByName("ring_inner");
    const rAccent = root.getObjectByName("accent_ring");
    const core = root.getObjectByName("core_sphere");

    const alpha = Math.min(1, dt * 5);

    if (rOuter) {
      rOuter.rotation.y += dt * 0.35 * speed;
      const target = explodedRef.current ? 1.28 : 1;
      rOuter.scale.setScalar(rOuter.scale.x + (target - rOuter.scale.x) * alpha);
    }
    if (rMid) {
      rMid.rotation.x += dt * 0.58 * speed;
      rMid.rotation.z += dt * 0.22 * speed;
      const target = explodedRef.current ? 1.12 : 1;
      rMid.scale.setScalar(rMid.scale.x + (target - rMid.scale.x) * alpha);
    }
    if (rInner) {
      rInner.rotation.y -= dt * 0.85 * speed;
      rInner.rotation.x += dt * 0.32 * speed;
    }
    if (rAccent) {
      rAccent.rotation.z -= dt * 1.4 * speed;
      rAccent.rotation.x += dt * 0.55 * speed;
      rAccent.scale.setScalar(rAccent.scale.x + (scaleTarget - rAccent.scale.x) * alpha);
    }
    if (core) {
      core.rotation.y += dt * 0.4 * speed;
    }
  });

  return (
    <group ref={groupRef} scale={0.92}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface GyroViewerProps {
  modelUrl?: string;
}

export function GyroViewer({ modelUrl = "/models/gyro_core.glb" }: GyroViewerProps) {
  const reduced = usePrefersReducedMotion();
  const [turbo, setTurbo] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const staticFallback = (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-night-2 text-on-night-muted">
      <div className="h-24 w-24 rounded-full border border-line-night-strong p-4">
        <div className="h-full w-full rounded-full border border-accent" />
      </div>
      <span className="font-mono text-xs">Blender orbital gyroscope</span>
    </div>
  );

  return (
    <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-line-night bg-night sm:aspect-[16/10]">
      {!reduced && !contextLost && (
        <div className="pointer-events-auto absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTurbo((prev) => !prev)}
            aria-pressed={turbo}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition-colors duration-150 active:scale-[0.97] rounded-[2px] ${
              turbo
                ? "border-accent bg-accent text-accent-ink"
                : "border-line-night-strong bg-night/95 text-on-night hover:border-on-night"
            }`}
          >
            <Gauge size={13} aria-hidden="true" />
            <span>{turbo ? "Turbo" : "Calm"}</span>
          </button>

          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            aria-pressed={exploded}
            className="inline-flex items-center gap-1.5 border border-line-night-strong bg-night/95 px-2.5 py-1 text-xs font-medium text-on-night transition-transform duration-150 hover:border-on-night active:scale-[0.97] rounded-[2px]"
          >
            {exploded ? (
              <>
                <ArrowsInSimple size={13} aria-hidden="true" />
                <span>Compact</span>
              </>
            ) : (
              <>
                <ArrowsOutSimple size={13} aria-hidden="true" />
                <span>Expand rings</span>
              </>
            )}
          </button>
        </div>
      )}

      {!reduced && !contextLost ? (
        <SceneErrorBoundary fallback={staticFallback}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [3.2, 2.0, 3.6], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const handleLost = (event: Event) => {
                event.preventDefault();
                console.warn("[GyroViewer] WebGL context lost.");
                setContextLost(true);
              };
              canvas.addEventListener("webglcontextlost", handleLost, { once: true });
            }}
            aria-label="Interactive Blender 3D multi-axis orbital gyroscope"
          >
            <ambientLight intensity={0.45} />
            <directionalLight position={[4, 6, 4]} intensity={2.2} />
            <directionalLight position={[-4, -2, -3]} intensity={0.8} />
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.8}
                position={[0, 5, 2]}
                rotation={[Math.PI / 2.2, 0, 0]}
                scale={[8, 4, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                position={[-5, 1, 2]}
                rotation={[0, Math.PI / 2.4, 0]}
                scale={[4, 4, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.3}
                position={[4, -1, -3]}
                rotation={[0, -Math.PI / 2.5, 0]}
                scale={4}
              />
            </Environment>
            <Suspense fallback={null}>
              <GyroModel url={modelUrl} turbo={turbo} exploded={exploded} />
              <ContactShadows
                position={[0, -1.55, 0]}
                resolution={256}
                opacity={0.4}
                scale={6}
                blur={2.4}
                far={3.5}
              />
            </Suspense>
            <OrbitControls enableZoom={false} enablePan={false} />
          </Canvas>
        </SceneErrorBoundary>
      ) : (
        staticFallback
      )}

      <figcaption className="pointer-events-none absolute bottom-3 left-4 font-mono text-[11px] text-on-night-muted">
        {reduced || contextLost
          ? "Static gyroscope preview"
          : "Blender GLB — counter-rotating gimbal"}
      </figcaption>
    </figure>
  );
}
