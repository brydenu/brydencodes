import { createClient } from "@/lib/supabase/server";
import type { Post } from "./types";

/** Public list: published posts with scheduled_for in the past or null */
export async function getPublishedPosts(options?: {
  tag?: string;
  limit?: number;
}): Promise<Post[]> {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("*")
    .not("published_at", "is", null)
    .or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`)
    .order("published_at", { ascending: false });

  if (options?.tag) {
    query = query.contains("tags", [options.tag]);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  // #region agent log
  if (error) {
    fetch('http://127.0.0.1:7717/ingest/59793f13-b907-4aae-b5ce-86a1b781ffc5',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'dd9a01'},body:JSON.stringify({sessionId:'dd9a01',location:'data.ts:getPublishedPosts',message:'Supabase error',data:{code:error?.code,message:error?.message,details:error?.details},timestamp:Date.now(),hypothesisId:'H1'})}).catch(()=>{});
  }
  // #endregion
  if (error) throw error;
  return (data ?? []) as Post[];
}

/** Single published post by slug (public). */
export async function getPublishedPostBySlug(slug: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .not("published_at", "is", null)
    .or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`)
    .single();
  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as Post;
}

/** All posts for the authenticated author (including drafts). */
export async function getAuthorPosts(): Promise<Post[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("author_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Post[];
}

/** Single post by id for author (for edit page). */
export async function getAuthorPostById(id: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("id", id)
    .eq("author_id", user.id)
    .single();
  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as Post;
}

/** Single post by slug for author (for edit page). */
export async function getAuthorPostBySlug(slug: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("author_id", user.id)
    .single();
  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as Post;
}

/** All distinct tags from published posts (for filter UI). */
export async function getPublishedTags(): Promise<string[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("tags")
    .not("published_at", "is", null)
    .or(`scheduled_for.is.null,scheduled_for.lte.${new Date().toISOString()}`);
  // #region agent log
  if (error) {
    fetch('http://127.0.0.1:7717/ingest/59793f13-b907-4aae-b5ce-86a1b781ffc5',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'dd9a01'},body:JSON.stringify({sessionId:'dd9a01',location:'data.ts:getPublishedTags',message:'Supabase error',data:{code:error?.code,message:error?.message,details:error?.details},timestamp:Date.now(),hypothesisId:'H2'})}).catch(()=>{});
  }
  // #endregion
  if (error) throw error;
  const tags = new Set<string>();
  (data ?? []).forEach((row: { tags: string[] }) => {
    (row.tags ?? []).forEach((t: string) => tags.add(t));
  });
  return Array.from(tags).sort();
}
