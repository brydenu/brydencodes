import type { Task } from "../_types/task";
import type { PromoteToUrgentWhen } from "../_types/task";

/** Supabase row shape (snake_case, timestamptz as ISO string or null). */
export interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  notes: string | null;
  is_urgent: boolean;
  is_important: boolean;
  status: "backlog" | "doing" | "done";
  created_at: string;
  updated_at: string;
  status_entered_at?: string | null;
  due_date: string | null;
  promote_to_urgent_when: PromoteToUrgentWhen | null;
  promote_after_days_in_later: number | null;
  backlog_later_since: string | null;
  completed_at: string | null;
  subtasks: unknown;
  recurring: unknown;
  archived_at: string | null;
  sort_order: number;
  tags: string[];
  time_estimate_minutes: number | null;
}

function parseMs(value: string | null | undefined): number | undefined {
  if (value == null) return undefined;
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? undefined : ms;
}

export function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    notes: row.notes ?? undefined,
    isUrgent: row.is_urgent,
    isImportant: row.is_important,
    status: row.status,
    createdAt: parseMs(row.created_at) ?? 0,
    updatedAt: parseMs(row.updated_at),
    statusEnteredAt: parseMs(row.status_entered_at),
    dueDate: parseMs(row.due_date),
    promoteToUrgentWhen: row.promote_to_urgent_when ?? undefined,
    promoteAfterDaysInLater: row.promote_after_days_in_later ?? undefined,
    backlogLaterSince: parseMs(row.backlog_later_since),
    completedAt: parseMs(row.completed_at),
    subtasks: Array.isArray(row.subtasks)
      ? (row.subtasks as { id: string; title: string; completed: boolean }[])
      : undefined,
    recurring:
      row.recurring &&
      typeof row.recurring === "object" &&
      "interval" in row.recurring &&
      "intervalCount" in row.recurring
        ? (row.recurring as { interval: "day" | "week" | "month"; intervalCount: number })
        : undefined,
    archivedAt: parseMs(row.archived_at),
    sortOrder: row.sort_order,
    tags: row.tags?.length ? row.tags : undefined,
    timeEstimateMinutes: row.time_estimate_minutes ?? undefined,
  };
}

function toIsoOrNull(ms: number | undefined): string | null {
  if (ms == null) return null;
  const d = new Date(ms);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Payload for insert (user_id must be set by caller). */
export function taskToInsertRow(
  task: Partial<Task> & { title: string; status: Task["status"] },
  userId: string
): Record<string, unknown> {
  return {
    user_id: userId,
    title: task.title,
    notes: task.notes ?? null,
    is_urgent: task.isUrgent ?? false,
    is_important: task.isImportant ?? false,
    status: task.status,
    due_date: toIsoOrNull(task.dueDate),
    promote_to_urgent_when: task.promoteToUrgentWhen ?? null,
    promote_after_days_in_later: task.promoteAfterDaysInLater ?? null,
    backlog_later_since: toIsoOrNull(task.backlogLaterSince),
    completed_at: toIsoOrNull(task.completedAt),
    subtasks: task.subtasks ?? null,
    recurring: task.recurring ?? null,
    archived_at: toIsoOrNull(task.archivedAt),
    sort_order: task.sortOrder ?? 0,
    tags: task.tags ?? [],
    time_estimate_minutes: task.timeEstimateMinutes ?? null,
  };
}

/** Payload for update (only include fields that are present on task). */
export function taskUpdatesToRow(
  updates: Partial<
    Pick<
      Task,
      | "title"
      | "notes"
      | "isUrgent"
      | "isImportant"
      | "status"
      | "statusEnteredAt"
      | "dueDate"
      | "promoteToUrgentWhen"
      | "promoteAfterDaysInLater"
      | "backlogLaterSince"
      | "completedAt"
      | "subtasks"
      | "recurring"
      | "archivedAt"
      | "sortOrder"
      | "tags"
      | "timeEstimateMinutes"
    >
  >
): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  if (updates.title !== undefined) row.title = updates.title;
  if (updates.notes !== undefined) row.notes = updates.notes;
  if (updates.isUrgent !== undefined) row.is_urgent = updates.isUrgent;
  if (updates.isImportant !== undefined) row.is_important = updates.isImportant;
  if (updates.status !== undefined) row.status = updates.status;
  if (updates.statusEnteredAt !== undefined)
    row.status_entered_at = toIsoOrNull(updates.statusEnteredAt);
  if (updates.dueDate !== undefined) row.due_date = toIsoOrNull(updates.dueDate);
  if (updates.promoteToUrgentWhen !== undefined)
    row.promote_to_urgent_when = updates.promoteToUrgentWhen;
  if (updates.promoteAfterDaysInLater !== undefined)
    row.promote_after_days_in_later = updates.promoteAfterDaysInLater;
  if (updates.backlogLaterSince !== undefined)
    row.backlog_later_since = toIsoOrNull(updates.backlogLaterSince);
  if (updates.completedAt !== undefined)
    row.completed_at = toIsoOrNull(updates.completedAt);
  if (updates.subtasks !== undefined) row.subtasks = updates.subtasks;
  if (updates.recurring !== undefined) row.recurring = updates.recurring;
  if (updates.archivedAt !== undefined)
    row.archived_at = toIsoOrNull(updates.archivedAt);
  if (updates.sortOrder !== undefined) row.sort_order = updates.sortOrder;
  if (updates.tags !== undefined) row.tags = updates.tags;
  if (updates.timeEstimateMinutes !== undefined)
    row.time_estimate_minutes = updates.timeEstimateMinutes;
  return row;
}
