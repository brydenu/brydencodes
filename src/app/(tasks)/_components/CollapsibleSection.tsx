"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

interface CollapsibleSectionProps {
  title: string;
  defaultOpen?: boolean;
  count?: number;
  children: React.ReactNode;
}

export function CollapsibleSection({
  title,
  defaultOpen = false,
  count,
  children,
}: CollapsibleSectionProps): React.ReactElement {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="tasks-section-collapse">
      <motion.button
        type="button"
        whileTap={{ scale: 0.99 }}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-medium text-[var(--tasks-foreground)] hover:bg-[var(--tasks-border)]/30 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)] focus:ring-inset"
        aria-expanded={open}
      >
        <span>{title}</span>
        {count != null && (
          <span className="text-xs text-[var(--tasks-muted)]">({count})</span>
        )}
        <motion.span
          className="text-[var(--tasks-muted)]"
          aria-hidden
          animate={{ rotate: open ? 0 : -90 }}
          transition={{ duration: 0.2 }}
        >
          ▼
        </motion.span>
      </motion.button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden border-t border-[var(--tasks-border)]"
          >
            <div className="p-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
