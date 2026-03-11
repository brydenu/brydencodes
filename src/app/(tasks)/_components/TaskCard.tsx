"use client";

import { useDraggable } from "@dnd-kit/core";
import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import type { Task } from "../_types/task";
import { formatAddedAgo, formatDue, taskNeedsAttention } from "../_utils/datePromotion";
import { useTimeTick } from "../_hooks/useTimeTick";

/** Number of characters to show for notes preview on the card. */
export const NOTES_PREVIEW_LENGTH = 30;

interface TaskCardProps {
  task: Task;
  variant: "backlog" | "doing" | "done";
  onCardClick?: () => void;
  onToggleUrgent?: () => void;
  onToggleImportant?: () => void;
  onUpdateTask?: (
    updates: Partial<
      Pick<
        Task,
        | "title"
        | "notes"
        | "dueDate"
        | "promoteToUrgentWhen"
        | "promoteAfterDaysInLater"
      >
    >
  ) => void;
  onQuickDone?: () => void;
}

export function TaskCard({
  task,
  variant,
  onToggleUrgent,
  onToggleImportant,
  onCardClick,
  onUpdateTask,
  onQuickDone,
}: TaskCardProps): React.ReactElement {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: task.id });

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editNotes, setEditNotes] = useState(task.notes ?? "");
  const [showOptions, setShowOptions] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const notesInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setEditTitle(task.title);
    setEditNotes(task.notes ?? "");
  }, [task.id, task.title, task.notes]);

  useEffect(() => {
    if (isEditingTitle) titleInputRef.current?.focus();
  }, [isEditingTitle]);
  useEffect(() => {
    if (isEditingNotes) notesInputRef.current?.focus();
  }, [isEditingNotes]);

  const borderColorVar =
    variant === "doing"
      ? "var(--tasks-row-doing)"
      : variant === "done"
        ? "var(--tasks-row-done)"
        : task.isUrgent && task.isImportant
          ? "var(--tasks-row-q1)"
          : task.isUrgent
            ? "var(--tasks-row-q3)"
            : task.isImportant
              ? "var(--tasks-row-q2)"
              : "var(--tasks-row-q4)";

  const style: React.CSSProperties = {
    ...(transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : {}),
    borderColor: borderColorVar,
  };

  const now = useTimeTick();
  const isDoing = variant === "doing";
  const needsAttention = taskNeedsAttention(task, now);
  const isAlreadyUrgentImportant = task.isUrgent && task.isImportant;

  const handleTitleBlur = (): void => {
    setIsEditingTitle(false);
    const t = editTitle.trim();
    if (t && t !== task.title) onUpdateTask?.({ title: t });
    else setEditTitle(task.title);
  };

  const handleNotesBlur = (): void => {
    setIsEditingNotes(false);
    const n = editNotes.trim();
    if (n !== (task.notes ?? "")) onUpdateTask?.({ notes: n || undefined });
    else setEditNotes(task.notes ?? "");
  };

  const stopDrag = (e: React.MouseEvent | React.KeyboardEvent): void => e.stopPropagation();
  const notesPreview =
    task.notes && task.notes.trim().length > 0
      ? task.notes.trim().length <= NOTES_PREVIEW_LENGTH
        ? task.notes.trim()
        : task.notes.trim().slice(0, NOTES_PREVIEW_LENGTH) + "…"
      : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onCardClick}
      className={`task-card cursor-grab rounded-lg border p-3 transition-shadow active:cursor-grabbing ${
        variant === "doing" ? "task-card-doing bg-[var(--tasks-area-white)]" : "bg-[var(--tasks-background)]"
      } ${isDragging ? "opacity-0 pointer-events-none" : ""} ${needsAttention ? "task-needs-attention" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {isEditingTitle ? (
            <input
              ref={titleInputRef}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                if (e.key === "Escape") {
                  setEditTitle(task.title);
                  setIsEditingTitle(false);
                  (e.target as HTMLInputElement).blur();
                }
              }}
              onClick={stopDrag}
              className="w-full rounded border border-[var(--tasks-border)] bg-transparent px-1.5 py-0.5 text-sm font-bold text-[var(--tasks-foreground)] focus:border-[var(--tasks-accent)] focus:outline-none"
              aria-label="Edit task title"
            />
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingTitle(true);
              }}
              className="text-left text-sm font-bold text-[var(--tasks-foreground)] hover:underline focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)] focus:ring-inset rounded"
              title="Click to edit"
            >
              {task.title || "Untitled"}
            </motion.button>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
          {onUpdateTask && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowOptions((v) => !v);
              }}
              className="rounded p-1.5 text-[var(--tasks-muted)] hover:bg-[var(--tasks-border)] hover:text-[var(--tasks-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
              title={showOptions ? "Hide options" : "Options"}
              aria-expanded={showOptions}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </motion.button>
          )}
          {isDoing && onQuickDone && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={(e) => {
                e.stopPropagation();
                onQuickDone();
              }}
              className="rounded-lg border-2 border-[var(--tasks-q3)] bg-[var(--tasks-q3)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--tasks-q3)] focus:ring-offset-1"
              title="Mark done"
            >
              Done
            </motion.button>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[var(--tasks-muted)]">
        <span aria-hidden>{formatAddedAgo(task.createdAt, now)}</span>
        {task.dueDate != null && (
          <span>{formatDue(task.dueDate, now)}</span>
        )}
      </div>
      {notesPreview != null && (
        <p className="mt-1 truncate text-xs text-[var(--tasks-muted)]">
          {notesPreview}
        </p>
      )}

      {showOptions && onUpdateTask && (
        <div className="mt-2 space-y-1.5 border-t border-[var(--tasks-border)] pt-2" onClick={stopDrag}>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-[var(--tasks-muted)]">
              Due:
            </label>
            <input
              type="date"
              value={
                task.dueDate
                  ? new Date(task.dueDate).toISOString().slice(0, 10)
                  : ""
              }
              onChange={(e) => {
                const v = e.target.value;
                onUpdateTask({
                  dueDate: v
                    ? new Date(v + "T12:00:00").getTime()
                    : undefined,
                });
              }}
              className="rounded border border-[var(--tasks-border)] bg-transparent px-1.5 py-0.5 text-xs focus:border-[var(--tasks-accent)] focus:outline-none"
              aria-label="Due date"
            />
          </div>
          {!isAlreadyUrgentImportant && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs text-[var(--tasks-muted)]">
                Promote to U&amp;I:
              </label>
              <select
                value={
                  task.promoteToUrgentWhen === "2_days_before_due"
                    ? "2_days"
                    : task.promoteToUrgentWhen === "after_days_in_later"
                      ? "later"
                      : "off"
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "2_days")
                    onUpdateTask({
                      promoteToUrgentWhen: "2_days_before_due",
                      promoteAfterDaysInLater: undefined,
                    });
                  else if (v === "later")
                    onUpdateTask({
                      promoteToUrgentWhen: "after_days_in_later",
                      promoteAfterDaysInLater:
                        task.promoteAfterDaysInLater ?? 7,
                    });
                  else
                    onUpdateTask({
                      promoteToUrgentWhen: undefined,
                      promoteAfterDaysInLater: undefined,
                    });
                }}
                className="rounded border border-[var(--tasks-border)] bg-transparent px-1.5 py-0.5 text-xs focus:border-[var(--tasks-accent)] focus:outline-none"
                aria-label="Promote to Urgent and Important when"
              >
                <option value="off">Off</option>
                <option value="2_days">2 days before due</option>
                <option value="later">After X days in Later</option>
              </select>
              {task.promoteToUrgentWhen === "after_days_in_later" && (
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={task.promoteAfterDaysInLater ?? 7}
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    if (!Number.isNaN(n) && n >= 1)
                      onUpdateTask({
                        promoteAfterDaysInLater: n,
                      });
                  }}
                  className="w-12 rounded border border-[var(--tasks-border)] bg-transparent px-1 py-0.5 text-xs focus:border-[var(--tasks-accent)] focus:outline-none"
                  aria-label="Days in Later before promote"
                />
              )}
            </div>
          )}
          <div>
            <label className="block text-xs text-[var(--tasks-muted)] mb-1">Notes:</label>
            {isEditingNotes ? (
              <textarea
                ref={notesInputRef}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                onBlur={handleNotesBlur}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setEditNotes(task.notes ?? "");
                    setIsEditingNotes(false);
                    (e.target as HTMLTextAreaElement).blur();
                  }
                }}
                placeholder="Notes…"
                rows={2}
                className="w-full resize-none rounded border border-[var(--tasks-border)] bg-transparent px-1.5 py-1 text-xs text-[var(--tasks-foreground)] placeholder:text-[var(--tasks-muted)] focus:border-[var(--tasks-accent)] focus:outline-none"
                aria-label="Edit notes"
              />
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={() => setIsEditingNotes(true)}
                className="text-left block w-full rounded border border-[var(--tasks-border)] bg-transparent px-1.5 py-1 text-xs text-[var(--tasks-foreground)] hover:border-[var(--tasks-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)]"
                title="Click to edit notes"
              >
                {task.notes || "Add notes…"}
              </motion.button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
