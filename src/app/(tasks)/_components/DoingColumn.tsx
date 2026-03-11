"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Task } from "../_types/task";
import { TaskCard } from "./TaskCard";

const DOING_LIMIT = 3;
const DROPPABLE_ID = "doing";

interface DoingColumnProps {
  tasks: Task[];
  onCardClick?: (taskId: string) => void;
  onUpdateTask?: (
    taskId: string,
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
  onQuickDone?: (taskId: string) => void;
}

export function DoingColumn({
  tasks,
  onCardClick,
  onUpdateTask,
  onQuickDone,
}: DoingColumnProps): React.ReactElement {
  const isFull = tasks.length >= DOING_LIMIT;
  const { isOver, setNodeRef } = useDroppable({
    id: DROPPABLE_ID,
    data: { disabled: isFull },
    disabled: isFull,
  });

  return (
    <div className="tasks-column-panel">
      <div className="tasks-column-panel-header flex items-center justify-between">
        <span>Doing</span>
        <span
          className={isFull ? "text-[var(--tasks-q1)]" : ""}
          aria-label={isFull ? "Maximum 3 tasks. Remove one to add more." : undefined}
        >
          {tasks.length} / {DOING_LIMIT}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={`tasks-column-panel-body transition-colors ${
          isOver ? "ring-2 ring-[var(--tasks-accent)] bg-[var(--tasks-accent-muted)]/10" : ""
        } ${isFull ? "bg-[var(--tasks-border)]/10" : ""}`}
      >
        {isFull && (
          <p className="mb-2 text-xs text-[var(--tasks-muted)]">
            Max 3 tasks. Move one to Done or Backlog to add more.
          </p>
        )}
        <div className="tasks-cards-grid">
          {tasks.length === 0 && (
            <p className="col-span-full py-4 text-center text-xs text-[var(--tasks-muted)]">
              No tasks here yet – add one above.
            </p>
          )}
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              variant="doing"
              onCardClick={onCardClick ? () => onCardClick(task.id) : undefined}
              onUpdateTask={onUpdateTask ? (updates) => onUpdateTask(task.id, updates) : undefined}
              onQuickDone={onQuickDone ? () => onQuickDone(task.id) : undefined}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
