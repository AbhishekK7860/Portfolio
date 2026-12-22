"use client";

import { useEffect, useRef, useState } from "react";
import { List, X } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { ScrollProgressRail } from "@/app/components/motion/ScrollProgressRail";

interface TopBarProps {
  onOpenAssistant: () => void;
}

export function TopBar({ onOpenAssistant }: TopBarProps) {
  const [overNight, setOverNight] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const nightSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-theme="night"]'),
    );
    const navSections = site.nav
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    let rafId = 0;

    const updateHeaderState = () => {
      rafId = 0;
      const probeY = 40;
      const insideNight = nightSections.some((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= probeY && rect.bottom >= probeY;
      });
      setOverNight(insideNight);

      const viewportAnchor = Math.min(window.innerHeight * 0.3, 240);
      let current = "";
      for (const section of navSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= viewportAnchor) {
          current = section.id;
        }
      }
      setActiveId((prev) => (current !== prev ? current : prev));
    };

    const scheduleUpdate = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateHeaderState);
      }
    };

    // Use IntersectionObserver to wake scroll probe efficiently
    const io = new IntersectionObserver(scheduleUpdate, {
      threshold: [0, 0.05, 0.25, 0.5, 0.75, 1],
    });
    for (const section of [...nightSections, ...navSections]) {
      io.observe(section);
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const openMenu = () => {
    dialogRef.current?.showModal();
  };

  const closeMenu = () => {
    dialogRef.current?.close();
  };

  const headerTone = overNight
    ? "bg-night text-on-night border-line-night"
    : "bg-paper text-ink border-line";

  const mutedTone = overNight
    ? "text-on-night-muted hover:text-on-night"
    : "text-ink-muted hover:text-ink";

  const markTone = overNight ? "bg-on-night text-night" : "bg-ink text-paper";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-16 border-b ${headerTone}`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
          <a
            href="#home"
            className="inline-flex items-center gap-3 text-sm font-medium tracking-tight"
          >
            <span
              className={`inline-flex h-7 w-7 items-center justify-center font-mono text-xs font-semibold ${markTone}`}
              aria-hidden="true"
            >
              {site.monogram}
            </span>
            <span>{site.fullName}</span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {site.nav.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`inline-flex items-center gap-2 text-sm transition-colors duration-200 ${
                    isActive ? "font-medium" : mutedTone
                  }`}
                >
                  {isActive && (
                    <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
                  )}
                  <span>{item.label}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={onOpenAssistant}
              className={`border px-3 py-1.5 text-sm transition-colors duration-200 rounded-[2px] ${
                overNight
                  ? "border-line-night-strong text-on-night hover:border-on-night"
                  : "border-line-strong text-ink hover:border-ink"
              }`}
            >
              Ask Nemo
            </button>
          </nav>

          <button
            type="button"
            onClick={openMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center border border-current/15 md:hidden rounded-[2px]"
          >
            <List size={18} weight="regular" />
          </button>
        </div>
        <ScrollProgressRail />
      </header>

      <dialog
        ref={dialogRef}
        aria-label="Mobile navigation"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeMenu();
          }
        }}
        className="m-0 ml-auto h-dvh max-h-dvh w-[min(20rem,86vw)] border-l border-line bg-paper p-6 text-ink"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <span className="text-sm font-medium">{site.fullName}</span>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center text-ink-muted hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Mobile primary navigation" className="mt-6 flex flex-col divide-y divide-line">
          {site.nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
              onClick={closeMenu}
              className="flex items-center justify-between py-4 text-base text-ink hover:text-accent-on-paper"
            >
              <span>{item.label}</span>
              {activeId === item.id && (
                <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />
              )}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => {
            closeMenu();
            onOpenAssistant();
          }}
          className="mt-8 w-full bg-accent px-4 py-3 text-sm font-medium text-accent-ink transition-opacity duration-200 hover:opacity-90 rounded-[2px]"
        >
          Ask Nemo
        </button>
      </dialog>
    </>
  );
}
