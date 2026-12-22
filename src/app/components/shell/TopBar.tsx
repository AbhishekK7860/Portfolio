"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { site } from "@/lib/site";
import { usePageTransition } from "@/app/components/motion/TransitionContext";
import { ScrollProgressRail } from "@/app/components/motion/ScrollProgressRail";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface TopBarProps {
  onOpenAssistant: () => void;
}

const NIGHT_ROUTES = new Set(["/work", "/lab", "/contact"]);

export function TopBar({ onOpenAssistant }: TopBarProps) {
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const { navigateWithTransition } = usePageTransition();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isNight = NIGHT_ROUTES.has(pathname);

  const openMenu = () => {
    dialogRef.current?.showModal();
  };

  const closeMenu = () => {
    dialogRef.current?.close();
  };

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu();
    navigateWithTransition(href);
  };

  const headerTone = isNight
    ? "bg-night text-on-night border-line-night"
    : "bg-paper text-ink border-line";

  const mutedTone = isNight
    ? "text-on-night-muted hover:text-on-night"
    : "text-ink-muted hover:text-ink";

  const markTone = isNight ? "bg-on-night text-night" : "bg-ink text-paper";

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-40 h-16 border-b ${headerTone}`}>
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
          <Link
            href="/"
            onClick={(event) => handleNavClick(event, "/")}
            className="inline-flex items-center gap-3 text-sm font-medium tracking-tight"
          >
            <span
              className={`inline-flex h-7 w-7 items-center justify-center font-mono text-xs font-semibold ${markTone}`}
              aria-hidden="true"
            >
              {site.monogram}
            </span>
            <span>{site.fullName}</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {site.nav.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(event) => handleNavClick(event, item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative inline-flex items-center gap-2 text-sm transition-colors duration-150 ${
                    isActive ? "font-medium" : mutedTone
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId={reduced ? undefined : "nav-active-dot"}
                      aria-hidden="true"
                      transition={
                        reduced ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 34 }
                      }
                      className="h-1.5 w-1.5 bg-accent"
                    />
                  )}
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={onOpenAssistant}
              className={`border px-3 py-1.5 text-sm transition-colors duration-150 rounded-[2px] ${
                isNight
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
            className="inline-flex h-9 w-9 items-center justify-center border border-current/20 md:hidden rounded-[2px]"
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
          if (event.target === dialogRef.current) closeMenu();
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
          {site.nav.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => handleNavClick(event, item.href)}
                aria-current={isActive ? "page" : undefined}
                className="flex items-center justify-between py-4 text-base text-ink hover:text-accent-on-paper"
              >
                <span>{item.label}</span>
                {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 bg-accent" />}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => {
            closeMenu();
            onOpenAssistant();
          }}
          className="mt-8 w-full bg-accent px-4 py-3 text-sm font-medium text-accent-ink transition-opacity duration-150 hover:opacity-90 rounded-[2px]"
        >
          Ask Nemo
        </button>
      </dialog>
    </>
  );
}
