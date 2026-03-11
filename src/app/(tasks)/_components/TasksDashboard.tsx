"use client";

import { useState, useCallback } from "react";
import type { Task } from "../_types/task";
import { useTasksStore } from "../_hooks/useTasksStore";
import { AddTaskFloating } from "./AddTaskFloating";
import { CompletionCelebration } from "./CompletionCelebration";
import { TaskDetailModal } from "./TaskDetailModal";
import { TasksBoard } from "./TasksBoard";
import { TasksStats } from "./TasksStats";

export function TasksDashboard(): React.ReactElement {
  const { tasks, addTask, updateTask } = useTasksStore();
  const [lastCompletedId, setLastCompletedId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const selectedTask =
    selectedTaskId != null
      ? (tasks.find((t) => t.id === selectedTaskId) ?? null)
      : null;

  const handleMoveTask = useCallback(
    (
      taskId: string,
      target: { status: "backlog" | "doing" | "done"; isUrgent?: boolean; isImportant?: boolean }
    ) => {
      if (target.status === "done") setLastCompletedId(taskId);
      updateTask(taskId, {
        status: target.status,
        ...(target.isUrgent !== undefined && { isUrgent: target.isUrgent }),
        ...(target.isImportant !== undefined && { isImportant: target.isImportant }),
      });
    },
    [updateTask]
  );

  const handleToggleUrgent = (taskId: string): void => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) updateTask(taskId, { isUrgent: !task.isUrgent });
  };

  const handleToggleImportant = (taskId: string): void => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) updateTask(taskId, { isImportant: !task.isImportant });
  };

  const handleUpdateTask = (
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
  ): void => {
    updateTask(taskId, updates);
  };

  const handleQuickDone = (taskId: string): void => {
    handleMoveTask(taskId, { status: "done" });
  };

  const doingCount = tasks.filter((t) => t.status === "doing").length;

  return (
    <div className="flex flex-col gap-6">
      <CompletionCelebration
        taskId={lastCompletedId}
        onComplete={() => setLastCompletedId(null)}
      />

      <TaskDetailModal
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
      />

      <section aria-label="Task board">
        <TasksBoard
          tasks={tasks}
          todayStats={<TasksStats tasks={tasks} />}
          onCardClick={setSelectedTaskId}
          onMoveTask={handleMoveTask}
          onToggleUrgent={handleToggleUrgent}
          onToggleImportant={handleToggleImportant}
          onUpdateTask={handleUpdateTask}
          onQuickDone={handleQuickDone}
        />
      </section>

      <AddTaskFloating onAdd={addTask} doingCount={doingCount} />
    </div>
  );
}
