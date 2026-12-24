import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function PointerHighlight({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 border border-blue-500"
        initial={reduced ? false : { width: 0, height: 0, opacity: 0 }}
        whileInView={{ width: "100%", height: "100%", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: reduced ? 0 : 1, ease: "easeInOut", delay: reduced ? 0 : 0.55 }}
      >
        <span className="highlight-tip" />
      </motion.span>
    </span>
  );
}
