
"use client";

import { useRef } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Highlighter,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Code,
  Quote,
  ImagePlus,
  Table2,
  Undo2,
  Redo2,
  Minus,
  Plus,
  Trash2,
  Paintbrush,
} from "lucide-react";

interface EditorToolbarProps {
  editor: Editor | null;
}

const highlightColors = [
  { name: "Yellow", value: "#FFF09B" },
  { name: "Green", value: "#BBF7D0" },
  { name: "Blue", value: "#BFDBFE" },
  { name: "Pink", value: "#FBCFE8" },
  { name: "Purple", value: "#DDD6FE" },
];

export default function EditorToolbar({
  editor,
}: EditorToolbarProps) {
  const imageInput = useRef<HTMLInputElement>(null);

  if (!editor) return null;

  const buttonClass = (active: boolean) =>
    `flex h-9 w-9 items-center justify-center rounded-lg
    transition ${
      active
        ? "bg-sky-100 text-sky-700"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  const addImage = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran gambar maksimal 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        editor.chain().focus().setImage({
          src: reader.result,
          alt: file.name,
        }).run();
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="sticky top-20 z-20 border-b border-slate-200
      bg-white p-3">

      <div className="flex flex-wrap items-center gap-1">

        {/* Text formatting */}
        <button
          type="button"
          title="Bold"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={buttonClass(editor.isActive("bold"))}
        >
          <Bold size={17} />
        </button>

        <button
          type="button"
          title="Italic"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={buttonClass(editor.isActive("italic"))}
        >
          <Italic size={17} />
        </button>

        <button
          type="button"
          title="Underline"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={buttonClass(editor.isActive("underline"))}
        >
          <Underline size={17} />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {/* Headings */}
        <button
          type="button"
          title="Heading 1"
          onClick={() => editor.chain().focus().toggleHeading({
            level: 1,
          }).run()}
          className={buttonClass(editor.isActive("heading", {
            level: 1,
          }))}
        >
          <Heading1 size={18} />
        </button>

        <button
          type="button"
          title="Heading 2"
          onClick={() => editor.chain().focus().toggleHeading({
            level: 2,
          }).run()}
          className={buttonClass(editor.isActive("heading", {
            level: 2,
          }))}
        >
          <Heading2 size={18} />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {/* Lists */}
        <button
          type="button"
          title="Bullet List"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={buttonClass(editor.isActive("bulletList"))}
        >
          <List size={18} />
        </button>

        <button
          type="button"
          title="Numbered List"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={buttonClass(editor.isActive("orderedList"))}
        >
          <ListOrdered size={18} />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {/* Highlight */}
        <div className="group relative">
          <button
            type="button"
            title="Highlight"
            className={buttonClass(editor.isActive("highlight"))}
          >
            <Highlighter size={18} />
          </button>

          <div className="invisible absolute left-0 top-full z-40
            mt-2 w-44 rounded-xl border border-slate-200
            bg-white p-3 opacity-0 shadow-xl transition
            group-hover:visible group-hover:opacity-100
            group-focus-within:visible group-focus-within:opacity-100">

            <p className="mb-2 text-xs font-semibold text-slate-500">
              Highlight Color
            </p>

            <div className="grid grid-cols-5 gap-2">
              {highlightColors.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  onClick={() => editor.chain().focus()
                    .setHighlight({ color: color.value }).run()}
                  className="h-6 w-6 rounded-full border
                    border-slate-200 transition hover:scale-110"
                  style={{ backgroundColor: color.value }}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => editor.chain().focus().unsetHighlight().run()}
              className="mt-3 flex w-full items-center gap-2
                rounded-lg px-2 py-1.5 text-xs text-slate-600
                hover:bg-slate-100"
            >
              <Paintbrush size={14} />
              Remove highlight
            </button>
          </div>
        </div>

        {/* Code */}
        <button
          type="button"
          title="Code Block"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={buttonClass(editor.isActive("codeBlock"))}
        >
          <Code size={18} />
        </button>

        <button
          type="button"
          title="Blockquote"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={buttonClass(editor.isActive("blockquote"))}
        >
          <Quote size={18} />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {/* Image */}
        <input
          ref={imageInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            addImage(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        <button
          type="button"
          title="Insert Image"
          onClick={() => imageInput.current?.click()}
          className={buttonClass(false)}
        >
          <ImagePlus size={18} />
        </button>

        {/* Table */}
        <button
          type="button"
          title="Insert Table"
          onClick={() => editor.chain().focus().insertTable({
            rows: 3,
            cols: 3,
            withHeaderRow: true,
          }).run()}
          className={buttonClass(editor.isActive("table"))}
        >
          <Table2 size={18} />
        </button>

        {/* Table controls */}
        <button
          type="button"
          title="Add Row"
          disabled={!editor.isActive("table")}
          onClick={() => editor.chain().focus().addRowAfter().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Plus size={15} />
          <span className="text-[9px]">R</span>
        </button>

        <button
          type="button"
          title="Delete Row"
          disabled={!editor.isActive("table")}
          onClick={() => editor.chain().focus().deleteRow().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Minus size={15} />
          <span className="text-[9px]">R</span>
        </button>

        <button
          type="button"
          title="Add Column"
          disabled={!editor.isActive("table")}
          onClick={() => editor.chain().focus().addColumnAfter().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Plus size={15} />
          <span className="text-[9px]">C</span>
        </button>

        <button
          type="button"
          title="Delete Table"
          disabled={!editor.isActive("table")}
          onClick={() => editor.chain().focus().deleteTable().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Trash2 size={16} />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200" />

        {/* Undo & Redo */}
        <button
          type="button"
          title="Undo"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Undo2 size={18} />
        </button>

        <button
          type="button"
          title="Redo"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
          className={`${buttonClass(false)} disabled:opacity-30`}
        >
          <Redo2 size={18} />
        </button>
      </div>

      <p className="mt-2 text-[10px] text-slate-400">
        Select text to format it. Hover over the highlight icon to choose a color.
      </p>
    </div>
  );
}
