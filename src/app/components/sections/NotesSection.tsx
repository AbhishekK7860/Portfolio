"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { projects } from "@/data/projects";
import { experiments } from "@/data/experiments";
import { articles } from "@/data/writing";
import { Reveal } from "@/app/components/motion/Reveal";

export function NotesSection() {
  const climateIq = experiments.find((item) => item.id === "climateiq");

  return (
    <section id="notes" className="border-t border-line bg-paper text-ink">
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-0">
          <Reveal className="min-w-0 lg:col-span-6 lg:pr-12">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              Open-source & AI builds
            </h2>

            <ul className="mt-6 divide-y divide-line border-t border-b border-line">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="group flex flex-col gap-3 py-4 transition-transform duration-200 hover:translate-x-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{project.name}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">{project.tagline}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    {project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-accent-on-paper"
                      >
                        <span>{link.kind === "demo" ? "Demo" : "GitHub"}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </li>
              ))}

              {climateIq && climateIq.href && (
                <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">{climateIq.name}</p>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      Full-stack carbon footprint challenge app
                    </p>
                  </div>

                  <a
                    href={climateIq.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-accent-on-paper"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
          </Reveal>

          <Reveal delay={0.05} className="min-w-0 lg:col-span-6 lg:border-l lg:border-line lg:pl-12">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              Field notes
            </h2>

            <ul className="mt-6 divide-y divide-line border-t border-b border-line">
              {articles.map((article) => (
                <li key={article.url}>
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-4 py-4 transition-transform duration-200 hover:translate-x-1"
                  >
                    <span className="text-sm font-medium leading-snug text-ink transition-colors duration-200 group-hover:text-accent-on-paper">
                      {article.title}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-2 font-mono text-xs text-ink-muted">
                      <span>{article.date.slice(0, 4)}</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-on-paper"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
