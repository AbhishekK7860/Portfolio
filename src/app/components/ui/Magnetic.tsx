"use client";

/**
 * Adapted from 21st.dev (@ibelick/magnetic — Motion Primitives).
 * Restyled for Concept B with reduced-motion gating and tactile GPU-only springs.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, type SpringOptions } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const DEFAULT_SPRING: SpringOptions = { stiffness: 180, damping: 18, mass: 0.25 };

interface MagneticProps {
  children: ReactNode;
  intensity?: number;
  range?: number;
  springOptions?: SpringOptions;
  className?: string;
}

export function Magnetic({
  children,
  intensity = 0.28,
  range = 96,
  springOptions = DEFAULT_SPRING,
  className,
}: MagneticProps) {
  const reduced = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, springOptions);
  const springY = useSpring(y, springOptions);

  useEffect(() => {
    if (reduced || !hovered) {
      x.set(0);
      y.set(0);
      return;
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || range <= 0) return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width * 0.5);
      const dy = event.clientY - (rect.top + rect.height * 0.5);
      const dist = Math.hypot(dx, dy);

      if (dist <= range) {
        const pull = 1 - dist / range;
        x.set(dx * intensity * pull);
        y.set(dy * intensity * pull);
      } else {
        x.set(0);
        y.set(0);
      }
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => document.removeEventListener("pointermove", onPointerMove);
  }, [hovered, intensity, range, reduced, x, y]);

  return (
    <motion.div
      ref={ref}
      onPointerEnter={() => {
        if (!reduced) setHovered(true);
      }}
      onPointerLeave={() => {
        setHovered(false);
        x.set(0);
        y.set(0);
      }}
      style={reduced ? undefined : { x: springX, y: springY }}
      className={className ? `inline-block ${className}` : "inline-block"}
    >
      {children}
    </motion.div>
  );
}
