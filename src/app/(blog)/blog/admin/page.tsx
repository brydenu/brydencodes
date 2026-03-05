import type { Metadata } from "next";
import Link from "next/link";
import { requireBlogAuth } from "@/lib/blog/auth";
import { getAuthorPosts } from "@/lib/blog/data";

export const metadata: Metadata = {
  title: "My posts – Blog",
  description: "Manage your blog posts and drafts",
};

export default async function BlogAdminPage(): Promise<React.ReactElement> {
  await requireBlogAuth("/blog/admin");
  const posts = await getAuthorPosts();

  return (
    <>
      <header className="mb-10">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--blog-foreground)] md:text-3xl">
          My posts
        </h1>
        <p className="mt-2 text-[var(--blog-muted)]">
          All your posts, including drafts. Only you can see this page.
        </p>
      </header>

      <ul className="space-y-6">
        {posts.length === 0 ? (
          <li className="text-[var(--blog-muted)]">
            No posts yet.{" "}
            <Link href="/blog/new" className="text-[var(--blog-accent)] hover:underline">
              Create one
            </Link>
          </li>
        ) : (
          posts.map((post) => {
            const isDraft = post.published_at == null;
            const isScheduled =
              post.published_at != null &&
              post.scheduled_for != null &&
              new Date(post.scheduled_for) > new Date();
            return (
              <li key={post.id} className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <Link
                    href={isDraft ? `/blog/${post.slug}/edit` : `/blog/${post.slug}`}
                    className="font-medium text-[var(--blog-foreground)] hover:text-[var(--blog-accent)]"
                  >
                    {post.title}
                  </Link>
                  <span className="ml-2 text-xs text-[var(--blog-muted)]">
                    {isDraft ? (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-700 dark:text-amber-400">
                        Draft
                      </span>
                    ) : isScheduled ? (
                      <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-blue-700 dark:text-blue-400">
                        Scheduled
                      </span>
                    ) : (
                      <span className="rounded bg-green-500/20 px-1.5 py-0.5 text-green-700 dark:text-green-400">
                        Published
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex gap-3 text-sm">
                  <Link
                    href={`/blog/${post.slug}/edit`}
                    className="text-[var(--blog-accent)] hover:underline"
                  >
                    Edit
                  </Link>
                  {!isDraft && (
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]"
                    >
                      View
                    </Link>
                  )}
                </div>
              </li>
            );
          })
        )}
      </ul>
    </>
  );
}
