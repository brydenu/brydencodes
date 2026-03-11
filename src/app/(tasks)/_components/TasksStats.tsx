"use client";

import { useMemo } from "react";
import type { Task } from "../_types/task";
import { todayKey, getStreakFromTasks } from "../_utils/datePromotion";

const DOING_LIMIT = 3;

interface TasksStatsProps {
  tasks: Task[];
}

function isCompletedToday(t: Task): boolean {
  if (t.status !== "done" || t.completedAt == null) return false;
  const d = new Date(t.completedAt);
  return d.toISOString().slice(0, 10) === todayKey();
}

export function TasksStats({ tasks }: TasksStatsProps): React.ReactElement {
  const doing = tasks.filter((t) => t.status === "doing");
  const doneTodayCount = useMemo(
    () => tasks.filter(isCompletedToday).length,
    [tasks]
  );
  const streak = useMemo(() => getStreakFromTasks(tasks), [tasks]);
  const laterCount = tasks.filter(
    (t) =>
      t.status === "backlog" && !t.isUrgent && !t.isImportant
  ).length;

  const doingFull = doing.length >= DOING_LIMIT;
  const backlogClear = laterCount === 0;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-[var(--tasks-muted)]">
          Doing
        </span>
        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--tasks-border)]">
          <div
            className="h-full rounded-full bg-[var(--tasks-accent)] transition-all"
            style={{
              width: `${(doing.length / DOING_LIMIT) * 100}%`,
            }}
          />
        </div>
        <span className="text-xs text-[var(--tasks-foreground)]">
          {doing.length}/{DOING_LIMIT}
        </span>
      </div>
      <div className="text-xs text-[var(--tasks-muted)]">
        Done today: <strong className="text-[var(--tasks-foreground)]">{doneTodayCount}</strong>
      </div>
      {streak > 0 && (
        <div className="text-xs text-[var(--tasks-muted)]">
          Streak: <strong className="text-[var(--tasks-q2)]">{streak} day{streak !== 1 ? "s" : ""}</strong>
        </div>
      )}
      {doingFull && (
        <span className="rounded-full bg-[var(--tasks-accent-muted)]/30 px-2 py-0.5 text-xs font-medium text-[var(--tasks-accent)]">
          Focus mode
        </span>
      )}
      {backlogClear && (
        <span className="rounded-full bg-[var(--tasks-q3)]/20 px-2 py-0.5 text-xs font-medium text-[var(--tasks-q3)]">
          Backlog clear
        </span>
      )}
    </div>
  );
}
