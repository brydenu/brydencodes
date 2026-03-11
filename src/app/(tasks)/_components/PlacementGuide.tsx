"use client";

import { useState, useCallback, useEffect } from "react";

const BLURBS: { id: string; short: string; detail: string }[] = [
  {
    id: "q1",
    short: "Urgent & Important: Do first.",
    detail:
      "Tasks that are both urgent (time-sensitive) and important (align with your goals). Do these first. Examples: a critical deadline, a key meeting today.",
  },
  {
    id: "q2",
    short: "Urgent: Do soon, delegate if possible.",
    detail:
      "Tasks that need quick action but may not be the most important for your long-term goals. Do them soon or delegate. Examples: some emails, interruptions.",
  },
  {
    id: "q3",
    short: "Important: Schedule time.",
    detail:
      "Tasks that matter for your goals but aren't urgent yet. Schedule dedicated time so they don't become urgent. Examples: planning, learning, relationships.",
  },
  {
    id: "q4",
    short: "Later: Backlog.",
    detail:
      "Tasks that are neither urgent nor important right now. Keep them in the backlog and revisit when you have capacity or when they become relevant.",
  },
  {
    id: "doing",
    short: "Doing: Max 3 active tasks.",
    detail:
      "Tasks you're actively working on. Limit to 3 at a time to stay focused. Move tasks here when you start them, and to Done when complete.",
  },
  {
    id: "done",
    short: "Done: Completed.",
    detail:
      "Tasks you've finished. They stay here for reference. Use the add-task bar to add items directly to Done if you're logging something already completed.",
  },
];

export function PlacementGuide(): React.ReactElement {
  const [modalId, setModalId] = useState<string | null>(null);
  const detail = modalId ? BLURBS.find((b) => b.id === modalId) : null;

  const onEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalId(null);
    },
    []
  );
  useEffect(() => {
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [onEscape]);

  return (
    <>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--tasks-muted)]">
        Task placement guide
      </h2>
      <p className="mb-3 text-sm text-[var(--tasks-muted)]">
        Click any line for a longer explanation.
      </p>
      <ul className="flex flex-wrap gap-2">
        {BLURBS.map((b) => (
          <li key={b.id}>
            <button
              type="button"
              onClick={() => setModalId(b.id)}
              className="rounded-md border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-3 py-2 text-left text-sm text-[var(--tasks-foreground)] hover:border-[var(--tasks-accent)] hover:bg-[var(--tasks-accent-muted)]/10 focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
            >
              {b.short}
            </button>
          </li>
        ))}
      </ul>

      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="placement-modal-title"
        >
          <div
            className="absolute inset-0 cursor-pointer bg-black/50"
            onClick={() => setModalId(null)}
            aria-hidden="true"
          />
          <div className="relative max-w-md rounded-xl border border-[var(--tasks-border)] bg-[var(--tasks-background)] p-6 shadow-xl">
            <h3 id="placement-modal-title" className="text-lg font-semibold text-[var(--tasks-foreground)]">
              {detail.short}
            </h3>
            <p className="mt-2 text-sm text-[var(--tasks-muted)]">
              {detail.detail}
            </p>
            <button
              type="button"
              onClick={() => setModalId(null)}
              className="mt-4 rounded-lg bg-[var(--tasks-accent)] px-3 py-1.5 text-sm font-medium text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)] focus:ring-offset-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
