import type { Metadata } from "next";
import { BlogNav } from "./_components/BlogNav";
import { getBlogSession } from "@/lib/blog/auth";
import "./blog.css";

export const metadata: Metadata = {
  title: "Blog",
  description: "Personal blog",
};

export default async function BlogBranchLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): Promise<React.ReactElement> {
  const { user } = await getBlogSession();
  return (
    <div className="blog-branch min-h-screen bg-[var(--blog-background)] text-[var(--blog-foreground)]">
      <BlogNav user={user} />
      <main className="blog-main">{children}</main>
    </div>
  );
}
