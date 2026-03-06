"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { PostInsert, PostUpdate } from "@/lib/blog/types";

const BLOG_COVERS_BUCKET = "blog-covers";

/** Generate URL-safe slug from title (e.g. "My Post Title!" -> "my-post-title"). */
function slugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "post";
}

export async function createPost(formData: FormData): Promise<{ error?: string; id?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required" };

  const body = (formData.get("body") as string)?.trim() ?? "";
  if (!body) return { error: "Body is required" };

  const rawSlug = (formData.get("slug") as string)?.trim();
  const slug = rawSlug ? rawSlug : slugFromTitle(title);

  const publishedAt = (formData.get("published_at") as string) || null;
  const scheduledFor = (formData.get("scheduled_for") as string) || null;
  const tagsRaw = (formData.get("tags") as string)?.trim() ?? "";
  const tags = tagsRaw ? tagsRaw.split(/\s*,\s*/).filter(Boolean) : [];

  const insert: PostInsert = {
    slug,
    title,
    description: (formData.get("description") as string)?.trim() || null,
    body,
    published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
    scheduled_for: scheduledFor ? new Date(scheduledFor).toISOString() : null,
    cover_image_url: (formData.get("cover_image_url") as string) || null,
    tags,
    author_id: user.id,
  };

  const { data, error } = await supabase.from("posts").insert(insert).select("id").single();
  if (error) return { error: error.message };
  revalidatePath("/blog");
  return { id: data.id };
}

export async function updatePost(
  id: string,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const title = (formData.get("title") as string)?.trim();
  if (!title) return { error: "Title is required" };

  const body = (formData.get("body") as string)?.trim() ?? "";
  if (!body) return { error: "Body is required" };

  const rawSlug = (formData.get("slug") as string)?.trim();
  const slug = rawSlug ? rawSlug : slugFromTitle(title);

  const publishedAt = (formData.get("published_at") as string) || null;
  const scheduledFor = (formData.get("scheduled_for") as string) || null;
  const tagsRaw = (formData.get("tags") as string)?.trim() ?? "";
  const tags = tagsRaw ? tagsRaw.split(/\s*,\s*/).filter(Boolean) : [];

  const update: PostUpdate = {
    slug,
    title,
    description: (formData.get("description") as string)?.trim() || null,
    body,
    published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
    scheduled_for: scheduledFor ? new Date(scheduledFor).toISOString() : null,
    cover_image_url: (formData.get("cover_image_url") as string) || null,
    tags,
  };

  const { error } = await supabase
    .from("posts")
    .update(update)
    .eq("id", id)
    .eq("author_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  return {};
}

export async function uploadCoverImage(formData: FormData): Promise<{ error?: string; url?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const file = formData.get("file") as File | null;
  if (!file || !file.size) return { error: "No file" };

  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${user.id}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BLOG_COVERS_BUCKET)
    .upload(path, file, { upsert: false });
  if (uploadError) return { error: uploadError.message };

  const { data: urlData } = supabase.storage.from(BLOG_COVERS_BUCKET).getPublicUrl(path);
  return { url: urlData.publicUrl };
}
