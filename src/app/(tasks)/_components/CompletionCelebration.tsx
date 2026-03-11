"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface CompletionCelebrationProps {
  taskId: string | null;
  onComplete?: () => void;
}

export function CompletionCelebration({
  taskId,
  onComplete,
}: CompletionCelebrationProps): React.ReactElement {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!taskId) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 1500);
    return () => clearTimeout(t);
  }, [taskId, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.2 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          aria-hidden
        >
          <div className="rounded-full bg-[var(--tasks-q3)]/90 p-4 shadow-lg">
            <svg
              className="h-12 w-12 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
