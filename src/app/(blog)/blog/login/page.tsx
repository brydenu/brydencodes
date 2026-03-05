import type { Metadata } from "next";
import Link from "next/link";
import { BlogLoginForm } from "@/app/(blog)/_components/BlogLoginForm";

export const metadata: Metadata = {
  title: "Sign in – Blog",
  description: "Sign in to manage blog posts",
};

export default async function BlogLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  return (
    <div className="mx-auto max-w-sm space-y-8 pt-12">
      <div>
        <h1 className="text-xl font-semibold text-[var(--blog-foreground)]">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-[var(--blog-muted)]">
          Same site-wide access key. Sign in to manage posts.
        </p>
      </div>
      <BlogLoginForm nextUrl={params.next ?? "/blog"} initialError={params.error ?? null} />
      <p className="text-center text-sm text-[var(--blog-muted)]">
        <Link href="/login" className="text-[var(--blog-accent)] hover:underline">
          Site sign in
        </Link>
        {" · "}
        <Link href="/blog" className="hover:text-[var(--blog-foreground)]">
          ← Back to blog
        </Link>
      </p>
    </div>
  );
}
