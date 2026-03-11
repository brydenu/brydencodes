"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { TasksEscapeHatch } from "./TasksEscapeHatch";
import { PlacementGuide } from "./PlacementGuide";

export function TasksNav(): React.ReactElement {
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <>
      <nav className="flex items-center justify-between gap-4 border-b border-[var(--tasks-border)] bg-[var(--tasks-area-white)] px-4 py-4 md:px-8">
        <TasksEscapeHatch />
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setGuideOpen(true)}
            className="rounded-lg border border-[var(--tasks-border)] bg-transparent px-3 py-2 text-sm font-medium text-[var(--tasks-foreground)] hover:bg-[var(--tasks-area-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
            aria-label="Open placement guide"
          >
            Guide
          </motion.button>
          <span className="text-sm font-medium text-[var(--tasks-foreground)]">
            Tasks
          </span>
        </div>
      </nav>

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Placement guide"
        >
          <div
            className="absolute inset-0 cursor-pointer bg-black/40"
            onClick={() => setGuideOpen(false)}
            aria-hidden="true"
          />
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-auto rounded-xl border border-[var(--tasks-border)] bg-[var(--tasks-area-white)] p-6 shadow-xl">
            <div className="absolute right-4 top-4">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded p-1 text-[var(--tasks-muted)] hover:bg-[var(--tasks-border)] hover:text-[var(--tasks-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
                aria-label="Close guide"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <PlacementGuide />
          </div>
        </div>
      )}
    </>
  );
}
