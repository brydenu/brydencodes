"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { useCallback, useEffect, useState } from "react";

interface BlogEditorProps {
  initialContent: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function BlogEditor({
  initialContent,
  onChange,
  placeholder = "Write your post…",
}: BlogEditorProps): React.ReactElement {
  const [, setToolbarTick] = useState(0);

  const editor: Editor | null = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({ placeholder }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-[var(--blog-accent)] underline underline-offset-2",
        },
      }),
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "blog-editor-content min-h-[240px] w-full resize-y rounded-b-md border border-t-0 border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)] focus:ring-inset",
        "data-placeholder": placeholder,
      },
      handleKeyDown(_view, event) {
        if (event.key === "Tab" && editor) {
          const inListItem = editor.isActive("listItem");
          if (inListItem) {
            event.preventDefault();
            return event.shiftKey
              ? editor.chain().focus().liftListItem("listItem").run()
              : editor.chain().focus().sinkListItem("listItem").run();
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    onSelectionUpdate: () => {
      setToolbarTick((t) => t + 1);
    },
    onTransaction: () => {
      setToolbarTick((t) => t + 1);
    },
  });

  const setContent = useCallback(
    (html: string) => {
      editor?.commands.setContent(html);
    },
    [editor]
  );

  useEffect(() => {
    if (editor && initialContent !== editor.getHTML()) {
      setContent(initialContent);
    }
  }, [initialContent, editor, setContent]);

  return (
    <div className="blog-editor">
      <MenuBar editor={editor} />
      <EditorContent editor={editor} />
      <style
        dangerouslySetInnerHTML={{
          __html: `
.blog-editor .ProseMirror { outline: none; }
.blog-editor .ProseMirror p.is-editor-empty:first-child::before {
  color: var(--blog-muted); content: attr(data-placeholder); float: left; height: 0; pointer-events: none;
}
.blog-editor .ProseMirror ul,
.blog-editor .ProseMirror ol {
  padding-left: 1.75rem;
  margin: 0.5em 0;
  list-style-position: outside;
}
.blog-editor .ProseMirror ul { list-style-type: disc; }
.blog-editor .ProseMirror ol { list-style-type: decimal; }
.blog-editor .ProseMirror li {
  margin: 0.25em 0;
  display: list-item;
}
.blog-editor .ProseMirror li > p,
.blog-editor .ProseMirror li > div { margin: 0; }
.blog-editor .ProseMirror blockquote {
  border-left: 3px solid var(--blog-border);
  margin: 0.5em 0;
  padding-left: 1em;
  color: var(--blog-muted);
}
.blog-editor .ProseMirror pre {
  background: var(--blog-border);
  border-radius: 0.375rem;
  padding: 0.75rem 1rem;
  margin: 0.5em 0;
  overflow-x: auto;
  font-size: 0.875rem;
}
.blog-editor .ProseMirror pre code { background: none; padding: 0; }
.blog-editor .ProseMirror code {
  background: var(--blog-border);
  padding: 0.125rem 0.25rem;
  border-radius: 0.25rem;
  font-size: 0.875em;
}
.blog-editor .ProseMirror h2 { font-size: 1.25rem; font-weight: 600; margin: 1em 0 0.5em; }
.blog-editor .ProseMirror h3 { font-size: 1.125rem; font-weight: 600; margin: 0.75em 0 0.5em; }
          `.trim(),
        }}
      />
    </div>
  );
}

const activeClass = "bg-[var(--blog-accent)]/20 text-[var(--blog-foreground)]";
const baseButtonClass =
  "rounded px-2 py-1.5 text-sm font-medium text-[var(--blog-foreground)] hover:bg-[var(--blog-border)] transition-colors";

function MenuBar({ editor }: { editor: Editor | null }): React.ReactElement {
  if (!editor) return <div className="h-10" />;

  function setLink(): void {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl ?? "https://");
    if (url == null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 rounded-t-md border border-b-0 border-[var(--blog-border)] bg-[var(--blog-background)] p-1"
      role="toolbar"
      aria-label="Formatting"
    >
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`${baseButtonClass} ${editor.isActive("bold") ? activeClass : ""}`}
        title="Bold (Ctrl+B)"
      >
        Bold
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`${baseButtonClass} ${editor.isActive("italic") ? activeClass : ""}`}
        title="Italic (Ctrl+I)"
      >
        Italic
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={`${baseButtonClass} ${editor.isActive("strike") ? activeClass : ""}`}
        title="Strikethrough"
      >
        S
      </button>
      <span className="mx-1 h-4 w-px bg-[var(--blog-border)]" aria-hidden />
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`${baseButtonClass} ${editor.isActive("heading", { level: 2 }) ? activeClass : ""}`}
        title="Heading 2"
      >
        H2
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={`${baseButtonClass} ${editor.isActive("heading", { level: 3 }) ? activeClass : ""}`}
        title="Heading 3"
      >
        H3
      </button>
      <span className="mx-1 h-4 w-px bg-[var(--blog-border)]" aria-hidden />
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`${baseButtonClass} ${editor.isActive("bulletList") ? activeClass : ""}`}
        title="Bullet list"
      >
        List
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`${baseButtonClass} ${editor.isActive("orderedList") ? activeClass : ""}`}
        title="Numbered list"
      >
        # List
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`${baseButtonClass} ${editor.isActive("blockquote") ? activeClass : ""}`}
        title="Quote"
      >
        Quote
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`${baseButtonClass} font-mono ${editor.isActive("codeBlock") ? activeClass : ""}`}
        title="Code block"
      >
        Code
      </button>
      <span className="mx-1 h-4 w-px bg-[var(--blog-border)]" aria-hidden />
      <button
        type="button"
        onClick={setLink}
        className={`${baseButtonClass} ${editor.isActive("link") ? activeClass : ""}`}
        title="Add or edit link"
      >
        Link
      </button>
    </div>
  );
}
