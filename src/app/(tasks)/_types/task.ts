export type TaskStatus = "backlog" | "doing" | "done";

export type PromoteToUrgentWhen = "2_days_before_due" | "after_days_in_later";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  isUrgent: boolean;
  isImportant: boolean;
  status: TaskStatus;
  createdAt: number;
  updatedAt?: number;
  /** When the task entered its current status (for "time in section"). */
  statusEnteredAt?: number;
  dueDate?: number;
  promoteToUrgentWhen?: PromoteToUrgentWhen;
  promoteAfterDaysInLater?: number;
  backlogLaterSince?: number;
  completedAt?: number;
  /** Future-ready: not fully implemented in UI */
  subtasks?: { id: string; title: string; completed: boolean }[];
  recurring?: { interval: "day" | "week" | "month"; intervalCount: number };
  archivedAt?: number;
  sortOrder?: number;
  tags?: string[];
  timeEstimateMinutes?: number;
}

export function createTask(overrides: Partial<Task> & { title: string }): Task {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title,
    notes: overrides.notes,
    isUrgent: overrides.isUrgent ?? false,
    isImportant: overrides.isImportant ?? false,
    status: overrides.status ?? "backlog",
    createdAt: overrides.createdAt ?? Date.now(),
    updatedAt: overrides.updatedAt,
    statusEnteredAt: overrides.statusEnteredAt,
    dueDate: overrides.dueDate,
    promoteToUrgentWhen: overrides.promoteToUrgentWhen,
    promoteAfterDaysInLater: overrides.promoteAfterDaysInLater,
    backlogLaterSince: overrides.backlogLaterSince,
    completedAt: overrides.completedAt,
    subtasks: overrides.subtasks,
    recurring: overrides.recurring,
    archivedAt: overrides.archivedAt,
    sortOrder: overrides.sortOrder ?? 0,
    tags: overrides.tags,
    timeEstimateMinutes: overrides.timeEstimateMinutes,
  };
}
