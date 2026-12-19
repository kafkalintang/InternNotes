
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Star,
  Trash2,
  NotebookPen,
  Clock3,
  FileText,
  ArrowLeft,
  Tag,
  X,
  Pin,
  Grid2X2,
  List,
  MoreHorizontal,
  Pencil,
  BookOpen,
  FolderOpen,
  ChevronRight,
  Sparkles,
  Save,
} from "lucide-react";

import NoteEditor from "@/components/notes/NoteEditor";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

// ======================================================
// TYPES
// ======================================================

interface Note {
  id: string;
  title: string;
  category: string;
  content: string;
  favorite: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

type ViewMode = "grid" | "list";

// ======================================================
// CONSTANTS
// ======================================================

const STORAGE_KEY = "internnotes-my-notes";

const categories = [
  "General",
  "Frontend",
  "Backend",
  "Database",
  "API",
  "UI/UX",
  "Testing & QA",
  "Deployment",
  "Documentation",
  "Meeting",
  "Learning",
];

const categoryColors: Record<string, string> = {
  General: "bg-slate-100 text-slate-600",
  Frontend: "bg-sky-50 text-sky-600",
  Backend: "bg-indigo-50 text-indigo-600",
  Database: "bg-violet-50 text-violet-600",
  API: "bg-cyan-50 text-cyan-600",
  "UI/UX": "bg-pink-50 text-pink-600",
  "Testing & QA": "bg-amber-50 text-amber-600",
  Deployment: "bg-emerald-50 text-emerald-600",
  Documentation: "bg-blue-50 text-blue-600",
  Meeting: "bg-orange-50 text-orange-600",
  Learning: "bg-teal-50 text-teal-600",
};

// ======================================================
// HELPERS
// ======================================================

const getDate = () => new Date().toISOString();

const createEmptyNote = (): Note => ({
  id: crypto.randomUUID(),
  title: "",
  category: "General",
  content: "<p></p>",
  favorite: false,
  pinned: false,
  createdAt: getDate(),
  updatedAt: getDate(),
});

const getPreview = (html: string) => {
  if (typeof document === "undefined") return "";

  const element = document.createElement("div");
  element.innerHTML = html;

  return element.textContent?.trim() || "No content yet...";
};

const formatDate = (date: string) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatRelativeDate = (date: string) => {
  const target = new Date(date);
  const now = new Date();

  const diff = now.getTime() - target.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDate(date);
};

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function NotesPage() {
  // DATA
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // FILTERS
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All Notes");

  const [showFavorites, setShowFavorites] = useState(false);

  // VIEW
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  // UI
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(true);
  const [menuId, setMenuId] = useState<string | null>(null);

  // ======================================================
  // LOAD NOTES
  // ======================================================

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          // Compatibility with previous Notes versions.
          const normalized: Note[] = parsed.map((note) => ({
            id: note.id || crypto.randomUUID(),
            title: note.title || "",
            category: categories.includes(note.category)
              ? note.category
              : "General",
            content: note.content || "<p></p>",
            favorite: Boolean(note.favorite),
            pinned: Boolean(note.pinned),
            createdAt: note.createdAt || getDate(),
            updatedAt: note.updatedAt || getDate(),
          }));

          setNotes(normalized);
        }
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
    }

    setLoaded(true);
  }, []);

  // ======================================================
  // AUTO SAVE
  // ======================================================

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notes)
      );
    } catch (error) {
      console.error("Failed to save notes:", error);

      alert(
        "Penyimpanan penuh. Coba kurangi ukuran gambar pada catatan."
      );
    }
  }, [notes, loaded]);

  // ======================================================
  // ACTIVE NOTE
  // ======================================================

  const activeNote = notes.find(
    (note) => note.id === activeId
  );

  // ======================================================
  // STATISTICS
  // ======================================================

  const totalNotes = notes.length;

  const favoriteCount = notes.filter(
    (note) => note.favorite
  ).length;

  const pinnedCount = notes.filter(
    (note) => note.pinned
  ).length;

  const usedCategories = new Set(
    notes.map((note) => note.category)
  ).size;

  // ======================================================
  // FILTER NOTES
  // ======================================================

  const filteredNotes = useMemo(() => {
    const keyword = search.toLowerCase();

    return notes
      .filter((note) => {
        const preview = getPreview(note.content).toLowerCase();

        const matchesSearch =
          note.title.toLowerCase().includes(keyword) ||
          preview.includes(keyword);

        const matchesCategory =
          selectedCategory === "All Notes" ||
          note.category === selectedCategory;

        const matchesFavorite =
          !showFavorites || note.favorite;

        return (
          matchesSearch &&
          matchesCategory &&
          matchesFavorite
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) {
          return Number(b.pinned) - Number(a.pinned);
        }

        return (
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
        );
      });
  }, [
    notes,
    search,
    selectedCategory,
    showFavorites,
  ]);

  // ======================================================
  // CREATE NOTE
  // ======================================================

  const createNote = () => {
    const newNote = createEmptyNote();

    setNotes((previous) => [
      newNote,
      ...previous,
    ]);

    setActiveId(newNote.id);
    setMobileListOpen(false);
    setShowFavorites(false);
    setSelectedCategory("All Notes");
    setSearch("");
  };

  // ======================================================
  // UPDATE NOTE
  // ======================================================

  const updateActiveNote = (
    field: keyof Note,
    value: string | boolean
  ) => {
    if (!activeId) return;

    setNotes((previous) =>
      previous.map((note) =>
        note.id === activeId
          ? {
              ...note,
              [field]: value,
              updatedAt: getDate(),
            }
          : note
      )
    );
  };

  // ======================================================
  // DELETE NOTE
  // ======================================================

  const deleteNote = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmed) return;

    setNotes((previous) =>
      previous.filter((note) => note.id !== id)
    );

    if (activeId === id) {
      setActiveId(null);
      setMobileListOpen(true);
    }

    setMenuId(null);
  };

  // ======================================================
  // FAVORITES
  // ======================================================

  const toggleFavorite = (id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              favorite: !note.favorite,
              updatedAt: getDate(),
            }
          : note
      )
    );

    setMenuId(null);
  };

  // ======================================================
  // PIN NOTES
  // ======================================================

  const togglePin = (id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              pinned: !note.pinned,
              updatedAt: getDate(),
            }
          : note
      )
    );

    setMenuId(null);
  };

  // ======================================================
  // FILTER HANDLERS
  // ======================================================

  const selectAllNotes = () => {
    setSelectedCategory("All Notes");
    setShowFavorites(false);
  };

  const selectFavorites = () => {
    setSelectedCategory("All Notes");
    setShowFavorites(true);
  };

  const selectCategory = (category: string) => {
    setSelectedCategory(category);
    setShowFavorites(false);
  };

  // ======================================================
  // MAIN LAYOUT
  // ======================================================

  return (
    <div className="flex min-h-screen bg-[#f7faff] text-slate-800">

      {/* ================================================
          SIDEBAR
      ================================================= */}

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* ================================================
          MAIN CONTENT
      ================================================= */}

      <main className="min-w-0 flex-1">

        {/* HEADER */}

        <Header
          title="My Notes"
          subtitle="Your personal knowledge and documentation space"
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={createNote}
        />

        {!loaded ? (
          <div className="flex min-h-[70vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
              <p className="mt-4 text-sm text-slate-400">
                Loading your notes...
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[1600px] p-4 md:p-7 lg:p-9">

            {/* ============================================
                PAGE HEADING
            ============================================ */}

            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">

              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-sky-600">
                  <Sparkles size={13} />
                  PERSONAL KNOWLEDGE SPACE
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                  Your thoughts,{" "}
                  <span className="text-sky-500">
                    organized.
                  </span>
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                  Simpan ide, dokumentasikan pembelajaran,
                  dan kelola semua catatan pentingmu dalam
                  satu workspace.
                </p>
              </div>

              <button
                onClick={createNote}
                className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:-translate-y-0.5 hover:bg-sky-600 active:scale-95"
              >
                <Plus size={18} />
                Create Note
              </button>
            </div>

            {/* ============================================
                STATISTICS
            ============================================ */}

            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {[
                {
                  label: "Total Notes",
                  value: totalNotes,
                  icon: NotebookPen,
                  description: "All saved notes",
                },
                {
                  label: "Favorites",
                  value: favoriteCount,
                  icon: Star,
                  description: "Your favorite notes",
                },
                {
                  label: "Pinned Notes",
                  value: pinnedCount,
                  icon: Pin,
                  description: "Important notes",
                },
                {
                  label: "Categories",
                  value: usedCategories,
                  icon: FolderOpen,
                  description: "Categories in use",
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">

                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          {stat.label}
                        </p>

                        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-800">
                          {stat.value}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          {stat.description}
                        </p>
                      </div>

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                        <Icon size={21} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ============================================
                MAIN WORKSPACE
            ============================================ */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  My Workspace
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Browse, create, and manage your notes.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-medium text-slate-500">
                  Local storage enabled
                </span>
              </div>
            </div>

            <div className="grid min-h-[680px] grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">

              {/* ==========================================
                  NOTES SIDEBAR / LIST
              ========================================== */}

              <aside
                className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white ${
                  !mobileListOpen && activeNote
                    ? "hidden lg:block"
                    : "block"
                }`}
              >

                {/* SEARCH */}

                <div className="border-b border-slate-100 p-4">

                  <div className="mb-4 flex items-center justify-between">

                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        All Notes
                      </h3>

                      <p className="mt-1 text-[11px] text-slate-400">
                        {notes.length} saved notes
                      </p>
                    </div>

                    <button
                      onClick={createNote}
                      title="Create new note"
                      className="rounded-xl bg-sky-50 p-2.5 text-sky-600 transition hover:bg-sky-100"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-50">

                    <Search size={16} className="shrink-0 text-slate-400" />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Search your notes..."
                      className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                    />

                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={15} className="text-slate-400" />
                      </button>
                    )}
                  </div>
                </div>

                {/* FILTERS */}

                <div className="border-b border-slate-100 p-4">

                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                    Quick Filters
                  </p>

                  <button
                    onClick={selectAllNotes}
                    className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition ${
                      !showFavorites && selectedCategory === "All Notes"
                        ? "bg-sky-50 font-semibold text-sky-700"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={16} />
                      All Notes
                    </span>

                    <span>{notes.length}</span>
                  </button>

                  <button
                    onClick={selectFavorites}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition ${
                      showFavorites
                        ? "bg-sky-50 font-semibold text-sky-700"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Star size={16} />
                      Favorites
                    </span>

                    <span>{favoriteCount}</span>
                  </button>
                </div>

                {/* CATEGORIES */}

                <div className="border-b border-slate-100 p-4">

                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Categories
                    </p>

                    <Tag size={13} className="text-slate-400" />
                  </div>

                  <div className="max-h-48 space-y-1 overflow-y-auto pr-1">

                    {categories.map((category) => {
                      const count = notes.filter(
                        (note) => note.category === category
                      ).length;

                      const active =
                        selectedCategory === category &&
                        !showFavorites;

                      return (
                        <button
                          key={category}
                          onClick={() => selectCategory(category)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                            active
                              ? "bg-sky-50 font-semibold text-sky-700"
                              : "text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                            {category}
                          </span>

                          <span className="text-[10px] text-slate-400">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* NOTES LIST HEADER */}

                <div className="p-3">

                  <div className="mb-3 flex items-center justify-between px-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Your Notes
                    </p>

                    <span className="text-[10px] text-slate-400">
                      {filteredNotes.length} results
                    </span>
                  </div>

                  {/* NOTES ITEMS */}

                  <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">

                    {filteredNotes.length === 0 ? (
                      <div className="py-10 text-center">

                        <NotebookPen
                          size={30}
                          className="mx-auto text-slate-200"
                        />

                        <p className="mt-3 text-xs font-medium text-slate-500">
                          No notes found
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          Try another keyword or category.
                        </p>
                      </div>
                    ) : (
                      filteredNotes.map((note) => (
                        <div
                          key={note.id}
                          className={`group relative rounded-xl border p-3 transition ${
                            activeId === note.id
                              ? "border-sky-200 bg-sky-50/70"
                              : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                          }`}
                        >

                          <button
                            onClick={() => {
                              setActiveId(note.id);
                              setMobileListOpen(false);
                              setMenuId(null);
                            }}
                            className="w-full text-left"
                          >

                            <div className="flex items-start justify-between gap-2">

                              <h3 className="line-clamp-1 text-xs font-semibold text-slate-700">
                                {note.title || "Untitled Note"}
                              </h3>

                              <div className="flex shrink-0 items-center gap-1">

                                {note.pinned && (
                                  <Pin
                                    size={12}
                                    className="text-sky-500"
                                  />
                                )}

                                {note.favorite && (
                                  <Star
                                    size={13}
                                    className="fill-amber-400 text-amber-400"
                                  />
                                )}
                              </div>
                            </div>

                            <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-slate-400">
                              {getPreview(note.content)}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-2">

                              <span
                                className={`rounded-md px-2 py-1 text-[9px] font-medium ${
                                  categoryColors[note.category] ||
                                  "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {note.category}
                              </span>

                              <span className="text-[9px] text-slate-400">
                                {formatRelativeDate(note.updatedAt)}
                              </span>
                            </div>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>

              {/* ==========================================
                  NOTE EDITOR AREA
              ========================================== */}

              <section
                className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white ${
                  mobileListOpen || !activeNote
                    ? "hidden lg:block"
                    : "block"
                }`}
              >

                {activeNote ? (
                  <div className="flex h-full min-h-[680px] flex-col">

                    {/* EDITOR HEADER */}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">

                      <div className="flex items-center gap-3">

                        <button
                          onClick={() => setMobileListOpen(true)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                        >
                          <ArrowLeft size={18} />
                        </button>

                        <div>
                          <div className="flex items-center gap-2">
                            <NotebookPen
                              size={16}
                              className="text-sky-500"
                            />

                            <p className="text-sm font-semibold text-slate-700">
                              Note Editor
                            </p>
                          </div>

                          <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock3 size={11} />
                            Last edited {formatDate(activeNote.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">

                        <button
                          onClick={() => togglePin(activeNote.id)}
                          title={activeNote.pinned ? "Unpin note" : "Pin note"}
                          className={`rounded-lg p-2 transition ${
                            activeNote.pinned
                              ? "bg-sky-50 text-sky-600"
                              : "text-slate-400 hover:bg-slate-100"
                          }`}
                        >
                          <Pin size={17} />
                        </button>

                        <button
                          onClick={() => toggleFavorite(activeNote.id)}
                          title="Toggle favorite"
                          className={`rounded-lg p-2 transition ${
                            activeNote.favorite
                              ? "bg-amber-50 text-amber-500"
                              : "text-slate-400 hover:bg-slate-100"
                          }`}
                        >
                          <Star
                            size={17}
                            fill={
                              activeNote.favorite
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>

                        <button
                          onClick={() => deleteNote(activeNote.id)}
                          title="Delete note"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    {/* NOTE INFORMATION */}

                    <div className="space-y-4 border-b border-slate-100 p-5 md:p-6">

                      <input
                        value={activeNote.title}
                        onChange={(event) =>
                          updateActiveNote(
                            "title",
                            event.target.value
                          )
                        }
                        placeholder="Untitled Note"
                        className="w-full border-none bg-transparent text-2xl font-bold tracking-tight text-slate-800 outline-none placeholder:text-slate-300 md:text-3xl"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="flex flex-wrap items-center gap-3">

                          <div className="flex items-center gap-2">
                            <Tag
                              size={14}
                              className="text-slate-400"
                            />

                            <select
                              value={activeNote.category}
                              onChange={(event) =>
                                updateActiveNote(
                                  "category",
                                  event.target.value
                                )
                              }
                              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-50"
                            >
                              {categories.map((category) => (
                                <option
                                  key={category}
                                  value={category}
                                >
                                  {category}
                                </option>
                              ))}
                            </select>
                          </div>

                          <span className="text-[10px] text-slate-400">
                            Created {formatDate(activeNote.createdAt)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Auto-save enabled
                        </div>
                      </div>
                    </div>

                    {/* RICH TEXT EDITOR */}

                    <div className="min-h-[400px] flex-1 p-4 md:p-6">

                      <NoteEditor
                        key={activeNote.id}
                        content={activeNote.content}
                        onChange={(content) =>
                          updateActiveNote(
                            "content",
                            content
                          )
                        }
                      />
                    </div>

                    {/* EDITOR FOOTER */}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">

                      <p className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        Changes saved automatically
                      </p>

                      <p className="text-[10px] text-slate-400">
                        InternNotes Workspace
                      </p>
                    </div>
                  </div>
                ) : (

                  /* EMPTY EDITOR STATE */

                  <div className="flex min-h-[680px] flex-col items-center justify-center px-6 py-12 text-center">

                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-sky-50 text-sky-500">
                      <NotebookPen size={36} strokeWidth={1.5} />
                    </div>

                    <h2 className="mt-6 text-xl font-bold text-slate-800">
                      Your notes, your knowledge.
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      Select an existing note or create a new one
                      to start documenting your ideas, learning,
                      and internship journey.
                    </p>

                    <button
                      onClick={createNote}
                      className="mt-6 flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                    >
                      <Plus size={17} />
                      Create New Note
                    </button>

                    <div className="mt-10 grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-3">

                      {[
                        { icon: BookOpen, label: "Learning" },
                        { icon: FileText, label: "Documentation" },
                        { icon: FolderOpen, label: "Projects" },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.label}
                            className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                          >
                            <Icon
                              size={18}
                              className="mx-auto text-sky-500"
                            />

                            <p className="mt-2 text-[10px] font-medium text-slate-500">
                              {item.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* ============================================
                FOOTER
            ============================================ */}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">

              <p className="text-[10px] text-slate-400">
                Showing {filteredNotes.length} of {notes.length} notes
              </p>

              <p className="text-[10px] text-slate-400">
                InternNotes · Personal Workspace
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
