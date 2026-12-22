"use client";

/**
 * Adapted from 21st.dev (PrequelUI Animate — MIT — Spotlight Card).
 * GPU-composited transform/opacity spotlight (zero background repaint per frame),
 * sharp Concept B hairlines, zero literal hex.
 */
import { useRef, useState, type ComponentProps } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type SpotlightTone = "paper" | "night";

interface SpotlightCardProps extends Omit<ComponentProps<"div">, "ref"> {
  tone?: SpotlightTone;
  size?: number;
}

export function SpotlightCard({
  tone = "paper",
  size = 240,
  className,
  children,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...props
}: SpotlightCardProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 260, damping: 32, mass: 0.45 });
  const springY = useSpring(pointerY, { stiffness: 260, damping: 32, mass: 0.45 });
  const [active, setActive] = useState(false);

  const tintVar = tone === "night" ? "var(--spotlight-night)" : "var(--spotlight-paper)";

  const place = (clientX: number, clientY: number) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerX.set(clientX - rect.left);
    pointerY.set(clientY - rect.top);
  };

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate overflow-hidden rounded-[2px] ${className ?? ""}`}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (reduced || event.pointerType === "touch") return;
        place(event.clientX, event.clientY);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (reduced || event.pointerType === "touch") return;
        place(event.clientX, event.clientY);
        setActive(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setActive(false);
      }}
    >
      {!reduced && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute z-0 rounded-full will-change-transform"
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          style={{
            width: size,
            height: size,
            top: -size * 0.5,
            left: -size * 0.5,
            x: springX,
            y: springY,
            background: `radial-gradient(circle, ${tintVar} 0%, transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
