"use client";

import dynamic from "next/dynamic";
import { useState, type KeyboardEvent } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { serviceFilters, services, type ServiceFilterId } from "@/data/services";
import { Reveal } from "@/app/components/motion/Reveal";
import { usePageTransition } from "@/app/components/motion/TransitionContext";
import { SlabSequence } from "@/app/components/three/SlabSequence";
import { ArchitecturalShaderField } from "@/app/components/three/ArchitecturalShaderField";
import { Magnetic } from "@/app/components/ui/Magnetic";

const MonolithViewer = dynamic(
  () => import("@/app/components/three/MonolithViewer").then((mod) => mod.MonolithViewer),
  { ssr: false },
);

type PreviewMode = "3d" | "film";

interface WhatIBuildProps {
  headingAs?: "h1" | "h2";
}

export function WhatIBuild({ headingAs = "h2" }: WhatIBuildProps = {}) {
  const HeadingTag = headingAs;
  const reduced = useReducedMotion();
  const { navigateWithTransition } = usePageTransition();
  const [filter, setFilter] = useState<ServiceFilterId>("all");
  const [selectedId, setSelectedId] = useState<string>(services[0].id);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("3d");

  const visibleServices =
    filter === "all" ? services : services.filter((item) => item.filterGroup === filter);

  const activeIndex = Math.max(
    0,
    visibleServices.findIndex((item) => item.id === selectedId),
  );
  const activeService = visibleServices[activeIndex] ?? visibleServices[0];
  const slabProgress =
    visibleServices.length > 1 ? activeIndex / (visibleServices.length - 1) : 0.6;

  const handleFilterChange = (nextFilter: ServiceFilterId) => {
    setFilter(nextFilter);
    const nextList =
      nextFilter === "all"
        ? services
        : services.filter((item) => item.filterGroup === nextFilter);
    if (!nextList.some((item) => item.id === selectedId) && nextList[0]) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = visibleServices.length;
    if (count === 0) return;

    let nextIndex = -1;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % count;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      const target = visibleServices[nextIndex];
      setSelectedId(target.id);
      document.getElementById(`tab-${target.id}`)?.focus();
    }
  };

  return (
    <section
      id="work"
      data-theme="night"
      className="relative overflow-hidden border-t border-line-night bg-night text-on-night"
    >
      {/* Subtle pointer-reactive GLSL field */}
      <ArchitecturalShaderField variant="night" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 py-20 md:py-28">
        <Reveal>
          <div className="flex flex-col gap-6 border-b border-line-night pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <HeadingTag className="text-3xl font-semibold tracking-tight text-on-night md:text-4xl">
                What I build
              </HeadingTag>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-on-night-muted">
                Types of websites, business software and AI systems built for real workflows — client names kept private.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter project types"
              className="flex items-center gap-2"
            >
              {serviceFilters.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(item.id)}
                    className={`relative px-3 py-1.5 text-sm transition-colors duration-150 ${
                      active
                        ? "font-medium text-on-night"
                        : "text-on-night-muted hover:text-on-night"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={reduced ? undefined : "work-filter-pill"}
                        aria-hidden="true"
                        transition={
                          reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }
                        }
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-on-night"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div
            role="tablist"
            aria-label="Project types"
            aria-orientation="vertical"
            className="divide-y divide-line-night border-t border-b border-line-night lg:col-span-7"
          >
            {visibleServices.map((service, index) => {
              const isSelected = activeService.id === service.id;
              return (
                <button
                  key={service.id}
                  id={`tab-${service.id}`}
                  role="tab"
                  type="button"
                  tabIndex={isSelected ? 0 : -1}
                  aria-selected={isSelected}
                  aria-controls={`panel-${service.id}`}
                  onClick={() => setSelectedId(service.id)}
                  onMouseEnter={() => setSelectedId(service.id)}
                  onFocus={() => setSelectedId(service.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`group relative flex w-full items-center justify-between gap-4 py-5 pl-5 pr-3 text-left transition-colors duration-150 ${
                    isSelected
                      ? "bg-night-2/95 text-on-night"
                      : "text-on-night hover:bg-night-2/55"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId={reduced ? undefined : "work-active-rail"}
                      aria-hidden="true"
                      transition={
                        reduced ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="absolute inset-y-0 left-0 w-[2px] bg-accent"
                    />
                  )}
                  <div className="flex min-w-0 items-baseline gap-4">
                    <span className="shrink-0 font-mono text-xs text-on-night-muted">
                      {service.index}
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-medium text-on-night">
                        {service.title}
                      </p>
                      <p className="mt-1 text-sm text-on-night-muted">
                        {service.summary}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${
                      isSelected
                        ? "translate-x-0.5 text-on-night"
                        : "text-on-night-muted group-hover:translate-x-0.5"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[2px] border border-line-night bg-night-2">
              <div className="relative aspect-[3/2] w-full border-b border-line-night bg-night">
                {/* Preview mode switch hidden under prefers-reduced-motion */}
                {!reduced && (
                  <div
                    role="group"
                    aria-label="Hardware preview mode"
                    className="pointer-events-auto absolute left-3 top-3 z-20 inline-flex border border-line-night-strong bg-night/95 p-0.5 rounded-[2px]"
                  >
                    {(
                      [
                        { id: "3d", label: "Live 3D" },
                        { id: "film", label: "Motion film" },
                      ] as const
                    ).map((mode) => {
                      const active = previewMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPreviewMode(mode.id)}
                          className={`relative px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                            active ? "text-night" : "text-on-night-muted hover:text-on-night"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="slab-mode-pill"
                              aria-hidden="true"
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-on-night rounded-[1px]"
                            />
                          )}
                          <span className="relative z-10">{mode.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {previewMode === "3d" && !reduced ? (
                  <MonolithViewer expand={slabProgress} />
                ) : (
                  <SlabSequence targetProgress={slabProgress} />
                )}

                <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[11px] text-on-night-muted">
                  {reduced
                    ? "Static layer preview"
                    : previewMode === "3d"
                      ? "Blender GLB — drag to orbit"
                      : `Layer ${activeService.index}`}
                </span>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeService.id}
                    id={`panel-${activeService.id}`}
                    role="tabpanel"
                    aria-labelledby={`tab-${activeService.id}`}
                    initial={reduced ? false : { opacity: 0.92, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0.92, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="text-xl font-semibold tracking-tight text-on-night">
                      {activeService.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-on-night-muted">
                      {activeService.summary}
                    </p>

                    <div className="mt-5 border-t border-line-night pt-4">
                      <p className="text-xs text-on-night-muted">Example engagements</p>
                      <ul className="mt-2 space-y-2">
                        {activeService.examples.map((example) => (
                          <li
                            key={example}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-on-night"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 bg-accent"
                            />
                            <span>{example}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {activeService.stack.map((tech) => (
                        <span
                          key={tech}
                          className="border border-line-night px-2.5 py-1 text-xs text-on-night-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6">
                      <Magnetic intensity={0.22}>
                        <a
                          href="/contact"
                          onClick={(event) => {
                            if (event.metaKey || event.ctrlKey) return;
                            event.preventDefault();
                            navigateWithTransition("/contact");
                          }}
                          className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-transform duration-150 hover:opacity-90 active:scale-[0.97] rounded-[2px]"
                        >
                          <span>Discuss a similar project</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </a>
                      </Magnetic>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
