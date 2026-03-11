"use client";

import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useState } from "react";
import type { Task } from "../_types/task";
import {
  QUADRANT_CONFIG,
  type QuadrantId,
  QuadrantDroppable,
} from "./BacklogColumn";
import { DoingColumn } from "./DoingColumn";
import { DoneColumn } from "./DoneColumn";

function taskBorderColor(task: Task): string {
  if (task.status === "doing") return "var(--tasks-row-doing)";
  if (task.status === "done") return "var(--tasks-row-done)";
  if (task.isUrgent && task.isImportant) return "var(--tasks-row-q1)";
  if (task.isUrgent) return "var(--tasks-row-q3)";
  if (task.isImportant) return "var(--tasks-row-q2)";
  return "var(--tasks-row-q4)";
}

function TaskCardPreview({ task }: { task: Task }): React.ReactElement {
  return (
    <div
      className="task-card cursor-grabbing rounded-lg border bg-[var(--tasks-area-white)] p-3 shadow-lg"
      style={{ borderColor: taskBorderColor(task) }}
    >
      <div className="text-sm font-bold text-[var(--tasks-foreground)]">
        {task.title || "Untitled"}
      </div>
    </div>
  );
}

function parseDroppableId(
  id: string
): { status: Task["status"]; isUrgent?: boolean; isImportant?: boolean } | null {
  if (id === "doing") return { status: "doing" };
  if (id === "done") return { status: "done" };
  if (id === "backlog-urgent-important")
    return { status: "backlog", isUrgent: true, isImportant: true };
  if (id === "backlog-urgent-not-important")
    return { status: "backlog", isUrgent: true, isImportant: false };
  if (id === "backlog-not-urgent-important")
    return { status: "backlog", isUrgent: false, isImportant: true };
  if (id === "backlog-not-urgent-not-important")
    return { status: "backlog", isUrgent: false, isImportant: false };
  return null;
}

const DOING_LIMIT = 3;
const Q1: QuadrantId = "backlog-urgent-important";
const Q3: QuadrantId = "backlog-urgent-not-important";
const Q2: QuadrantId = "backlog-not-urgent-important";
const Q4: QuadrantId = "backlog-not-urgent-not-important";

interface TasksBoardProps {
  tasks: Task[];
  todayStats?: React.ReactNode;
  onCardClick?: (taskId: string) => void;
  onMoveTask: (
    taskId: string,
    target: {
      status: Task["status"];
      isUrgent?: boolean;
      isImportant?: boolean;
    }
  ) => void;
  onToggleUrgent: (taskId: string) => void;
  onToggleImportant: (taskId: string) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Pick<Task, "title" | "notes">>) => void;
  onQuickDone?: (taskId: string) => void;
}

export function TasksBoard({
  tasks,
  todayStats,
  onCardClick,
  onMoveTask,
  onToggleUrgent,
  onToggleImportant,
  onUpdateTask,
  onQuickDone,
}: TasksBoardProps): React.ReactElement {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [doneOpen, setDoneOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent): void => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent): void => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const taskId = String(active.id);
    const overId = String(over.id);
    let target = parseDroppableId(overId);
    if (!target) {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask)
        target = {
          status: overTask.status,
          isUrgent: overTask.status === "backlog" ? overTask.isUrgent : undefined,
          isImportant: overTask.status === "backlog" ? overTask.isImportant : undefined,
        };
    }
    if (target) onMoveTask(taskId, target);
  };

  const backlog = tasks.filter((t) => t.status === "backlog");
  const doing = tasks.filter((t) => t.status === "doing");
  const done = tasks.filter((t) => t.status === "done");

  const byQuadrant = (id: QuadrantId): Task[] => {
    const { urgent, important } = QUADRANT_CONFIG[id];
    return backlog.filter((t) => t.isUrgent === urgent && t.isImportant === important);
  };

  const q1Tasks = byQuadrant(Q1);
  const q3Tasks = byQuadrant(Q3);
  const q2Tasks = byQuadrant(Q2);
  const q4Tasks = byQuadrant(Q4);
  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col gap-0">
        {/* Row 1: Doing (with Today bar attached) */}
        <section className="tasks-row tasks-row-doing" aria-label="Doing">
          <div className="flex flex-col gap-3">
            {todayStats && (
              <div className="tasks-section-stats rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-area-white)]/80 px-3 py-2">
                {todayStats}
              </div>
            )}
            <DoingColumn
              tasks={doing}
              onCardClick={onCardClick}
              onUpdateTask={onUpdateTask}
              onQuickDone={onQuickDone}
            />
          </div>
        </section>

        {/* Row 2: Urgent & Important */}
        <section className="tasks-row tasks-row-q1" aria-label="Urgent & Important">
          <QuadrantDroppable
            id={Q1}
            tasks={q1Tasks}
            onCardClick={onCardClick}
            onToggleUrgent={onToggleUrgent}
            onToggleImportant={onToggleImportant}
            onUpdateTask={onUpdateTask}
          />
        </section>

        {/* Row 3: Urgent (also urgent) */}
        <section className="tasks-row tasks-row-q3" aria-label="Urgent">
          <QuadrantDroppable
            id={Q3}
            tasks={q3Tasks}
            onCardClick={onCardClick}
            onToggleUrgent={onToggleUrgent}
            onToggleImportant={onToggleImportant}
            onUpdateTask={onUpdateTask}
          />
        </section>

        {/* Row 4: Important */}
        <section className="tasks-row tasks-row-q2" aria-label="Important">
          <QuadrantDroppable
            id={Q2}
            tasks={q2Tasks}
            onCardClick={onCardClick}
            onToggleUrgent={onToggleUrgent}
            onToggleImportant={onToggleImportant}
            onUpdateTask={onUpdateTask}
          />
        </section>

        {/* Row 5: Later */}
        <section className="tasks-row tasks-row-q4" aria-label="Later">
          <QuadrantDroppable
            id={Q4}
            tasks={q4Tasks}
            onCardClick={onCardClick}
            onToggleUrgent={onToggleUrgent}
            onToggleImportant={onToggleImportant}
            onUpdateTask={onUpdateTask}
          />
        </section>

        {/* Row 6: Done — collapsible, same panel style as other sections */}
        <section className="tasks-row tasks-row-done" aria-label="Done">
          <DoneColumn
            tasks={done}
            onCardClick={onCardClick}
            onUpdateTask={onUpdateTask}
            collapsible={{ open: doneOpen, onToggle: () => setDoneOpen((o) => !o) }}
          />
        </section>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask ? <TaskCardPreview task={activeTask} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
