"use client";

import dynamic from "next/dynamic";
import { ArrowUpRight } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { useAssistant } from "@/app/components/AppShell";
import { usePageTransition } from "@/app/components/motion/TransitionContext";
import { ArchitecturalShaderField } from "@/app/components/three/ArchitecturalShaderField";
import { Magnetic } from "@/app/components/ui/Magnetic";

const FreelanceGlobe = dynamic(
  () => import("@/app/components/three/FreelanceGlobe").then((mod) => mod.FreelanceGlobe),
  { ssr: false },
);

const socialItems = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.medium,
  site.socials.instagram,
] as const;

export function ContactView() {
  const { openAssistant } = useAssistant();
  const { openExternalWithTransition } = usePageTransition();

  return (
    <main className="relative min-h-screen overflow-hidden bg-night pt-24 text-on-night">
      <ArchitecturalShaderField variant="night" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-14 md:py-20">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-on-night-muted">
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
              <span>{site.availability}</span>
            </div>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-on-night md:text-6xl">
              Let&apos;s build something solid.
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-on-night-muted">
              Working at{" "}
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
                className="text-on-night underline decoration-accent underline-offset-4 transition-colors duration-150 hover:text-accent"
              >
                {site.currentWork.company}
              </a>{" "}
              and taking on freelance websites, e-commerce stores, business software and AI systems worldwide.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Magnetic>
                <a
                  href={site.socials.email.href}
                  className="inline-flex items-center justify-center bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform duration-150 hover:opacity-90 active:scale-[0.97] rounded-[2px]"
                >
                  Email me
                </a>
              </Magnetic>
              <a
                href={site.socials.email.href}
                className="text-sm text-on-night underline decoration-line-night-strong underline-offset-4 transition-colors duration-150 hover:text-accent"
              >
                {site.emailAddress}
              </a>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-line-night pt-8">
              {socialItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border-b border-line-night pb-3 text-sm text-on-night transition-colors duration-150 hover:border-line-night-strong hover:text-accent"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="mt-7">
              <Magnetic intensity={0.2}>
                <button
                  type="button"
                  onClick={openAssistant}
                  className="inline-flex items-center gap-2.5 border border-line-night-strong bg-night-2 px-4 py-2.5 text-sm text-on-night transition-transform duration-150 hover:border-on-night active:scale-[0.97] rounded-[2px]"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                  <span>Ask Nemo — portfolio assistant</span>
                </button>
              </Magnetic>
            </div>
          </div>

          <div className="lg:col-span-6">
            <FreelanceGlobe />
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-2 border-t border-line-night pt-6 text-xs text-on-night-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.fullName}</p>
          <p>Built with Next.js, Three.js, cobe, Blender and Motion</p>
        </div>
      </div>
    </main>
  );
}
