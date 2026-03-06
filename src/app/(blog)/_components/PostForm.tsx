"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { BlogEditor } from "./BlogEditor";
import { createPost, uploadCoverImage } from "../_actions";
import type { Post } from "@/lib/blog/types";

interface PostFormProps {
  mode: "create";
  action?: typeof createPost;
}
interface PostFormEditProps {
  mode: "edit";
  post: Post;
  action: (id: string, formData: FormData) => Promise<{ error?: string }>;
}

export function PostForm(
  props: PostFormProps | PostFormEditProps
): React.ReactElement {
  const isEdit = props.mode === "edit";
  const post = isEdit ? props.post : null;

  const [slug, setSlug] = useState(post?.slug ?? "");
  const [title, setTitle] = useState(post?.title ?? "");
  const [description, setDescription] = useState(post?.description ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [schedulePost, setSchedulePost] = useState(
    !!(post?.scheduled_for ?? post?.published_at)
  );
  const [scheduledAt, setScheduledAt] = useState(() => {
    const raw = post?.scheduled_for ?? post?.published_at;
    if (!raw) return "";
    try {
      const d = new Date(raw);
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return "";
    }
  });
  const [tags, setTags] = useState(post?.tags?.join(", ") ?? "");
  const [coverUrl, setCoverUrl] = useState(post?.cover_image_url ?? "");
  const [uploading, setUploading] = useState(false);

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    const result = await uploadCoverImage(fd);
    setUploading(false);
    if (result.url) setCoverUrl(result.url);
  }

  function applyPublishFields(formData: FormData): void {
    const action = formData.get("action") as string | null;
    if (action === "draft") {
      formData.set("published_at", "");
      formData.set("scheduled_for", "");
      return;
    }
    const schedule = formData.get("schedule_post") === "true";
    const at = (formData.get("scheduled_at") as string)?.trim();
    if (schedule && at) {
      const iso = new Date(at).toISOString();
      formData.set("published_at", iso);
      formData.set("scheduled_for", iso);
    } else {
      formData.set("published_at", new Date().toISOString());
      formData.set("scheduled_for", "");
    }
  }

  async function runCreate(
    _prev: unknown,
    formData: FormData
  ): Promise<{ error?: string; id?: string }> {
    formData.set("slug", slug);
    formData.set("title", title);
    formData.set("description", description);
    formData.set("body", body);
    applyPublishFields(formData);
    formData.set("tags", tags);
    formData.set("cover_image_url", coverUrl);
    return createPost(formData);
  }

  async function runUpdate(
    _prev: unknown,
    formData: FormData
  ): Promise<{ error?: string }> {
    formData.set("slug", slug);
    formData.set("title", title);
    formData.set("description", description);
    formData.set("body", body);
    applyPublishFields(formData);
    formData.set("tags", tags);
    formData.set("cover_image_url", coverUrl);
    if (props.mode === "edit") return props.action(props.post.id, formData);
    return {};
  }

  const [createState, createAction] = useActionState(runCreate, null as { error?: string; id?: string } | null);
  const [updateState, updateAction] = useActionState(runUpdate, null as { error?: string } | null);

  const state = isEdit ? updateState : createState;
  const action = isEdit ? updateAction : createAction;
  const error = state?.error;
  const createResult = !isEdit ? (state as { id?: string } | null) : null;
  const successId = createResult?.id ?? null;

  if (successId) {
    return (
      <div className="space-y-4">
        <p className="text-[var(--blog-accent)]">Post created.</p>
        <Link href={`/blog/${slug}`} className="text-sm underline">
          View post
        </Link>
        <Link href="/blog/new" className="ml-4 text-sm underline">
          Create another
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      {error && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium text-[var(--blog-foreground)]">
          Title <span className="text-[var(--blog-muted)]">(required)</span>
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="mt-1 w-full rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]"
        />
      </div>

      <div>
        <label htmlFor="slug" className="block text-sm font-medium text-[var(--blog-foreground)]">
          Slug (URL, optional)
        </label>
        <input
          id="slug"
          name="slug"
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="Leave empty to generate from title"
          className="mt-1 w-full rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 font-mono text-sm text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-[var(--blog-foreground)]">
          Description (optional)
        </label>
        <textarea
          id="description"
          name="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--blog-foreground)]">
          Body <span className="text-[var(--blog-muted)]">(required)</span>
        </label>
        <input type="hidden" name="body" value={body} />
        <div className="mt-1">
          <BlogEditor initialContent={body} onChange={setBody} />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--blog-foreground)]">
          Cover image
        </label>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <input
            id="cover_image"
            type="file"
            accept="image/*"
            onChange={handleCoverChange}
            className="sr-only"
          />
          <label
            htmlFor="cover_image"
            className="cursor-pointer rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-4 py-2 text-sm font-medium text-[var(--blog-foreground)] hover:bg-[var(--blog-border)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--blog-accent)]"
          >
            Browse
          </label>
          {uploading && <span className="text-sm text-[var(--blog-muted)]">Uploading…</span>}
        </div>
        {coverUrl && (
          <p className="mt-2 text-sm text-[var(--blog-muted)]">
            Current: <span className="truncate">{coverUrl}</span>
          </p>
        )}
        <input type="hidden" name="cover_image_url" value={coverUrl} />
      </div>

      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-[var(--blog-foreground)]">
          Tags (comma-separated)
        </label>
        <input
          id="tags"
          name="tags"
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="tech, nextjs"
          className="mt-1 w-full rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]"
        />
      </div>

      <div>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={schedulePost}
            onChange={(e) => setSchedulePost(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--blog-border)] text-[var(--blog-accent)] focus:ring-[var(--blog-accent)]"
          />
          <span className="text-sm font-medium text-[var(--blog-foreground)]">
            Schedule post?
          </span>
        </label>
        {schedulePost && (
          <div className="mt-2">
            <label htmlFor="scheduled_at" className="block text-sm text-[var(--blog-muted)]">
              Publish at
            </label>
            <input
              id="scheduled_at"
              name="scheduled_at"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="mt-1 rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]"
            />
          </div>
        )}
        <input type="hidden" name="schedule_post" value={schedulePost ? "true" : ""} />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="action"
          value="publish"
          className="rounded-md bg-[var(--blog-accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          {isEdit ? "Update post" : "Publish"}
        </button>
        <button
          type="submit"
          name="action"
          value="draft"
          className="rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-4 py-2 text-sm font-medium text-[var(--blog-foreground)] hover:bg-[var(--blog-border)]"
        >
          Save draft
        </button>
        <Link
          href={isEdit ? `/blog/${post?.slug}` : "/blog"}
          className="rounded-md border border-[var(--blog-border)] px-4 py-2 text-sm font-medium text-[var(--blog-foreground)] hover:bg-[var(--blog-border)]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
