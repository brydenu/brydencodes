import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedPosts, getPublishedTags } from "@/lib/blog/data";

export const metadata: Metadata = {
  title: "Blog",
  description: "Personal blog",
};

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  const tag = typeof params.tag === "string" ? params.tag : undefined;
  // #region agent log
  let posts: Awaited<ReturnType<typeof getPublishedPosts>>;
  let tags: Awaited<ReturnType<typeof getPublishedTags>>;
  try {
    [posts, tags] = await Promise.all([
      getPublishedPosts({ tag }),
      getPublishedTags(),
    ]);
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string; details?: unknown };
    fetch('http://127.0.0.1:7717/ingest/59793f13-b907-4aae-b5ce-86a1b781ffc5',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'dd9a01'},body:JSON.stringify({sessionId:'dd9a01',location:'blog/page.tsx',message:'Blog page catch',data:{code:e?.code,message:e?.message,details:e?.details},timestamp:Date.now(),hypothesisId:'H5',runId:'post-fix'})}).catch(()=>{});
    if (e?.code === "PGRST205") {
      return (
        <>
          <header className="mb-10">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--blog-foreground)] md:text-3xl">
              Blog
            </h1>
            <p className="mt-2 text-[var(--blog-muted)]">
              Notes and posts.
            </p>
          </header>
          <div className="rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] p-6 text-[var(--blog-foreground)]">
            <p className="font-medium">Blog not set up yet</p>
            <p className="mt-2 text-sm text-[var(--blog-muted)]">
              The <code className="rounded bg-[var(--blog-border)] px-1.5 py-0.5 font-mono text-xs">posts</code> table
              does not exist in Supabase. Run the migration in{" "}
              <code className="rounded bg-[var(--blog-border)] px-1.5 py-0.5 font-mono text-xs">supabase/migrations/</code>{" "}
              (see <code className="rounded bg-[var(--blog-border)] px-1.5 py-0.5 font-mono text-xs">supabase/README.md</code> for steps).
            </p>
          </div>
        </>
      );
    }
    throw err;
  }
  // #endregion

  return (
    <>
      <header className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--blog-foreground)] md:text-3xl">
          Blog
        </h1>
        <p className="mt-2 text-[var(--blog-muted)]">
          Notes and posts.
        </p>
      </header>

      {tags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Link
            href="/blog"
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              !tag
                ? "bg-[var(--blog-accent)] text-white"
                : "bg-[var(--blog-border)] text-[var(--blog-foreground)] hover:bg-[var(--blog-muted)]/20"
            }`}
          >
            All
          </Link>
          {tags.map((t) => (
            <Link
              key={t}
              href={tag === t ? "/blog" : `/blog?tag=${encodeURIComponent(t)}`}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                tag === t
                  ? "bg-[var(--blog-accent)] text-white"
                  : "bg-[var(--blog-border)] text-[var(--blog-foreground)] hover:bg-[var(--blog-muted)]/20"
              }`}
            >
              {t}
            </Link>
          ))}
        </div>
      )}

      <ul className="space-y-8">
        {posts.length === 0 ? (
          <li className="text-[var(--blog-muted)]">No posts yet.</li>
        ) : (
          posts.map((post) => (
            <li key={post.id}>
              <article>
                <Link href={`/blog/${post.slug}`} className="group block">
                  <h2 className="text-lg font-semibold text-[var(--blog-foreground)] group-hover:text-[var(--blog-accent)] transition-colors md:text-xl">
                    {post.title}
                  </h2>
                  {post.description && (
                    <p className="mt-1 text-sm text-[var(--blog-muted)] line-clamp-2">
                      {post.description}
                    </p>
                  )}
                  <time
                    dateTime={post.published_at ?? undefined}
                    className="mt-2 block text-xs text-[var(--blog-muted)]"
                  >
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : null}
                  </time>
                </Link>
                {post.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {post.tags.map((t) => (
                      <Link
                        key={t}
                        href={`/blog?tag=${encodeURIComponent(t)}`}
                        className="text-xs text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        #{t}
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            </li>
          ))
        )}
      </ul>
    </>
  );
}
