"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface CurtainState {
  active: boolean;
  label: string;
  subtitle: string;
  kind: "internal" | "external";
}

interface TransitionContextValue {
  navigateWithTransition: (href: string) => void;
  openExternalWithTransition: (
    url: string,
    label: string,
    subtitle?: string,
    alreadyOpened?: boolean,
  ) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  openExternalWithTransition: () => {},
});

export function usePageTransition() {
  return useContext(TransitionContext);
}

const IDLE_STATE: CurtainState = {
  active: false,
  label: "",
  subtitle: "",
  kind: "internal",
};

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const [curtain, setCurtain] = useState<CurtainState>(IDLE_STATE);
  const timersRef = useRef<Set<number>>(new Set());
  const lastPathRef = useRef(pathname);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  useEffect(() => {
    if (lastPathRef.current !== pathname) {
      lastPathRef.current = pathname;
      window.scrollTo({ top: 0, behavior: "auto" });
      schedule(() => setCurtain(IDLE_STATE), 140);
    }
  }, [pathname, schedule]);

  const navigateWithTransition = useCallback(
    (href: string) => {
      if (href === pathname) {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        return;
      }
      if (reduced) {
        router.push(href);
        return;
      }
      clearTimers();
      const routeTitle =
        href === "/"
          ? "Home"
          : href === "/work"
            ? "Work"
            : href === "/lab"
              ? "3D Lab"
              : href === "/about"
                ? "About"
                : href === "/contact"
                  ? "Contact"
                  : href;

      setCurtain({
        active: true,
        label: routeTitle,
        subtitle: "Loading view",
        kind: "internal",
      });

      schedule(() => router.push(href), 280);
      schedule(() => setCurtain(IDLE_STATE), 1200);
    },
    [clearTimers, pathname, reduced, router, schedule],
  );

  const openExternalWithTransition = useCallback(
    (
      url: string,
      label: string,
      subtitle = "Opening external site in a new tab",
      alreadyOpened = false,
    ) => {
      if (!isSafeHttpUrl(url)) {
        console.warn("[TransitionProvider] Blocked unsafe external URL:", url);
        return;
      }

      // Open synchronously during user gesture so popup blockers never suppress it
      if (!alreadyOpened) {
        window.open(url, "_blank", "noopener,noreferrer");
      }

      if (reduced) return;

      clearTimers();
      setCurtain({
        active: true,
        label,
        subtitle,
        kind: "external",
      });

      schedule(() => setCurtain(IDLE_STATE), 950);
    },
    [clearTimers, reduced, schedule],
  );

  return (
    <TransitionContext.Provider
      value={{ navigateWithTransition, openExternalWithTransition }}
    >
      {children}

      <AnimatePresence>
        {curtain.active && (
          <motion.div
            key="route-curtain"
            role="status"
            aria-live="polite"
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-night text-on-night will-change-transform"
          >
            <div className="flex flex-col items-center px-6 text-center">
              <div className="flex items-center gap-3 font-mono text-xs text-on-night-muted">
                <span aria-hidden="true" className="h-2 w-2 bg-accent" />
                <span>{curtain.subtitle}</span>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <p className="text-3xl font-semibold tracking-tight text-on-night md:text-5xl">
                  {curtain.label}
                </p>
                {curtain.kind === "external" && (
                  <ArrowUpRight size={28} aria-hidden="true" className="text-accent" />
                )}
              </div>

              <div className="mt-8 h-[2px] w-48 overflow-hidden bg-line-night-strong">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: curtain.kind === "external" ? 0.6 : 0.28,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="h-full w-full origin-left bg-accent will-change-transform"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}
