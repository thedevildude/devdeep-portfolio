"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
};

/**
 * Fades content up as it scrolls into view. Reduced motion is handled in CSS, not with a hook: the
 * server cannot know the preference, so branching on it would break hydration and leave content hidden.
 */
const Reveal = ({ children, delay = 0, y = 48, className }: RevealProps) => (
  <motion.div
    className={cn("motion-reduce:transform-none! motion-reduce:opacity-100!", className)}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-15% 0px" }}
    transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);

export default Reveal;
