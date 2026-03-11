import type { Task } from "../_types/task";

const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * Returns task updates to apply: due-date promotion, auto-move to Urgent & Important,
 * and backlogLaterSince when entering/leaving Later is handled by the store on move.
 */
export function getDueDatePromotionUpdates(
  tasks: Task[],
  now: number = Date.now()
): Map<string, Partial<Task>> {
  const updates = new Map<string, Partial<Task>>();

  for (const task of tasks) {
    const patch: Partial<Task> = {};

    // Overdue or due within 2 days: if not in Doing and not already U&I, promote
    if (task.dueDate != null) {
      const dueIn = task.dueDate - now;
      const isOverdueOrSoon = dueIn <= TWO_DAYS_MS;
      const notInDoing = task.status !== "doing";
      const notUrgentImportant =
        !(task.isUrgent && task.isImportant);

      if (isOverdueOrSoon && notInDoing && notUrgentImportant) {
        patch.isUrgent = true;
        patch.isImportant = true;
      }

      // Scheduled promotion: 2 days before due
      if (
        task.promoteToUrgentWhen === "2_days_before_due" &&
        dueIn <= TWO_DAYS_MS &&
        dueIn > 0
      ) {
        patch.isUrgent = true;
        patch.isImportant = true;
      }
    }

    // Scheduled promotion: after X days in Later
    if (
      task.promoteToUrgentWhen === "after_days_in_later" &&
      task.promoteAfterDaysInLater != null &&
      task.backlogLaterSince != null
    ) {
      const thresholdMs =
        task.promoteAfterDaysInLater * 24 * 60 * 60 * 1000;
      if (now - task.backlogLaterSince >= thresholdMs) {
        patch.isUrgent = true;
        patch.isImportant = true;
        patch.backlogLaterSince = undefined;
      }
    }

    if (Object.keys(patch).length > 0) {
      updates.set(task.id, { ...updates.get(task.id), ...patch });
    }
  }

  return updates;
}

/** Whether task needs attention (overdue or due within 2 days) for glow/pulse. */
export function taskNeedsAttention(task: Task, now: number = Date.now()): boolean {
  if (task.dueDate == null) return false;
  const dueIn = task.dueDate - now;
  return dueIn <= TWO_DAYS_MS;
}

const MIN_MS = 60 * 1000;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

export function formatAddedAgo(createdAt: number, now: number = Date.now()): string {
  const elapsed = now - createdAt;
  if (elapsed < MIN_MS) return "Just now";
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MIN_MS)}m ago`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}h ago`;
  const days = Math.floor(elapsed / DAY_MS);
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

export function formatDue(dueDate: number, now: number = Date.now()): string {
  const dueIn = dueDate - now;
  if (dueIn < 0) {
    const days = Math.floor(-dueIn / DAY_MS);
    if (days === 0) return "Overdue today";
    return days === 1 ? "Overdue 1 day" : `Overdue ${days} days`;
  }
  if (dueIn < MIN_MS) return "Due very soon";
  if (dueIn < HOUR_MS) return `Due in ${Math.floor(dueIn / MIN_MS)}m`;
  if (dueIn < DAY_MS) {
    const h = Math.floor(dueIn / HOUR_MS);
    return h === 1 ? "Due in 1h" : `Due in ${h}h`;
  }
  const days = Math.floor(dueIn / DAY_MS);
  if (days === 1) return "Due tomorrow";
  if (days === 0) return "Due today";
  return `Due in ${days} days`;
}

/** Start of today in local time (ms). */
export function startOfTodayMs(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** YYYY-MM-DD for today. */
export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Format timestamp as "Mar 11, 2025 at 2:30 PM" (locale date + time). */
export function formatDateTime(ms: number): string {
  const d = new Date(ms);
  const date = d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${date} at ${time}`;
}

/** No-op: completion is recorded via tasks.completed_at when a task is set to done. */
export function addCompletionToday(): void {
  // no-op
}

/** Consecutive days with at least one completion (from tasks), ending today. */
export function getStreakFromTasks(tasks: Task[]): number {
  const completionDates = tasks
    .filter((t) => t.status === "done" && t.completedAt != null)
    .map((t) => new Date(t.completedAt!).toISOString().slice(0, 10));
  const unique = [...new Set(completionDates)].sort();
  const today = todayKey();
  if (!unique.includes(today)) return 0;
  let streak = 0;
  let cursor = today;
  for (let i = unique.length - 1; i >= 0; i--) {
    if (unique[i] === cursor) {
      streak++;
      const d = new Date(cursor + "T12:00:00");
      d.setDate(d.getDate() - 1);
      cursor = d.toISOString().slice(0, 10);
    } else break;
  }
  return streak;
}
