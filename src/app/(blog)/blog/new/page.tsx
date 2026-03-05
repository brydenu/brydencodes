import type { Metadata } from "next";
import Link from "next/link";
import { requireBlogAuth } from "@/lib/blog/auth";
import { PostForm } from "@/app/(blog)/_components/PostForm";

export const metadata: Metadata = {
  title: "New post – Blog",
  description: "Create a new blog post",
};

export default async function BlogNewPage(): Promise<React.ReactElement> {
  await requireBlogAuth("/blog/new");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/blog" className="text-sm text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]">
          ← Posts
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-[var(--blog-foreground)]">
          New post
        </h1>
      </div>
      <PostForm mode="create" />
    </div>
  );
}
