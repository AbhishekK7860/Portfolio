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
import type { Group, Object3D } from "three";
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
    console.error("[MonolithViewer] 3D render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const LAYER_NAMES = ["layer_0", "layer_1", "layer_2", "layer_3", "layer_4"] as const;
const BASE_Y = [-0.34, -0.14, 0.0, 0.14, 0.34] as const;

function MonolithModel({ url, expand }: { url: string; expand: number }) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<Group>(null);
  const layerRefs = useRef<Array<Object3D | null>>([]);
  const expandRef = useRef(expand);

  useEffect(() => {
    expandRef.current = expand;
  }, [expand]);

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    layerRefs.current = LAYER_NAMES.map((name) => clonedScene.getObjectByName(name) ?? null);
    return () => {
      layerRefs.current = [];
    };
  }, [clonedScene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const e = expandRef.current;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.035;
      groupRef.current.rotation.y +=
        (0.62 + e * 0.35 - groupRef.current.rotation.y) * Math.min(1, dt * 2.5);
    }

    layerRefs.current.forEach((layer, idx) => {
      if (!layer) return;
      const offset = (idx - 2) * (0.14 + e * 0.24);
      const targetY = BASE_Y[idx] * 0.45 + offset;
      layer.position.y += (targetY - layer.position.y) * Math.min(1, dt * 6);
    });
  });

  return (
    <group ref={groupRef} scale={0.92} rotation={[0.14, 0.62, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface MonolithViewerProps {
  /** Normalized 0..1 separation driven by active tab index */
  expand: number;
  modelUrl?: string;
  posterUrl?: string;
}

export function MonolithViewer({
  expand,
  modelUrl = "/models/monolith_stack.glb",
  posterUrl = "/images/slab.webp",
}: MonolithViewerProps) {
  const reduced = usePrefersReducedMotion();
  const [contextLost, setContextLost] = useState(false);

  const fallback = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={posterUrl}
      alt="Layered dark anodised hardware core"
      className="h-full w-full object-cover"
    />
  );

  if (reduced || contextLost) {
    return fallback;
  }

  return (
    <div className="relative h-full w-full bg-night">
      <SceneErrorBoundary fallback={fallback}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [3.2, 2.35, 3.6], fov: 34 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleLost = (event: Event) => {
              event.preventDefault();
              console.warn("[MonolithViewer] WebGL context lost.");
              setContextLost(true);
            };
            canvas.addEventListener("webglcontextlost", handleLost, { once: true });
          }}
          aria-label="Interactive Blender 3D layered monolith hardware stack"
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 4]} intensity={2.1} />
          <directionalLight position={[-4, 1, -3]} intensity={0.75} />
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
              intensity={1.1}
              position={[4, -1, -3]}
              rotation={[0, -Math.PI / 2.5, 0]}
              scale={4}
            />
          </Environment>
          <Suspense fallback={null}>
            <MonolithModel url={modelUrl} expand={expand} />
            <ContactShadows
              position={[0, -1.15, 0]}
              resolution={256}
              opacity={0.42}
              scale={6}
              blur={2.4}
              far={3}
            />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.55}
            minPolarAngle={Math.PI * 0.22}
            maxPolarAngle={Math.PI * 0.62}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
