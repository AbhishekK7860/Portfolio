"use client";

/**
 * 3D perspective depth card (Aceternity / 21st.dev 3D Card pattern).
 * GPU-only transform/opacity, reduced-motion safe, zero literal hex.
 */
import { useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltCard3D({
  children,
  className = "",
  maxTilt = 6,
}: TiltCard3DProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 260, damping: 28, mass: 0.4 });
  const rotateY = useSpring(ryRaw, { stiffness: 260, damping: 28, mass: 0.4 });

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    rxRaw.set(-ny * maxTilt * 2);
    ryRaw.set(nx * maxTilt * 2);
  };

  const handleLeave = () => {
    setHovered(false);
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <div style={{ perspective: "1100px" }} className="h-full">
      <motion.div
        ref={ref}
        onPointerEnter={(event) => {
          if (!reduced && event.pointerType !== "touch") setHovered(true);
        }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={
          reduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        className={`relative h-full will-change-transform ${
          hovered ? "z-10" : "z-0"
        } ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}
