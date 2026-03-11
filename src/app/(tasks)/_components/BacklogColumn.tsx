"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Task } from "../_types/task";
import { TaskCard } from "./TaskCard";

export const QUADRANT_IDS = [
  "backlog-urgent-important",
  "backlog-urgent-not-important",
  "backlog-not-urgent-important",
  "backlog-not-urgent-not-important",
] as const;

export type QuadrantId = (typeof QUADRANT_IDS)[number];

export const QUADRANT_CONFIG: Record<
  QuadrantId,
  { label: string; urgent: boolean; important: boolean; accent: string }
> = {
  "backlog-urgent-important": {
    label: "Urgent & Important",
    urgent: true,
    important: true,
    accent: "var(--tasks-q1)",
  },
  "backlog-urgent-not-important": {
    label: "Urgent",
    urgent: true,
    important: false,
    accent: "var(--tasks-q3)",
  },
  "backlog-not-urgent-important": {
    label: "Important",
    urgent: false,
    important: true,
    accent: "var(--tasks-q2)",
  },
  "backlog-not-urgent-not-important": {
    label: "Later",
    urgent: false,
    important: false,
    accent: "var(--tasks-q4)",
  },
};

export interface QuadrantDroppableProps {
  id: QuadrantId;
  tasks: Task[];
  onCardClick?: (taskId: string) => void;
  onToggleUrgent: (taskId: string) => void;
  onToggleImportant: (taskId: string) => void;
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
}

export function QuadrantDroppable({
  id,
  tasks,
  onCardClick,
  onToggleUrgent,
  onToggleImportant,
  onUpdateTask,
}: QuadrantDroppableProps): React.ReactElement {
  const { isOver, setNodeRef } = useDroppable({ id });
  const config = QUADRANT_CONFIG[id];

  return (
    <div className="tasks-column-panel">
      <div className="tasks-column-panel-header flex items-center justify-between">
        <span>{config.label}</span>
        <span className="text-[var(--tasks-muted)]">{tasks.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className={`tasks-column-panel-body tasks-cards-grid transition-colors ${
          isOver ? "ring-2 ring-[var(--tasks-accent)] bg-[var(--tasks-accent-muted)]/10" : ""
        }`}
      >
        {tasks.length === 0 && (
          <p className="col-span-full py-4 text-center text-xs text-[var(--tasks-muted)]">
            No tasks here yet – add one above.
          </p>
        )}
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            variant="backlog"
            onCardClick={onCardClick ? () => onCardClick(task.id) : undefined}
            onToggleUrgent={() => onToggleUrgent(task.id)}
            onToggleImportant={() => onToggleImportant(task.id)}
            onUpdateTask={onUpdateTask ? (updates) => onUpdateTask(task.id, updates) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

interface BacklogColumnProps {
  tasks: Task[];
  onCardClick?: (taskId: string) => void;
  onToggleUrgent: (taskId: string) => void;
  onToggleImportant: (taskId: string) => void;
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
  onlyQuadrants?: readonly QuadrantId[];
}

export function BacklogColumn({
  tasks,
  onCardClick,
  onToggleUrgent,
  onToggleImportant,
  onUpdateTask,
  onlyQuadrants = QUADRANT_IDS,
}: BacklogColumnProps): React.ReactElement {
  const byQuadrant = (id: QuadrantId): Task[] => {
    const { urgent, important } = QUADRANT_CONFIG[id];
    return tasks.filter((t) => t.isUrgent === urgent && t.isImportant === important);
  };

  const ids = onlyQuadrants.length > 0 ? onlyQuadrants : QUADRANT_IDS;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--tasks-muted)]">
        Backlog
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ids.map((id) => (
          <QuadrantDroppable
            key={id}
            id={id}
            tasks={byQuadrant(id)}
            onCardClick={onCardClick}
            onToggleUrgent={onToggleUrgent}
            onToggleImportant={onToggleImportant}
            onUpdateTask={onUpdateTask}
          />
        ))}
      </div>
    </div>
  );
}
