"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export function DocsPageMotion({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className="flex min-w-0 flex-col">{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, filter: "blur(2px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-w-0 flex-col"
    >
      {children}
    </motion.div>
  );
}
