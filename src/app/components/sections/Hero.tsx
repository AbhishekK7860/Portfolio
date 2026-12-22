"use client";

import { useRef } from "react";
import { useScroll } from "motion/react";
import { site } from "@/lib/site";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { HeroSequence } from "@/app/components/three/HeroSequence";
import { ArchitecturalShaderField } from "@/app/components/three/ArchitecturalShaderField";
import { MaskedHeadline } from "@/app/components/motion/MaskedHeadline";
import { Magnetic } from "@/app/components/ui/Magnetic";
import { usePageTransition } from "@/app/components/motion/TransitionContext";

export function Hero() {
  const reduced = usePrefersReducedMotion();
  const { navigateWithTransition } = usePageTransition();
  const scrollRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: scrollRef,
    offset: ["start start", "end end"],
  });

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateWithTransition(href);
  };

  return (
    <section
      id="home"
      ref={scrollRef}
      className={`relative bg-paper text-ink ${reduced ? "" : "md:min-h-[185vh]"}`}
    >
      <div
        className={`relative flex min-h-[min(100svh,860px)] items-center overflow-hidden pt-16 ${
          reduced ? "" : "md:sticky md:top-0 md:h-svh md:min-h-[700px]"
        }`}
      >
        <ArchitecturalShaderField variant="paper" />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-12 md:grid-cols-12 md:gap-12 md:py-16">
          <div className="min-w-0 md:col-span-6">
            <MaskedHeadline
              text={site.hero.headline}
              className="text-[clamp(2.8rem,6.5vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink [overflow-wrap:break-word]"
            />

            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-ink-muted md:text-lg">
              {site.hero.summary}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a
                  href={site.hero.primaryCta.href}
                  onClick={(event) => handleLink(event, site.hero.primaryCta.href)}
                  className="inline-flex items-center justify-center bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-transform duration-150 hover:opacity-90 active:scale-[0.97] rounded-[2px]"
                >
                  {site.hero.primaryCta.label}
                </a>
              </Magnetic>
              <Magnetic intensity={0.2}>
                <a
                  href={site.hero.secondaryCta.href}
                  onClick={(event) => handleLink(event, site.hero.secondaryCta.href)}
                  className="inline-flex items-center justify-center border border-line-strong bg-card px-5 py-2.5 text-sm font-medium text-ink transition-transform duration-150 hover:border-ink active:scale-[0.97] rounded-[2px]"
                >
                  {site.hero.secondaryCta.label}
                </a>
              </Magnetic>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-muted">
              <span>{site.location}</span>
              <a
                href={site.socials.linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 underline decoration-line-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
              >
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                <span>{site.availability}</span>
              </a>
            </div>
          </div>

          <div className="min-w-0 md:col-span-6">
            <HeroSequence progress={scrollYProgress} />
          </div>
        </div>
      </div>
    </section>
  );
}
