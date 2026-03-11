"use client";

import { useEffect } from "react";
import type { Task } from "../_types/task";
import {
  formatAddedAgo,
  formatDue,
  formatDateTime,
} from "../_utils/datePromotion";
import { useTimeTick } from "../_hooks/useTimeTick";

function sectionLabel(task: Task): string {
  if (task.status === "doing") return "Doing";
  if (task.status === "done") return "Done";
  if (task.isUrgent && task.isImportant) return "Urgent & Important";
  if (task.isUrgent) return "Urgent";
  if (task.isImportant) return "Important";
  return "Later";
}

function categoryColor(task: Task): string {
  if (task.status === "doing") return "var(--tasks-row-doing)";
  if (task.status === "done") return "var(--tasks-row-done)";
  if (task.isUrgent && task.isImportant) return "var(--tasks-row-q1)";
  if (task.isUrgent) return "var(--tasks-row-q3)";
  if (task.isImportant) return "var(--tasks-row-q2)";
  return "var(--tasks-row-q4)";
}

interface TaskDetailModalProps {
  task: Task | null;
  onClose: () => void;
}

export function TaskDetailModal({
  task,
  onClose,
}: TaskDetailModalProps): React.ReactElement | null {
  const now = useTimeTick();

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  if (!task) return null;

  const statusEnteredAt = task.statusEnteredAt ?? task.createdAt;
  const accentColor = categoryColor(task);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
    >
      <div
        className="absolute inset-0 cursor-pointer bg-black/50"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
      />
      <div
        className="relative w-full max-w-md overflow-hidden rounded-xl border-2 bg-[var(--tasks-area-white)] shadow-xl"
        style={{ borderColor: accentColor }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="-mt-[2px] -mx-[2px] rounded-t-xl px-5 pb-5 pt-[calc(1.25rem+2px)]"
          style={{ backgroundColor: accentColor }}
        >
          <div className="flex items-start justify-between gap-3">
            <h2
              id="task-detail-title"
              className="min-w-0 flex-1 text-xl font-bold leading-tight text-white"
            >
              {task.title || "Untitled"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded p-2 text-white/90 hover:bg-white/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              aria-label="Close"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-4 px-5 pb-5 pt-4">
          <div className="rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-area-white)] px-4 py-4">
            {task.notes && task.notes.trim().length > 0 ? (
              <p className="whitespace-pre-wrap text-[var(--tasks-foreground)] leading-relaxed">
                {task.notes}
              </p>
            ) : (
              <p className="text-sm italic text-[var(--tasks-muted)]">No notes</p>
            )}
          </div>

          <div className="rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-area-muted)]/50 px-4 py-3">
          {task.dueDate != null && (
            <div className="mb-3 text-sm">
              <span className="font-medium text-[var(--tasks-muted)]">Due</span>
              <p className="mt-0.5 font-medium text-[var(--tasks-foreground)]">
                {formatDateTime(task.dueDate)} · {formatDue(task.dueDate, now)}
              </p>
            </div>
          )}
          <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--tasks-muted)]">
            <div>
              <span className="font-medium">Added:</span>{" "}
              {formatDateTime(task.createdAt)}
            </div>
            <div>
              <span className="font-medium">In {sectionLabel(task)} since:</span>{" "}
              {formatDateTime(statusEnteredAt)} ({formatAddedAgo(statusEnteredAt, now)})
            </div>
            {task.status !== "done" && (
              <div>
                <span className="font-medium">Time since created:</span>{" "}
                {formatAddedAgo(task.createdAt, now)}
              </div>
            )}
          </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
