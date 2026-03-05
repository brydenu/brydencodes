import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import { BlogEscapeHatch } from "./BlogEscapeHatch";
import { BlogSignOut } from "./BlogSignOut";

interface BlogNavProps {
  user: User | null;
}

export function BlogNav({ user }: BlogNavProps): React.ReactElement {
  return (
    <nav className="flex items-center justify-between gap-4 border-b border-[var(--blog-border)] px-4 py-4 md:px-8">
      <BlogEscapeHatch />
      <div className="flex items-center gap-6">
        <Link
          href="/blog"
          className="text-sm font-medium text-[var(--blog-muted)] hover:text-[var(--blog-foreground)] transition-colors"
        >
          Posts
        </Link>
        {user && (
          <>
            <Link
              href="/blog/admin"
              className="text-sm font-medium text-[var(--blog-muted)] hover:text-[var(--blog-foreground)] transition-colors"
            >
              My posts
            </Link>
            <Link
              href="/blog/new"
              className="text-sm font-medium text-[var(--blog-accent)] hover:underline"
            >
              New post
            </Link>
            <BlogSignOut />
          </>
        )}
      </div>
    </nav>
  );
}
