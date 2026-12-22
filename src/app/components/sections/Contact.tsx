"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { Magnetic } from "@/app/components/ui/Magnetic";

interface ContactProps {
  onOpenAssistant: () => void;
}

const socialItems = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.medium,
  site.socials.instagram,
] as const;

export function Contact({ onOpenAssistant }: ContactProps) {
  return (
    <footer
      id="contact"
      data-theme="night"
      className="border-t border-line-night bg-night text-on-night"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="grid gap-12 md:grid-cols-12 md:items-start">
          <div className="md:col-span-7">
            <h2 className="text-3xl font-semibold tracking-tight text-on-night md:text-5xl">
              Have a project in mind?
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-on-night-muted">
              I take on freelance websites, e-commerce, business software and AI builds.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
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
                className="text-sm text-on-night underline decoration-line-night-strong underline-offset-4 transition-colors duration-200 hover:text-accent"
              >
                {site.emailAddress}
              </a>
            </div>
          </div>

          <div className="border-t border-line-night pt-6 md:col-span-5 md:border-t-0 md:pt-0">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {socialItems.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border-b border-line-night pb-3 text-sm text-on-night transition-colors duration-200 hover:border-line-night-strong hover:text-accent"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="mt-6">
              <Magnetic intensity={0.2}>
                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="inline-flex items-center gap-2.5 border border-line-night-strong bg-night-2 px-4 py-2.5 text-sm text-on-night transition-transform duration-150 hover:border-on-night active:scale-[0.97] rounded-[2px]"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                  <span>Ask Nemo — portfolio assistant</span>
                </button>
              </Magnetic>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-line-night pt-6 text-xs text-on-night-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.fullName}</p>
          <p>Built with Next.js, React Three Fiber, Blender and Motion</p>
        </div>
      </div>
    </footer>
  );
}
