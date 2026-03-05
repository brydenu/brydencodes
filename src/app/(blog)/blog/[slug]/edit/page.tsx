import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBlogAuth } from "@/lib/blog/auth";
import { getAuthorPostBySlug } from "@/lib/blog/data";
import { PostForm } from "@/app/(blog)/_components/PostForm";
import { updatePost } from "@/app/(blog)/_actions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getAuthorPostBySlug(slug);
  if (!post) return { title: "Edit post" };
  return { title: `Edit: ${post.title} – Blog` };
}

export default async function BlogEditPage({ params }: Props): Promise<React.ReactElement> {
  const { slug } = await params;
  await requireBlogAuth(`/blog/${slug}/edit`);
  const post = await getAuthorPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/blog/${post.slug}`} className="text-sm text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]">
          ← View post
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-[var(--blog-foreground)]">
          Edit: {post.title}
        </h1>
      </div>
      <PostForm mode="edit" post={post} action={updatePost} />
    </div>
  );
}
