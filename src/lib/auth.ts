import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

/** Site-wide session (same Supabase auth for hub, blog, and future branches). */
export async function getSession(): Promise<{ user: User | null }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { user };
}

/** Redirects to /login if not authenticated. Use for any protected route (blog admin, future branches). */
export async function requireAuth(returnPath: string): Promise<User> {
  const { user } = await getSession();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  }
  return user;
}
