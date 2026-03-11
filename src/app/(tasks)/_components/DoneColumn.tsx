"use client";

import { useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion } from "framer-motion";
import type { Task } from "../_types/task";
import { TaskCard } from "./TaskCard";

const DROPPABLE_ID = "done";

interface DoneColumnProps {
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
  /** When set, the header becomes a collapse toggle and body is only shown when open (matches other section panels). */
  collapsible?: { open: boolean; onToggle: () => void };
}

export function DoneColumn({
  tasks,
  onCardClick,
  onUpdateTask,
  collapsible,
}: DoneColumnProps): React.ReactElement {
  const { isOver, setNodeRef } = useDroppable({ id: DROPPABLE_ID });

  const body = (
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
          variant="done"
          onCardClick={onCardClick ? () => onCardClick(task.id) : undefined}
          onUpdateTask={onUpdateTask ? (updates) => onUpdateTask(task.id, updates) : undefined}
        />
      ))}
    </div>
  );

  return (
    <div className="tasks-column-panel">
      {collapsible ? (
        <>
          <motion.button
            type="button"
            whileTap={{ scale: 0.99 }}
            onClick={collapsible.onToggle}
            className="tasks-column-panel-header flex w-full cursor-pointer items-center justify-between text-left"
            aria-expanded={collapsible.open}
          >
            <span>Done</span>
            <span className="flex items-center gap-2 text-[var(--tasks-muted)]">
              {tasks.length}
              <motion.span
                aria-hidden
                animate={{ rotate: collapsible.open ? 0 : -90 }}
                transition={{ duration: 0.2 }}
              >
                ▼
              </motion.span>
            </span>
          </motion.button>
          <AnimatePresence initial={false}>
            {collapsible.open && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                {body}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <>
          <div className="tasks-column-panel-header flex items-center justify-between">
            <span>Done</span>
            <span className="text-[var(--tasks-muted)]">{tasks.length}</span>
          </div>
          {body}
        </>
      )}
    </div>
  );
}
