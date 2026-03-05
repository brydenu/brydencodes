"use client";

import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useCallback, useEffect } from "react";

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
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "min-h-[240px] w-full resize-y rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] px-3 py-2 text-[var(--blog-foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--blog-accent)]",
        "data-placeholder": placeholder,
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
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
    </div>
  );
}

function MenuBar({ editor }: { editor: Editor | null }): React.ReactElement {
  if (!editor) return <div className="mb-2 h-9" />;

  return (
    <div className="mb-2 flex flex-wrap gap-1 rounded-md border border-[var(--blog-border)] bg-[var(--blog-background)] p-1">
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`rounded px-2 py-1 text-sm font-medium ${
          editor.isActive("bold") ? "bg-[var(--blog-border)]" : ""
        }`}
      >
        Bold
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`rounded px-2 py-1 text-sm ${
          editor.isActive("italic") ? "bg-[var(--blog-border)]" : ""
        }`}
      >
        Italic
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`rounded px-2 py-1 text-sm ${
          editor.isActive("bulletList") ? "bg-[var(--blog-border)]" : ""
        }`}
      >
        List
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`rounded px-2 py-1 text-sm ${
          editor.isActive("orderedList") ? "bg-[var(--blog-border)]" : ""
        }`}
      >
        Numbered
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`rounded px-2 py-1 text-sm ${
          editor.isActive("blockquote") ? "bg-[var(--blog-border)]" : ""
        }`}
      >
        Quote
      </button>
      <button
        type="button"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        className={`rounded px-2 py-1 text-sm font-mono ${
          editor.isActive("codeBlock") ? "bg-[var(--blog-border)]" : ""
        }`}
        title="Code block"
      >
        Code
      </button>
    </div>
  );
}
