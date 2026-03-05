"use client";

import { signOut } from "@/lib/auth-actions";

export function SignOutButton(): React.ReactElement {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="text-sm font-medium text-muted hover:text-foreground transition-colors"
      >
        Sign out
      </button>
    </form>
  );
}
