"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Task } from "../_types/task";
import { createTask } from "../_types/task";
import { getDueDatePromotionUpdates } from "../_utils/datePromotion";
import {
  rowToTask,
  taskToInsertRow,
  taskUpdatesToRow,
  type TaskRow,
} from "../_utils/taskDb";

export type AddTaskPlacement = {
  status: Task["status"];
  isUrgent?: boolean;
  isImportant?: boolean;
};

export type CreateTaskInput = {
  title: string;
  placement?: AddTaskPlacement;
  notes?: string;
  dueDate?: number;
};

function applyPromotion(tasks: Task[]): Task[] {
  const updates = getDueDatePromotionUpdates(tasks);
  if (updates.size === 0) return tasks;
  return tasks.map((t) => {
    const patch = updates.get(t.id);
    return patch ? { ...t, ...patch } : t;
  });
}

export function useTasksStore(): {
  tasks: Task[];
  addTask: (input: CreateTaskInput) => void;
  updateTask: (
    id: string,
    updates: Partial<
      Pick<
        Task,
        | "status"
        | "isUrgent"
        | "isImportant"
        | "title"
        | "notes"
        | "dueDate"
        | "promoteToUrgentWhen"
        | "promoteAfterDaysInLater"
        | "backlogLaterSince"
        | "completedAt"
        | "statusEnteredAt"
      >
    >
  ) => void;
  setTasks: (tasks: Task[]) => void;
} {
  const [tasks, setTasksState] = useState<Task[]>([]);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) {
        if (!cancelled) setTasksState([]);
        return;
      }
      const { data: rows, error } = await supabase
        .from("tasks")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error || !rows) {
        if (!cancelled) setTasksState([]);
        return;
      }
      const loaded = (rows as TaskRow[]).map(rowToTask);
      const withPromotion = applyPromotion(loaded);
      if (!cancelled) setTasksState(withPromotion);
      // Persist any promotion updates to Supabase
      const promotionUpdates = getDueDatePromotionUpdates(loaded);
      if (promotionUpdates.size > 0) {
        for (const [id, patch] of promotionUpdates) {
          const payload = taskUpdatesToRow(patch);
          if (Object.keys(payload).length > 0) {
            await supabase.from("tasks").update(payload).eq("id", id);
          }
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const addTask = useCallback(
    async (input: CreateTaskInput) => {
      const trimmed = input.title.trim();
      if (!trimmed) return;
      const placement = input.placement;
      const status = placement?.status ?? "backlog";
      const isUrgent = placement?.isUrgent ?? false;
      const isImportant = placement?.isImportant ?? false;
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const insertPayload = taskToInsertRow(
        {
          title: trimmed,
          status,
          isUrgent,
          isImportant,
          notes: input.notes,
          dueDate: input.dueDate,
        },
        user.id
      );
      const { data: row, error } = await supabase
        .from("tasks")
        .insert(insertPayload)
        .select()
        .single();
      if (error || !row) return;
      const task = rowToTask(row as TaskRow);
      setTasksState((prev) => {
        const next = [...prev, task];
        const after = applyPromotion(next);
        // Persist promotion updates for any affected tasks
        const promotionUpdates = getDueDatePromotionUpdates(next);
        if (promotionUpdates.size > 0) {
          for (const [id, patch] of promotionUpdates) {
            const payload = taskUpdatesToRow(patch);
            if (Object.keys(payload).length > 0) {
              supabase.from("tasks").update(payload).eq("id", id).then(() => {});
            }
          }
        }
        return after;
      });
    },
    []
  );

  const updateTask = useCallback(
    (
      id: string,
      updates: Partial<
        Pick<
          Task,
          | "status"
          | "isUrgent"
          | "isImportant"
          | "title"
          | "notes"
          | "dueDate"
          | "promoteToUrgentWhen"
          | "promoteAfterDaysInLater"
          | "backlogLaterSince"
          | "completedAt"
          | "statusEnteredAt"
        >
      >
    ) => {
      setTasksState((prev) => {
        const task = prev.find((t) => t.id === id);
        if (!task) return prev;

        const newStatus = updates.status ?? task.status;
        const wasLater =
          task.status === "backlog" &&
          !task.isUrgent &&
          !task.isImportant;
        const willBeLater =
          newStatus === "backlog" &&
          (updates.isUrgent === false ||
            (updates.isUrgent === undefined && !task.isUrgent)) &&
          (updates.isImportant === false ||
            (updates.isImportant === undefined && !task.isImportant));

        let backlogLaterSince = updates.backlogLaterSince ?? task.backlogLaterSince;
        if (!wasLater && willBeLater) backlogLaterSince = Date.now();
        if (wasLater && !willBeLater) backlogLaterSince = undefined;

        let completedAt = updates.completedAt ?? task.completedAt;
        if (newStatus === "done" && task.status !== "done") {
          completedAt = Date.now();
        }

        const statusChanged = newStatus !== task.status;
        const statusEnteredAt = statusChanged
          ? Date.now()
          : (updates.statusEnteredAt ?? task.statusEnteredAt ?? task.createdAt);

        const merged = {
          ...task,
          ...updates,
          backlogLaterSince,
          completedAt,
          statusEnteredAt,
        };
        const next = prev.map((t) => (t.id === id ? merged : t));
        const after = applyPromotion(next);

        const payload = taskUpdatesToRow(merged);
        if (Object.keys(payload).length > 0) {
          createClient()
            .from("tasks")
            .update(payload)
            .eq("id", id)
            .then(() => {});
        }
        const promotionUpdates = getDueDatePromotionUpdates(next);
        if (promotionUpdates.size > 0) {
          for (const [tid, patch] of promotionUpdates) {
            const p = taskUpdatesToRow(patch);
            if (Object.keys(p).length > 0) {
              createClient()
                .from("tasks")
                .update(p)
                .eq("id", tid)
                .then(() => {});
            }
          }
        }
        return after;
      });
    },
    []
  );

  const setTasks = useCallback((next: Task[]) => {
    setTasksState(next);
  }, []);

  return { tasks, addTask, updateTask, setTasks };
}
