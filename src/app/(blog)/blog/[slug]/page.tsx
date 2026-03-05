import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublishedPostBySlug, getAuthorPostBySlug } from "@/lib/blog/data";
import { MdxContent } from "@/app/(blog)/_components/MdxContent";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug) ?? await getAuthorPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.description ?? undefined,
  };
}

export default async function BlogPostPage({ params }: Props): Promise<React.ReactElement> {
  const { slug } = await params;
  const published = await getPublishedPostBySlug(slug);
  const authorDraft = published ? null : await getAuthorPostBySlug(slug);
  const post = published ?? authorDraft;
  if (!post) notFound();
  const isDraft = !!authorDraft;

  return (
    <article>
      {isDraft && (
        <div className="mb-6 rounded-md border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-sm text-amber-800 dark:text-amber-200">
          This is a draft. Only you can see it.{" "}
          <Link href={`/blog/${slug}/edit`} className="font-medium underline">
            Edit
          </Link>
        </div>
      )}
      <header className="mb-8">
        <Link
          href="/blog"
          className="text-sm text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]"
        >
          ← All posts
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--blog-foreground)] md:text-3xl">
          {post.title}
        </h1>
        {post.description && (
          <p className="mt-2 text-[var(--blog-muted)]">{post.description}</p>
        )}
        <time
          dateTime={post.published_at ?? undefined}
          className="mt-4 block text-sm text-[var(--blog-muted)]"
        >
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : null}
        </time>
        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <Link
                key={t}
                href={`/blog?tag=${encodeURIComponent(t)}`}
                className="text-sm text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]"
              >
                #{t}
              </Link>
            ))}
          </div>
        )}
      </header>
      {post.cover_image_url && (
        <div className="mb-8 overflow-hidden rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image_url}
            alt=""
            className="w-full object-cover"
          />
        </div>
      )}
      <div className="blog-prose">
        <MdxContent source={post.body} />
      </div>
    </article>
  );
}
