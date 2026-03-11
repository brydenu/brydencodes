"use client";

import { useRef, useState } from "react";
import type { AddTaskPlacement } from "../_hooks/useTasksStore";

const PLACEMENT_OPTIONS: { key: string; value: AddTaskPlacement; label: string }[] = [
  { key: "backlog-later", value: { status: "backlog", isUrgent: false, isImportant: false }, label: "Backlog (Later)" },
  { key: "backlog-u-i", value: { status: "backlog", isUrgent: true, isImportant: true }, label: "Urgent & Important" },
  { key: "backlog-urgent", value: { status: "backlog", isUrgent: true, isImportant: false }, label: "Urgent" },
  { key: "backlog-important", value: { status: "backlog", isUrgent: false, isImportant: true }, label: "Important" },
  { key: "doing", value: { status: "doing" }, label: "Doing" },
  { key: "done", value: { status: "done" }, label: "Done" },
];

interface BrainDumpInputProps {
  onAdd: (title: string, placement: AddTaskPlacement) => void;
  doingCount?: number;
}

const DOING_LIMIT = 3;

export function BrainDumpInput({
  onAdd,
  doingCount = 0,
}: BrainDumpInputProps): React.ReactElement {
  const [value, setValue] = useState("");
  const [placementKey, setPlacementKey] = useState("backlog-later");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    const opt = placementOptions.find((o) => o.key === placementKey);
    const placement = opt?.value ?? PLACEMENT_OPTIONS[0].value;
    const effectivePlacement =
      placement.status === "doing" && doingCount >= DOING_LIMIT
        ? { status: "backlog" as const, isUrgent: false, isImportant: false }
        : placement;
    onAdd(trimmed, effectivePlacement);
    setValue("");
    inputRef.current?.focus();
  };

  const placementOptions = PLACEMENT_OPTIONS.filter(
    (o) => o.value.status !== "doing" || doingCount < DOING_LIMIT
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Add a task…"
        aria-label="Add a task"
        className="min-w-0 flex-1 rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-4 py-3 text-lg text-[var(--tasks-foreground)] placeholder:text-[var(--tasks-muted)] focus:border-[var(--tasks-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--tasks-accent)]"
      />
      <div className="flex shrink-0 items-center gap-2">
        <select
          value={placementOptions.some((o) => o.key === placementKey) ? placementKey : "backlog-later"}
          onChange={(e) => setPlacementKey(e.target.value)}
          aria-label="Place task in"
          className="rounded-lg border border-[var(--tasks-border)] bg-[var(--tasks-background)] px-3 py-2 text-sm text-[var(--tasks-foreground)] focus:border-[var(--tasks-accent)] focus:outline-none"
        >
          {placementOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-[var(--tasks-accent)] px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--tasks-accent)] focus:ring-offset-2 focus:ring-offset-[var(--tasks-background)]"
        >
          Add
        </button>
      </div>
    </form>
  );
}
