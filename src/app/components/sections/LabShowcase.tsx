"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArchitecturalShaderField } from "@/app/components/three/ArchitecturalShaderField";
import { SlabSequence } from "@/app/components/three/SlabSequence";
import { SiteFooter } from "@/app/components/sections/SiteFooter";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const GyroViewer = dynamic(
  () => import("@/app/components/three/GyroViewer").then((mod) => mod.GyroViewer),
  { ssr: false },
);

const DialViewer = dynamic(
  () => import("@/app/components/three/DialViewer").then((mod) => mod.DialViewer),
  { ssr: false },
);

const MonolithViewer = dynamic(
  () => import("@/app/components/three/MonolithViewer").then((mod) => mod.MonolithViewer),
  { ssr: false },
);

export function LabShowcase() {
  const reduced = usePrefersReducedMotion();
  const [separation, setSeparation] = useState(55);
  const [monolithMode, setMonolithMode] = useState<"3d" | "film">("3d");

  const norm = separation / 100;

  return (
    <>
      <main className="relative overflow-hidden bg-night pt-24 text-on-night">
        <ArchitecturalShaderField variant="night" />

        <div className="relative z-10 mx-auto max-w-6xl px-6 py-12 md:py-16">
          <div className="grid gap-10 border-b border-line-night pb-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-on-night-muted">
                Blender 5.3 · React Three Fiber · ThreeUI · GLSL
              </p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-on-night md:text-6xl">
                Interactive 3D Lab
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-on-night-muted">
                Every specimen below is built procedurally in Blender 5.3, exported as an offline-safe GLB, and paired with interactive controls or AI frame-scrubbed turntables.
              </p>
            </div>
            <div className="hidden lg:col-span-5 lg:block">
              <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-[2px] border border-line-night bg-night-2 p-6">
                <ArchitecturalShaderField variant="night" />
                <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-on-night-muted">
                  <span>Engine</span>
                  <span>Blender 5.3 + R3F</span>
                </div>
                <dl className="relative z-10 grid grid-cols-3 gap-4 border-t border-line-night pt-4">
                  <div>
                    <dt className="font-mono text-[11px] text-on-night-muted">GLBs</dt>
                    <dd className="mt-1 text-2xl font-semibold text-on-night">03</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-on-night-muted">Frames</dt>
                    <dd className="mt-1 text-2xl font-semibold text-on-night">300</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] text-on-night-muted">Payload</dt>
                    <dd className="mt-1 text-2xl font-semibold text-on-night">566 KB</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Specimen 01: Multi-Axis Gyroscope */}
          <section className="grid gap-8 border-b border-line-night py-16 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs text-accent">Specimen 01</span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-on-night md:text-3xl">
                Orbital Gimbal Gyroscope
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-on-night-muted">
                Three nested chamfered anodised and brushed-titanium gimbal rings with machined axial pins, a vermilion orbital ring, and a dark mirror core sphere rotating independently in real time.
              </p>
              <p className="mt-4 font-mono text-xs text-on-night-muted">
                public/models/gyro_core.glb · 205 KB
              </p>
            </div>
            <div className="lg:col-span-7">
              <GyroViewer />
            </div>
          </section>

          {/* Specimen 02: Optical Dial */}
          <section className="grid gap-8 border-b border-line-night py-16 lg:grid-cols-12 lg:items-center">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <DialViewer />
            </div>
            <div className="order-1 lg:order-2 lg:col-span-5">
              <span className="font-mono text-xs text-accent">Specimen 02</span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-on-night md:text-3xl">
                Optical Rotary Dial
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-on-night-muted">
                60-flute knurled titanium bezel, matte ceramic shell, stepped barrel, curved optical glass dome, and closed rear optic cap. Switch between live Blender 3D explosion and the frame-scrubbed AI turntable.
              </p>
              <p className="mt-4 font-mono text-xs text-on-night-muted">
                public/models/optical_dial.glb · 247 KB
              </p>
            </div>
          </section>

          {/* Specimen 03: Monolith Stack with Live Separation Slider */}
          <section className="grid gap-8 py-16 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs text-accent">Specimen 03</span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-on-night md:text-3xl">
                Layered Monolith Stack
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-on-night-muted">
                Five chamfered anodised, smoked-glass, and ribbed steel wafer layers. Drag the separation control below to inspect the assembly in real time or flip to the cropped frame-scrubbed film.
              </p>

              <div className="mt-6 border-t border-line-night pt-5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="monolith-sep" className="font-mono text-on-night-muted">
                    Layer separation
                  </label>
                  <span className="font-mono text-on-night">{separation}%</span>
                </div>
                <input
                  id="monolith-sep"
                  type="range"
                  min={0}
                  max={100}
                  value={separation}
                  onChange={(event) => setSeparation(Number(event.target.value))}
                  className="mt-2 w-full accent-accent"
                />

                {!reduced && (
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setMonolithMode("3d")}
                      aria-pressed={monolithMode === "3d"}
                      className={`border px-3 py-1.5 text-xs font-medium rounded-[2px] ${
                        monolithMode === "3d"
                          ? "border-on-night bg-on-night text-night"
                          : "border-line-night-strong text-on-night-muted hover:text-on-night"
                      }`}
                    >
                      Live 3D GLB
                    </button>
                    <button
                      type="button"
                      onClick={() => setMonolithMode("film")}
                      aria-pressed={monolithMode === "film"}
                      className={`border px-3 py-1.5 text-xs font-medium rounded-[2px] ${
                        monolithMode === "film"
                          ? "border-on-night bg-on-night text-night"
                          : "border-line-night-strong text-on-night-muted hover:text-on-night"
                      }`}
                    >
                      Motion film
                    </button>
                  </div>
                )}
              </div>

              <p className="mt-4 font-mono text-xs text-on-night-muted">
                public/models/monolith_stack.glb · 113.7 KB
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-line-night bg-night-2 sm:aspect-[16/10]">
                {monolithMode === "3d" && !reduced ? (
                  <MonolithViewer expand={norm} />
                ) : (
                  <SlabSequence targetProgress={norm} />
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
