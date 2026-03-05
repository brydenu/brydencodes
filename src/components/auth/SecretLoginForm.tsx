"use client";

import { useActionState } from "react";
import { loginWithSecret } from "@/lib/auth-actions";

interface SecretLoginFormProps {
  nextUrl: string;
  initialError: string | null;
}

export function SecretLoginForm({ nextUrl, initialError }: SecretLoginFormProps): React.ReactElement {
  const [state, formAction] = useActionState(
    async (_: unknown, formData: FormData) => loginWithSecret(formData),
    null as { error?: string } | null
  );
  const error = state?.error ?? (initialError === "auth" ? "Invalid access key." : null);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next_url" value={nextUrl} />
      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Access key
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Enter the access key"
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-foreground"
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-md bg-foreground px-4 py-2.5 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
      >
        Sign in
      </button>
    </form>
  );
}
