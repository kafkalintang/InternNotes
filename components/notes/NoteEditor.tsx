"use client";

import { useEditor, EditorContent } from "@tiptap/react";

import { StarterKit } from "@tiptap/starter-kit";
import { Underline } from "@tiptap/extension-underline";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";

import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";

import EditorToolbar from "./EditorToolbar";

interface NoteEditorProps {
  content: string;
  onChange: (content: string) => void;
}

export default function NoteEditor({
  content,
  onChange,
}: NoteEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit,

      Underline,

      Highlight.configure({
        multicolor: true,
      }),

      Image.configure({
        inline: false,
        allowBase64: true,
        HTMLAttributes: {
          class: "note-image",
        },
      }),

      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "note-table",
        },
      }),

      TableRow,
      TableHeader,
      TableCell,
    ],

    content: content || "<p></p>",

    editorProps: {
      attributes: {
        class: "note-editor-content",
        spellcheck: "true",
      },
    },

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className="overflow-hidden rounded-xl border
      border-slate-200 bg-white">

      <EditorToolbar editor={editor} />

      <div className="min-h-[420px] px-5 py-6 md:px-8">
        <EditorContent editor={editor} />
      </div>

      <div className="flex flex-wrap items-center justify-between
        gap-2 border-t border-slate-100 bg-slate-50
        px-5 py-3">

        <p className="text-xs text-slate-400">
          Rich Text Editor · InternNotes
        </p>

        <p className="text-xs text-slate-400">
          Your ideas, documented.
        </p>
      </div>
    </div>
  );
}
