"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { serviceFilters, services, type ServiceFilterId } from "@/data/services";
import { Reveal } from "@/app/components/motion/Reveal";

export function WhatIBuild() {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState<ServiceFilterId>("all");
  const [selectedId, setSelectedId] = useState<string>(services[0].id);
  const [hasSlab, setHasSlab] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/images/slab.webp", { method: "HEAD", signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted && res.ok) {
          setHasSlab(true);
        }
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        console.warn("[WhatIBuild] Failed to probe slab visual:", error);
      });
    return () => controller.abort();
  }, []);

  const visibleServices =
    filter === "all" ? services : services.filter((item) => item.filterGroup === filter);

  const activeService =
    visibleServices.find((item) => item.id === selectedId) ?? visibleServices[0];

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
      className="border-t border-line-night bg-night text-on-night"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">
        <Reveal>
          <div className="flex flex-col gap-6 border-b border-line-night pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight text-on-night md:text-4xl">
                What I build
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-on-night-muted">
                Types of websites, business software and AI systems built for real workflows — client names kept private.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter project types"
              className="flex items-center gap-6"
            >
              {serviceFilters.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterChange(item.id)}
                    className={`border-b-2 pb-1.5 text-sm transition-colors duration-200 ${
                      active
                        ? "border-on-night font-medium text-on-night"
                        : "border-transparent text-on-night-muted hover:text-on-night"
                    }`}
                  >
                    {item.label}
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
                  className={`group flex w-full items-center justify-between gap-4 border-l-2 py-5 pl-4 pr-3 text-left transition-colors duration-200 ${
                    isSelected
                      ? "border-l-accent bg-night-2 text-on-night"
                      : "border-l-transparent text-on-night hover:bg-night-2/60"
                  }`}
                >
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
            <div className="overflow-hidden border border-line-night bg-night-2">
              <div className="relative aspect-[3/2] w-full border-b border-line-night bg-night">
                {hasSlab ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/images/slab.webp"
                    alt="Anodised aluminum layered hardware study"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-mono text-xs text-on-night-muted">
                      {activeService.index}
                    </span>
                  </div>
                )}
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

                    <a
                      href="#contact"
                      className="mt-6 inline-flex items-center gap-2 bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink transition-opacity duration-200 hover:opacity-90 rounded-[2px]"
                    >
                      <span>Discuss a similar project</span>
                      <ArrowRight size={15} aria-hidden="true" />
                    </a>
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
