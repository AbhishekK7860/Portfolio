"use client";

import { ArrowRight, Cube, Cpu, Compass } from "@phosphor-icons/react";
import { Hero } from "@/app/components/sections/Hero";
import { KineticMarquee } from "@/app/components/motion/KineticMarquee";
import { KineticSpotlight } from "@/app/components/sections/KineticSpotlight";
import { SiteFooter } from "@/app/components/sections/SiteFooter";
import { TiltCard3D } from "@/app/components/ui/TiltCard3D";
import { SpotlightCard } from "@/app/components/ui/SpotlightCard";
import { Reveal } from "@/app/components/motion/Reveal";
import { usePageTransition } from "@/app/components/motion/TransitionContext";

const PORTAL_CARDS = [
  {
    href: "/work",
    num: "01",
    title: "What I build",
    body: "Six production system categories — static sites, web apps, e-commerce, ERPs, CRMs and AI agents — with an interactive Blender monolith.",
    Icon: Compass,
  },
  {
    href: "/lab",
    num: "02",
    title: "Interactive 3D Lab",
    body: "Orbit and explode three custom Blender 5.3 GLB hardware assemblies, toggle AI frame-scrubbed turntables, and inspect WebGL shaders.",
    Icon: Cube,
  },
  {
    href: "/about",
    num: "03",
    title: "About, builds & notes",
    body: "My current role, capabilities matrix, five verified open-source AI repositories and four published Medium articles.",
    Icon: Cpu,
  },
] as const;

export function HomeShowcase() {
  const { navigateWithTransition } = usePageTransition();

  return (
    <>
      <main className="bg-paper text-ink">
        <Hero />
        <KineticMarquee tone="night" />

        {/* Current Role & Flagship Company Site Spotlight */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
          <Reveal>
            <KineticSpotlight />
          </Reveal>
        </section>

        {/* Interactive 3D Portal Bento */}
        <section className="border-t border-line bg-paper-2 py-20 md:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <Reveal>
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <h2 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
                  Explore the studio
                </h2>
                <p className="max-w-md text-sm text-ink-muted">
                  Multi-page architecture designed for quick exploration — every card tilts in 3D space and transitions cleanly.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {PORTAL_CARDS.map(({ href, num, title, body, Icon }) => (
                <TiltCard3D key={href} maxTilt={5}>
                  <a
                    href={href}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey) return;
                      event.preventDefault();
                      navigateWithTransition(href);
                    }}
                    className="group block h-full"
                  >
                    <SpotlightCard
                      tone="paper"
                      className="flex h-full flex-col justify-between border border-line bg-card p-7 transition-colors duration-200 hover:border-line-strong"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-ink-muted">{num}</span>
                          <Icon size={18} aria-hidden="true" className="text-ink-muted transition-colors duration-150 group-hover:text-accent-on-paper" />
                        </div>
                        <h3 className="mt-6 text-xl font-semibold tracking-tight text-ink">
                          {title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                          {body}
                        </p>
                      </div>

                      <div className="mt-8 inline-flex items-center gap-2 border-t border-line pt-4 text-sm font-medium text-ink transition-colors duration-150 group-hover:text-accent-on-paper">
                        <span>Open page</span>
                        <ArrowRight
                          size={15}
                          aria-hidden="true"
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </div>
                    </SpotlightCard>
                  </a>
                </TiltCard3D>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
