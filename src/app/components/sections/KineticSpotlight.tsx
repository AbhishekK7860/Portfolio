"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { TiltCard3D } from "@/app/components/ui/TiltCard3D";
import { Magnetic } from "@/app/components/ui/Magnetic";
import { usePageTransition } from "@/app/components/motion/TransitionContext";
import { ArchitecturalShaderField } from "@/app/components/three/ArchitecturalShaderField";

export function KineticSpotlight() {
  const { openExternalWithTransition } = usePageTransition();

  return (
    <TiltCard3D maxTilt={4}>
      <div className="relative overflow-hidden rounded-[2px] border border-line-night bg-night p-8 text-on-night md:p-12">
        {/* Crisp obsidian pointer-reactive GLSL contour field */}
        <ArchitecturalShaderField variant="night" />

        <div className="relative z-10 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-on-night-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
              <span>Current role · {site.currentWork.period}</span>
            </div>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-on-night md:text-5xl">
              {site.currentWork.company}
            </h2>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-on-night-muted">
              {site.currentWork.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-on-night-muted">
              <span className="border border-line-night-strong bg-night/75 px-2.5 py-1">
                {site.currentWork.role}
              </span>
              <span className="border border-line-night bg-night/75 px-2.5 py-1">
                Built {site.currentWork.siteLabel}
              </span>
            </div>
          </div>

          <div className="flex md:col-span-4 md:justify-end">
            <Magnetic>
              <a
                href={site.currentWork.siteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  openExternalWithTransition(
                    site.currentWork.siteUrl,
                    site.currentWork.siteLabel,
                    `Launching ${site.currentWork.company}`,
                    true,
                  );
                }}
                className="inline-flex items-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-accent-ink transition-transform duration-150 hover:opacity-90 active:scale-[0.97] rounded-[2px]"
              >
                <span>Visit {site.currentWork.siteLabel}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </TiltCard3D>
  );
}
