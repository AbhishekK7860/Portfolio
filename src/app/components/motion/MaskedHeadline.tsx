"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface MaskedHeadlineProps {
  text: string;
  className?: string;
}

/**
 * Editorial masked word rise — GPU-only transform, never hides text from no-JS users
 * or under prefers-reduced-motion.
 */
export function MaskedHeadline({ text, className }: MaskedHeadlineProps) {
  const reduced = usePrefersReducedMotion();
  const words = text.split(" ");

  if (reduced) {
    return <h1 className={className}>{text}</h1>;
  }

  return (
    <h1 className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom pb-[0.06em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "22%" }}
            animate={{ y: "0%" }}
            transition={{
              duration: 0.55,
              delay: idx * 0.07,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </h1>
  );
}
