"use client";

import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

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

interface DialViewerProps {
  modelUrl?: string;
  posterUrl?: string;
}

export function DialViewer({
  modelUrl = "/models/dial.glb",
  posterUrl = "/images/dial.webp",
}: DialViewerProps) {
  const reduced = usePrefersReducedMotion();
  const [hasModel, setHasModel] = useState(false);
  const [hasPoster, setHasPoster] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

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

    fetch(posterUrl, { method: "HEAD", signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted && res.ok) {
          setHasPoster(true);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.warn("[DialViewer] Failed to probe poster image:", error);
      });

    return () => controller.abort();
  }, [modelUrl, posterUrl]);

  const staticFallback = hasPoster ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={posterUrl}
      alt="Precision ceramic and brushed-titanium 3D rotary dial"
      className="h-full w-full object-contain p-4"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-28 w-28 rounded-full border border-line-strong" />
    </div>
  );

  return (
    <figure className="relative aspect-[4/3] w-full overflow-hidden border border-line bg-paper-2">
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
        staticFallback
      )}
      <figcaption className="pointer-events-none absolute bottom-3 left-4 text-xs text-ink-muted">
        {hasModel && !reduced ? "Interactive 3D — drag to inspect" : "Blender PBR hardware study"}
      </figcaption>
    </figure>
  );
}
