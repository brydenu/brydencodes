"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import type { AddTaskPlacement, CreateTaskInput } from "../_hooks/useTasksStore";

const PLACEMENT_OPTIONS: { key: string; value: AddTaskPlacement; label: string }[] = [
  { key: "backlog-later", value: { status: "backlog", isUrgent: false, isImportant: false }, label: "Backlog (Later)" },
  { key: "backlog-u-i", value: { status: "backlog", isUrgent: true, isImportant: true }, label: "Urgent & Important" },
  { key: "backlog-urgent", value: { status: "backlog", isUrgent: true, isImportant: false }, label: "Urgent" },
  { key: "backlog-important", value: { status: "backlog", isUrgent: false, isImportant: true }, label: "Important" },
  { key: "doing", value: { status: "doing" }, label: "Doing" },
  { key: "done", value: { status: "done" }, label: "Done" },
];

const DOING_LIMIT = 3;

interface AddTaskFloatingProps {
  onAdd: (input: CreateTaskInput) => void;
  doingCount?: number;
}

function toStartOfDayMs(dateStr: string): number | undefined {
  if (!dateStr.trim()) return undefined;
  const d = new Date(dateStr + "T12:00:00");
  return Number.isNaN(d.getTime()) ? undefined : d.getTime();
}

export function AddTaskFloating({
  onAdd,
  doingCount = 0,
}: AddTaskFloatingProps): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDateInput, setDueDateInput] = useState("");
  const [placementKey, setPlacementKey] = useState("backlog-later");
  const titleRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const placementOptions = PLACEMENT_OPTIONS.filter(
    (o) => o.value.status !== "doing" || (doingCount ?? 0) < DOING_LIMIT
  );
  const effectivePlacementKey = placementOptions.some((o) => o.key === placementKey)
    ? placementKey
    : placementOptions[0]?.key ?? "backlog-later";

  useEffect(() => {
    if (open) {
      titleRef.current?.focus();
    } else {
      setTitle("");
      setNotes("");
      setDueDateInput("");
      setPlacementKey("backlog-later");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const opt = placementOptions.find((o) => o.key === effectivePlacementKey);
    const placement = opt?.value ?? PLACEMENT_OPTIONS[0].value;
    const effectivePlacement =
      placement.status === "doing" && (doingCount ?? 0) >= DOING_LIMIT
        ? { status: "backlog" as const, isUrgent: false, isImportant: false }
        : placement;
    const dueDate = toStartOfDayMs(dueDateInput);
    onAdd({
      title: trimmed,
      placement: effectivePlacement,
      notes: notes.trim() || undefined,
      dueDate,
    });
    setOpen(false);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen(true)}
          className="tasks-fab"
          aria-label="Add task"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span className="ml-2 font-medium">Add task</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            aria-modal="true"
            role="dialog"
            aria-labelledby="add-task-modal-title"
          >
            <div
              className="absolute inset-0 cursor-pointer bg-black/50"
              onClick={() => setOpen(false)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            />
            <motion.div
              ref={dialogRef}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-lg rounded-xl border border-[var(--tasks-border)] bg-[var(--tasks-area-white)] shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--tasks-border)] px-5 py-4">
                <h2
                  id="add-task-modal-title"
                  className="text-lg font-semibold text-[var(--tasks-foreground)]"
                >
                  New task
                </h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-2 text-[var(--tasks-muted)] hover:bg-[var(--tasks-border)] hover:text-[var(--tasks-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
                  aria-label="Close"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
                <div>
                  <label htmlFor="add-task-title" className="mb-1 block text-sm font-medium text-[var(--tasks-foreground)]">
                    Title
                  </label>
                  <input
                    ref={titleRef}
                    id="add-task-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    required
                    className="w-full rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-4 py-3 text-[var(--tasks-foreground)] placeholder:text-[var(--tasks-muted)] focus:border-[var(--tasks-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--tasks-accent)]"
                  />
                </div>

                <div>
                  <label htmlFor="add-task-notes" className="mb-1 block text-sm font-medium text-[var(--tasks-foreground)]">
                    Notes (optional)
                  </label>
                  <textarea
                    id="add-task-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add details…"
                    rows={3}
                    className="w-full resize-y rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-4 py-3 text-[var(--tasks-foreground)] placeholder:text-[var(--tasks-muted)] focus:border-[var(--tasks-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--tasks-accent)] min-h-[80px]"
                  />
                </div>

                <div>
                  <label htmlFor="add-task-due" className="mb-1 block text-sm font-medium text-[var(--tasks-foreground)]">
                    Due date (optional)
                  </label>
                  <input
                    id="add-task-due"
                    type="date"
                    value={dueDateInput}
                    onChange={(e) => setDueDateInput(e.target.value)}
                    className="w-full rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-4 py-2.5 text-[var(--tasks-foreground)] focus:border-[var(--tasks-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--tasks-accent)]"
                  />
                </div>

                <div>
                  <label htmlFor="add-task-placement" className="mb-1 block text-sm font-medium text-[var(--tasks-foreground)]">
                    Place in
                  </label>
                  <select
                    id="add-task-placement"
                    value={effectivePlacementKey}
                    onChange={(e) => setPlacementKey(e.target.value)}
                    className="w-full rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-4 py-2.5 text-sm text-[var(--tasks-foreground)] focus:border-[var(--tasks-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--tasks-accent)]"
                  >
                    {placementOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 border-t border-[var(--tasks-border)] pt-4">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-[var(--tasks-border)] bg-transparent px-4 py-2 text-sm font-medium text-[var(--tasks-foreground)] hover:bg-[var(--tasks-area-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[var(--tasks-accent)] px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)] focus:ring-offset-2 focus:ring-offset-[var(--tasks-background)]"
                  >
                    Create task
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
