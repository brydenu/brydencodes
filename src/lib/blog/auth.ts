import type { User } from "@supabase/supabase-js";
import { getSession, requireAuth } from "@/lib/auth";

/** Blog uses site-wide session. */
export async function getBlogSession(): Promise<{ user: User | null }> {
  return getSession();
}

/** Redirects to global /login if not authenticated. */
export async function requireBlogAuth(returnPath: string): Promise<User> {
  return requireAuth(returnPath);
}
