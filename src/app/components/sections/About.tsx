"use client";

import dynamic from "next/dynamic";
import { Cpu, Code, Cube, Database } from "@phosphor-icons/react";
import { about } from "@/data/about";
import { capabilityGroups, certifications } from "@/data/skills";
import { Reveal } from "@/app/components/motion/Reveal";
import { SpotlightCard } from "@/app/components/ui/SpotlightCard";

const DialViewer = dynamic(
  () => import("@/app/components/three/DialViewer").then((mod) => mod.DialViewer),
  { ssr: false },
);

const GROUP_ICONS = {
  "ai-agents": Cpu,
  "fullstack-web": Code,
  "three-d-motion": Cube,
  "data-infra": Database,
} as const;

interface AboutProps {
  headingAs?: "h1" | "h2";
}

export function About({ headingAs = "h2" }: AboutProps = {}) {
  const HeadingTag = headingAs;
  return (
    <section id="about" className="bg-paper text-ink">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="min-w-0 lg:col-span-6">
            <HeadingTag className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-4xl">
              {about.heading}
            </HeadingTag>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-muted">
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-3">
              {about.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-ink-muted">{fact.label}</dt>
                  <dd className="mt-1 text-sm font-medium text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <div className="min-w-0 lg:col-span-6">
            <DialViewer />
          </div>
        </div>

        <Reveal className="mt-20 border-t border-line pt-12">
          <h3 className="text-xl font-semibold tracking-tight text-ink">Capabilities</h3>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {capabilityGroups.map((group, idx) => {
              const Icon = GROUP_ICONS[group.id as keyof typeof GROUP_ICONS] ?? Code;
              return (
                <SpotlightCard
                  key={group.id}
                  tone="paper"
                  className="border border-line bg-card p-6 transition-colors duration-200 hover:border-line-strong"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {idx === 0 && (
                        <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                      )}
                      <h4 className="text-sm font-semibold text-ink">{group.label}</h4>
                    </div>
                    <Icon size={17} weight="regular" aria-hidden="true" className="text-ink-muted" />
                  </div>
                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink-muted">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </SpotlightCard>
              );
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-6 text-xs text-ink-muted">
            <span className="font-medium text-ink">Certifications</span>
            {certifications.map((cert) => (
              <span key={cert}>{cert}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
