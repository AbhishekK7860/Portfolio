"use client";

import dynamic from "next/dynamic";
import { about } from "@/data/about";
import { capabilityGroups, certifications } from "@/data/skills";
import { Reveal } from "@/app/components/motion/Reveal";

const DialViewer = dynamic(
  () => import("@/app/components/three/DialViewer").then((mod) => mod.DialViewer),
  { ssr: false },
);

export function About() {
  return (
    <section id="about" className="bg-paper text-ink">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="min-w-0 lg:col-span-6">
            <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-4xl">
              {about.heading}
            </h2>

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

          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {capabilityGroups.map((group, idx) => (
              <div
                key={group.id}
                className={
                  idx > 0 ? "lg:border-l lg:border-line lg:pl-8" : "lg:pr-8"
                }
              >
                <div className="flex items-center gap-2">
                  {idx === 0 && (
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                  )}
                  <h4 className="text-sm font-semibold text-ink">{group.label}</h4>
                </div>
                <ul className="mt-4 space-y-2 text-sm text-ink-muted">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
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
