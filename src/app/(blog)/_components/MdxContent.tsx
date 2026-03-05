import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";

const defaultComponents = {
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="mb-4 leading-7 text-[var(--blog-foreground)]">{children}</p>
  ),
  h1: ({ children }: { children?: React.ReactNode }) => (
    <h1 className="mb-4 mt-8 text-xl font-semibold text-[var(--blog-foreground)]">
      {children}
    </h1>
  ),
  h2: ({ children }: { children?: React.ReactNode }) => (
    <h2 className="mb-3 mt-6 text-lg font-semibold text-[var(--blog-foreground)]">
      {children}
    </h2>
  ),
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="mb-2 mt-4 text-base font-semibold text-[var(--blog-foreground)]">
      {children}
    </h3>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="mb-4 list-disc pl-6 space-y-1">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="mb-4 list-decimal pl-6 space-y-1">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="leading-7">{children}</li>
  ),
  a: ({ href, children }: { href?: string; children?: React.ReactNode }) => (
    <a
      href={href}
      className="text-[var(--blog-accent)] underline hover:no-underline"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }: { children?: React.ReactNode }) => (
    <blockquote className="border-l-4 border-[var(--blog-border)] pl-4 my-4 italic text-[var(--blog-muted)]">
      {children}
    </blockquote>
  ),
  pre: ({ children }: { children?: React.ReactNode }) => (
    <pre className="mb-4 overflow-x-auto rounded-lg bg-[var(--blog-border)]/50 p-4 text-sm">
      {children}
    </pre>
  ),
  code: ({ children, className }: { children?: React.ReactNode; className?: string }) =>
    className ? (
      <code className={className}>{children}</code>
    ) : (
      <code className="rounded bg-[var(--blog-border)]/50 px-1.5 py-0.5 text-sm font-mono">
        {children}
      </code>
    ),
};

interface MdxContentProps {
  source: string;
}

/** Renders post body as MDX or, if it looks like HTML (e.g. from Tiptap), as safe HTML. */
export async function MdxContent({ source }: MdxContentProps): Promise<React.ReactElement> {
  const trimmed = source.trim();
  // Tiptap outputs HTML; if content looks like HTML, render it in a scoped div
  if (trimmed.startsWith("<") && (trimmed.startsWith("<p>") || trimmed.startsWith("<div") || trimmed.startsWith("<h"))) {
    return (
      <div
        className="blog-prose-html prose prose-sm max-w-none text-[var(--blog-foreground)] [&_a]:text-[var(--blog-accent)] [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: trimmed }}
      />
    );
  }
  try {
    const { content } = await compileMDX({
      source: trimmed,
      options: {
        mdxOptions: {
          remarkPlugins: [remarkGfm],
        },
      },
      components: defaultComponents,
    });
    return content;
  } catch {
    // Fallback: render as pre if MDX fails (e.g. plain text)
    return (
      <div className="whitespace-pre-wrap text-[var(--blog-foreground)]">
        {trimmed}
      </div>
    );
  }
}
