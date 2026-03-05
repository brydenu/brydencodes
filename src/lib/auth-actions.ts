"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Sign in with access key (env). On match, signs in to Supabase with SUPABASE_ADMIN_* credentials. */
export async function loginWithSecret(formData: FormData): Promise<{ error?: string }> {
  const accessKeyInput = (formData.get("password") as string) ?? "";
  const nextUrl = (formData.get("next_url") as string)?.trim() || "/v1";
  const accessKey = process.env.ACCESS_KEY;
  const email = process.env.SUPABASE_ADMIN_EMAIL;
  const supabasePassword = process.env.SUPABASE_ADMIN_PASSWORD;
  if (!accessKey || !email || !supabasePassword) return { error: "Admin not configured." };
  if (accessKeyInput !== accessKey) return { error: "Invalid access key." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: supabasePassword });
  if (error) return { error: error.message };
  redirect(nextUrl);
}

/** Sign out and redirect to hub. */
export async function signOut(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/v1");
}
