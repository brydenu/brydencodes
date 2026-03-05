import Link from "next/link";

export function BlogEscapeHatch(): React.ReactElement {
  return (
    <Link
      href="/v1"
      className="text-sm font-medium text-[var(--blog-muted)] hover:text-[var(--blog-foreground)] transition-colors"
    >
      ← Back to Hub
    </Link>
  );
}
