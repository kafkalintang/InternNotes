
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, NotebookText, CalendarDays, CheckSquare,
  FolderKanban, Code2, Bug, Database, FileText, Star,
  Search, Settings, Plus, MoreHorizontal, Trash2, Pencil,
  X, Save, Clock, Pin, Grid2X2, List, BookOpen,
  ChevronRight, Menu, PanelLeftClose, Tag, Sparkles
} from "lucide-react";

type Note = {
  id: string;
  title: string;
  content: string;
  category: string;
  favorite: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "internnotes-my-notes";

const categories = [
  "General",
  "Learning",
  "Meeting",
  "Ideas",
  "Work",
  "Personal",
];

const navigation = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Notes", href: "/notes", icon: NotebookText },
  { label: "Daily Log", href: "/daily-log", icon: CalendarDays },
  { label: "Tasks", href: "/tasks", icon: CheckSquare },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Snippets", href: "/snippets", icon: Code2 },
  { label: "Bug Tracker", href: "/bugs", icon: Bug },
  { label: "Database", href: "/database", icon: Database },
  { label: "Documentation", href: "/documentation", icon: FileText },
  { label: "Favorites", href: "/favorites", icon: Star },
];

const sampleNotes: Note[] = [
  {
    id: "1",
    title: "Understanding REST API",
    content:
      "REST API merupakan pendekatan komunikasi antar aplikasi menggunakan HTTP methods seperti GET, POST, PUT, dan DELETE. Pelajari juga konsep endpoint, request, dan response.",
    category: "Learning",
    favorite: true,
    pinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Meeting with Supervisor",
    content:
      "Membahas perkembangan project, pembagian tugas, evaluasi progress, dan beberapa revisi yang perlu diselesaikan.",
    category: "Meeting",
    favorite: false,
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Ideas for WebP4M",
    content:
      "Beberapa ide pengembangan dashboard, peningkatan pengalaman pengguna, dan perbaikan alur verifikasi program fasilitasi.",
    category: "Ideas",
    favorite: true,
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Notes");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("General");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      setNotes(saved ? JSON.parse(saved) : sampleNotes);
    } catch {
      setNotes(sampleNotes);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes, ready]);

  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        const matchSearch =
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.content.toLowerCase().includes(search.toLowerCase());

        const matchCategory =
          category === "All Notes" ||
          (category === "Favorites"
            ? note.favorite
            : note.category === category);

        return matchSearch && matchCategory;
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned));
  }, [notes, search, category]);

  const favoriteCount = notes.filter((n) => n.favorite).length;

  function openNewNote() {
    setEditingId(null);
    setTitle("");
    setContent("");
    setSelectedCategory("General");
    setEditorOpen(true);
  }

  function openEditNote(note: Note) {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setSelectedCategory(note.category);
    setEditorOpen(true);
    setMenuId(null);
  }

  function saveNote() {
    if (!title.trim() || !content.trim()) return;

    if (editingId) {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title.trim(),
                content: content.trim(),
                category: selectedCategory,
                updatedAt: new Date().toISOString(),
              }
            : note
        )
      );
    } else {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: title.trim(),
        content: content.trim(),
        category: selectedCategory,
        favorite: false,
        pinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setNotes((prev) => [newNote, ...prev]);
    }

    setEditorOpen(false);
    setTitle("");
    setContent("");
  }

  function deleteNote(id: string) {
    if (!confirm("Hapus catatan ini? Tindakan ini tidak dapat dibatalkan.")) return;
    setNotes((prev) => prev.filter((note) => note.id !== id));
    setMenuId(null);
  }

  function toggleFavorite(id: string) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, favorite: !note.favorite } : note
      )
    );
    setMenuId(null);
  }

  function togglePin(id: string) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, pinned: !note.pinned } : note
      )
    );
    setMenuId(null);
  }

  return (
    <div className="flex min-h-screen bg-[#f7faff] text-slate-800">

      {/* MOBILE OVERLAY */}
      {mobileSidebar && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileSidebar(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col border-r border-slate-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
        mobileSidebar ? "translate-x-0" : "-translate-x-full"
      }`}>

        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white shadow-lg shadow-sky-100">
            <NotebookText size={21} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">InternNotes</h1>
            <p className="text-[10px] font-medium tracking-widest text-slate-400">PERSONAL WORKSPACE</p>
          </div>
          <button
            onClick={() => setMobileSidebar(false)}
            className="ml-auto text-slate-400 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/notes";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileSidebar(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${
                    active
                      ? "bg-sky-50 text-sky-600"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Icon size={18} strokeWidth={active ? 2.3 : 1.8} />
                  {item.label}
                  {active && <ChevronRight size={15} className="ml-auto" />}
                </Link>
              );
            })}
          </nav>

          <div className="mb-3 mt-9 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
              CATEGORIES
            </p>
            <Tag size={13} className="text-slate-400" />
          </div>

          <div className="space-y-1">
            {categories.map((cat, index) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setMobileSidebar(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                  category === cat
                    ? "bg-sky-50 font-semibold text-sky-600"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${
                  ["bg-sky-400", "bg-emerald-400", "bg-amber-400", "bg-violet-400", "bg-rose-400", "bg-slate-400"][index]
                }`} />
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <Link
            href="/settings"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 transition hover:bg-slate-50"
          >
            <Settings size={18} />
            Settings
          </Link>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-sky-50/70 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-200 text-xs font-bold text-sky-700">
              LM
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-700">My Workspace</p>
              <p className="text-[10px] text-slate-400">Internship Journey</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="min-w-0 flex-1 lg:ml-[250px]">

        {/* TOPBAR */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebar(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={21} />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                Workspace <ChevronRight size={12} /> Notes
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-700">My Notes</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 sm:flex">
            <Sparkles size={15} className="text-sky-500" />
            <span className="text-xs text-slate-500">Your ideas matter.</span>
          </div>
        </header>

        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* PAGE HEADING */}
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-semibold text-sky-600">
                <BookOpen size={13} /> PERSONAL KNOWLEDGE SPACE
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Your thoughts, <span className="text-sky-500">organized.</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
                Simpan ide, dokumentasikan pembelajaran, dan kelola semua catatan pentingmu di satu tempat.
              </p>
            </div>

            <button
              onClick={openNewNote}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:-translate-y-0.5 hover:bg-sky-600 active:scale-95"
            >
              <Plus size={18} /> Create Note
            </button>
          </div>

          {/* STATISTICS */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { label: "Total Notes", value: notes.length, icon: NotebookText },
              { label: "Favorites", value: favoriteCount, icon: Star },
              { label: "Categories", value: new Set(notes.map(n => n.category)).size, icon: Tag },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-400">{stat.label}</p>
                      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">{stat.value}</p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                      <Icon size={21} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* NOTES SECTION */}
          <section className="mt-10">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">All Notes</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Manage and organize your personal knowledge.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:w-[260px]">
                  <Search size={17} className="shrink-0 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your notes..."
                    className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
                  />
                  {search && (
                    <button onClick={() => setSearch("")}>
                      <X size={14} className="text-slate-400" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                  <button
                    onClick={() => setView("grid")}
                    className={`rounded-lg p-2 ${view === "grid" ? "bg-sky-50 text-sky-600" : "text-slate-400"}`}
                  >
                    <Grid2X2 size={17} />
                  </button>
                  <button
                    onClick={() => setView("list")}
                    className={`rounded-lg p-2 ${view === "list" ? "bg-sky-50 text-sky-600" : "text-slate-400"}`}
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* CATEGORY FILTER */}
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
              {["All Notes", "Favorites", ...categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition ${
                    category === cat
                      ? "bg-sky-500 text-white shadow-md shadow-sky-100"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-sky-200 hover:text-sky-600"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* NOTE CARDS */}
            {!ready ? (
              <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-10 text-center text-sm text-slate-400">
                Loading notes...
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                  <NotebookText size={25} />
                </div>
                <h3 className="mt-4 font-semibold text-slate-700">No notes found</h3>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
                  Catatan yang kamu cari belum tersedia. Coba kata kunci lain atau buat catatan baru.
                </p>
                <button onClick={openNewNote} className="mt-5 text-xs font-semibold text-sky-600 hover:text-sky-700">
                  + Create your first note
                </button>
              </div>
            ) : (
              <div className={`mt-6 ${
                view === "grid"
                  ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col gap-3"
              }`}>
                {filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className={`group relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-sky-100 hover:shadow-lg hover:shadow-sky-50 ${
                      view === "list" ? "flex flex-col gap-3 sm:flex-row sm:items-center" : ""
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-600">
                          {note.category}
                        </span>
                        {note.pinned && <Pin size={13} className="text-sky-500" />}
                      </div>

                      <div className="relative flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => toggleFavorite(note.id)}
                          className={`rounded-lg p-2 transition hover:bg-slate-50 ${
                            note.favorite ? "text-amber-400" : "text-slate-300 hover:text-amber-400"
                          }`}
                        >
                          <Star size={16} fill={note.favorite ? "currentColor" : "none"} />
                        </button>
                        <button
                          onClick={() => setMenuId(menuId === note.id ? null : note.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-50"
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {menuId === note.id && (
                          <div className="absolute right-0 top-10 z-20 w-40 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl">
                            <button
                              onClick={() => openEditNote(note)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-slate-600 hover:bg-sky-50"
                            >
                              <Pencil size={14} /> Edit note
                            </button>
                            <button
                              onClick={() => togglePin(note.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-slate-600 hover:bg-sky-50"
                            >
                              <Pin size={14} /> {note.pinned ? "Unpin note" : "Pin note"}
                            </button>
                            <button
                              onClick={() => deleteNote(note.id)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 size={14} /> Delete note
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => openEditNote(note)}
                      className="block min-w-0 flex-1 text-left"
                    >
                      <h3 className="mt-4 line-clamp-1 text-sm font-bold text-slate-800 transition group-hover:text-sky-600">
                        {note.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs leading-6 text-slate-500">
                        {note.content}
                      </p>
                    </button>

                    <div className={`mt-5 flex items-center justify-between border-t border-slate-50 pt-4 ${
                      view === "list" ? "sm:mt-0 sm:w-[170px] sm:border-l sm:border-t-0 sm:pl-4" : ""
                    }`}>
                      <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
                        <Clock size={12} />
                        {formatDate(note.updatedAt)}
                      </span>
                      <button
                        onClick={() => openEditNote(note)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-sky-500 opacity-0 transition group-hover:opacity-100"
                      >
                        Open <ChevronRight size={13} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-400">
                Showing {filteredNotes.length} of {notes.length} notes
              </p>
              <p className="text-[10px] text-slate-400">
                InternNotes · My Personal Workspace
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* NOTE EDITOR MODAL */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditorOpen(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Note" : "Create New Note"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Capture your thoughts and ideas.
                </p>
              </div>
              <button
                onClick={() => setEditorOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Note Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your note a title..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none transition placeholder:font-normal focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                  autoFocus
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs outline-none focus:border-sky-400"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Content
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your thoughts here..."
                  rows={12}
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-slate-300 focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                />
                <p className="mt-2 text-right text-[10px] text-slate-400">
                  {content.length} characters
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-4">
              <span className="text-[10px] text-slate-400">
                Your changes are saved locally.
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={saveNote}
                  disabled={!title.trim() || !content.trim()}
                  className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-sky-100 transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Save size={15} />
                  {editingId ? "Save Changes" : "Create Note"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
