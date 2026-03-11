import Link from "next/link";

export function TasksEscapeHatch(): React.ReactElement {
  return (
    <Link
      href="/v1"
      className="text-sm font-medium text-[var(--tasks-muted)] hover:text-[var(--tasks-foreground)] transition-colors"
    >
      ← Back to Hub
    </Link>
  );
}
