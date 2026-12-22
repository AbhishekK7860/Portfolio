"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { useAssistant } from "@/app/components/AppShell";
import { usePageTransition } from "@/app/components/motion/TransitionContext";
import { Magnetic } from "@/app/components/ui/Magnetic";

const socialItems = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.medium,
  site.socials.instagram,
] as const;

export function SiteFooter() {
  const { openAssistant } = useAssistant();
  const { navigateWithTransition, openExternalWithTransition } = usePageTransition();

  return (
    <footer className="border-t border-line-night bg-night text-on-night">
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12 md:items-start">
          <div className="md:col-span-6">
            <h2 className="text-3xl font-semibold tracking-tight text-on-night md:text-4xl">
              Have a project in mind?
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-on-night-muted">
              Open to freelance websites, e-commerce stores, business software and AI builds.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Magnetic>
                <a
                  href={site.socials.email.href}
                  className="inline-flex items-center justify-center bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-transform duration-150 hover:opacity-90 active:scale-[0.97] rounded-[2px]"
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
          </div>

          <div className="grid gap-8 border-t border-line-night pt-6 sm:grid-cols-2 md:col-span-6 md:border-t-0 md:pt-0">
            <div>
              <p className="text-xs text-on-night-muted">Explore</p>
              <ul className="mt-3 space-y-2 text-sm">
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        if (event.metaKey || event.ctrlKey) return;
                        event.preventDefault();
                        navigateWithTransition(item.href);
                      }}
                      className="text-on-night transition-colors duration-150 hover:text-accent"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li>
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
                    className="inline-flex items-center gap-1 text-on-night transition-colors duration-150 hover:text-accent"
                  >
                    <span>{site.currentWork.siteLabel}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs text-on-night-muted">Connect</p>
              <ul className="mt-3 space-y-2 text-sm">
                {socialItems.map((item) => (
                  <li key={item.key}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-on-night transition-colors duration-150 hover:text-accent"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <Magnetic intensity={0.2}>
                  <button
                    type="button"
                    onClick={openAssistant}
                    className="inline-flex items-center gap-2 border border-line-night-strong bg-night-2 px-3.5 py-2 text-xs font-medium text-on-night transition-transform duration-150 hover:border-on-night active:scale-[0.97] rounded-[2px]"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                    <span>Ask Nemo</span>
                  </button>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line-night pt-6 text-xs text-on-night-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.fullName}</p>
          <p>Built with Next.js, Three.js, cobe, Blender and Motion</p>
        </div>
      </div>
    </footer>
  );
}
