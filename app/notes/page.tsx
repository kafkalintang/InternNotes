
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
} from "lucide-react";

import NoteEditor from "@/components/notes/NoteEditor";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

interface Note {
  id: string;
  title: string;
  category: string;
  content: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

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

const getDate = () => new Date().toISOString();

const createEmptyNote = (): Note => ({
  id: crypto.randomUUID(),
  title: "",
  category: "General",
  content: "<p></p>",
  favorite: false,
  createdAt: getDate(),
  updatedAt: getDate(),
});

const getPreview = (html: string) => {
  if (typeof document === "undefined") return "";

  const element = document.createElement("div");
  element.innerHTML = html;

  return element.textContent?.trim() || "No content yet...";
};

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState("All Notes");

  const [showFavorites, setShowFavorites] = useState(false);

  const [loaded, setLoaded] = useState(false);

  // Mobile controls
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(true);

  // ========================================
  // LOAD NOTES
  // ========================================

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        setNotes(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Failed to load notes:", error);
    }

    setLoaded(true);
  }, []);

  // ========================================
  // AUTOSAVE NOTES
  // ========================================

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
        "Penyimpanan penuh. Coba gunakan gambar yang lebih kecil."
      );
    }
  }, [notes, loaded]);

  // ========================================
  // ACTIVE NOTE
  // ========================================

  const activeNote = notes.find(
    (note) => note.id === activeId
  );

  // ========================================
  // FILTER NOTES
  // ========================================

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        note.title.toLowerCase().includes(keyword) ||
        getPreview(note.content)
          .toLowerCase()
          .includes(keyword);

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
    });
  }, [
    notes,
    search,
    selectedCategory,
    showFavorites,
  ]);

  // ========================================
  // CREATE NOTE
  // ========================================

  const createNote = () => {
    const newNote = createEmptyNote();

    setNotes((previous) => [
      newNote,
      ...previous,
    ]);

    setActiveId(newNote.id);
    setMobileListOpen(false);
  };

  // ========================================
  // UPDATE NOTE
  // ========================================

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

  // ========================================
  // DELETE NOTE
  // ========================================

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
  };

  // ========================================
  // FAVORITE
  // ========================================

  const toggleFavorite = (id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              favorite: !note.favorite,
            }
          : note
      )
    );
  };

  // ========================================
  // DATE FORMAT
  // ========================================

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString(
      "id-ID",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ========================================
  // MAIN LAYOUT
  // ========================================

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* SIDEBAR */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* MAIN CONTENT */}
      <div className="min-w-0 flex-1">

        {/* HEADER */}
        <Header
          title="My Notes"
          subtitle="Your personal knowledge and documentation space"
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={createNote}
        />

        {/* PAGE CONTENT */}
        {!loaded ? (
          <div className="flex min-h-[70vh] items-center
            justify-center text-sm text-slate-400">
            Loading your notes...
          </div>
        ) : (
          <div className="mx-auto max-w-[1600px] p-4 md:p-7">

            {/* PAGE HEADING */}
            <div className="mb-6 flex flex-wrap
              items-center justify-between gap-4">

              <div>
                <div className="flex items-center gap-2">
                  <NotebookPen
                    size={22}
                    className="text-sky-500"
                  />

                  <h1 className="text-2xl font-bold
                    text-slate-800">
                    My Notes
                  </h1>
                </div>

                <p className="mt-1 text-sm text-slate-400">
                  Your personal knowledge and documentation space.
                </p>
              </div>

              <button
                onClick={createNote}
                className="flex items-center gap-2
                  rounded-xl bg-sky-500 px-4 py-2.5
                  text-sm font-semibold text-white
                  shadow-sm transition hover:bg-sky-600"
              >
                <Plus size={18} />
                New Note
              </button>
            </div>

            {/* MAIN WORKSPACE */}
            <div className="grid min-h-[650px]
              grid-cols-1 gap-5
              lg:grid-cols-[300px_minmax(0,1fr)]">

              {/* ==================================
                  NOTES LIST
              ================================== */}

              <aside
                className={`rounded-2xl border
                  border-slate-200 bg-white ${
                    !mobileListOpen && activeNote
                      ? "hidden lg:block"
                      : "block"
                  }`}
              >

                {/* SEARCH HEADER */}
                <div className="border-b
                  border-slate-100 p-4">

                  <div className="mb-4 flex
                    items-center justify-between">

                    <div>
                      <h2 className="font-semibold
                        text-slate-800">
                        All Notes
                      </h2>

                      <p className="mt-1 text-xs
                        text-slate-400">
                        {notes.length} saved notes
                      </p>
                    </div>

                    <button
                      onClick={createNote}
                      title="Create Note"
                      className="rounded-lg bg-sky-50
                        p-2 text-sky-600 hover:bg-sky-100"
                    >
                      <Plus size={18} />
                    </button>
                  </div>

                  {/* SEARCH */}
                  <div className="flex items-center
                    gap-2 rounded-xl border
                    border-slate-200 px-3 py-2.5
                    focus-within:border-sky-400">

                    <Search
                      size={16}
                      className="text-slate-400"
                    />

                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Search notes..."
                      className="w-full bg-transparent
                        text-sm text-slate-700
                        outline-none
                        placeholder:text-slate-400"
                    />

                    {search && (
                      <button
                        onClick={() => setSearch("")}
                      >
                        <X
                          size={15}
                          className="text-slate-400"
                        />
                      </button>
                    )}
                  </div>
                </div>

                {/* FILTERS */}
                <div className="border-b
                  border-slate-100 p-4">

                  <p className="mb-3 text-[11px]
                    font-semibold uppercase
                    tracking-wider text-slate-400">
                    Filters
                  </p>

                  <button
                    onClick={() => {
                      setSelectedCategory("All Notes");
                      setShowFavorites(false);
                    }}
                    className={`mb-1 flex w-full
                      items-center justify-between
                      rounded-lg px-3 py-2 text-sm ${
                        selectedCategory === "All Notes" &&
                        !showFavorites
                          ? "bg-sky-50 font-semibold text-sky-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                  >
                    <span className="flex items-center gap-2">
                      <FileText size={16} />
                      All Notes
                    </span>

                    <span>{notes.length}</span>
                  </button>

                  <button
                    onClick={() => setShowFavorites(true)}
                    className={`flex w-full items-center
                      gap-2 rounded-lg px-3 py-2 text-sm ${
                        showFavorites
                          ? "bg-sky-50 font-semibold text-sky-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                  >
                    <Star size={16} />
                    Favorites
                  </button>
                </div>

                {/* CATEGORIES */}
                <div className="border-b
                  border-slate-100 p-4">

                  <p className="mb-3 text-[11px]
                    font-semibold uppercase
                    tracking-wider text-slate-400">
                    Categories
                  </p>

                  <div className="max-h-44
                    space-y-1 overflow-y-auto">

                    {categories.map((category) => (
                      <button
                        key={category}
                        onClick={() => {
                          setSelectedCategory(category);
                          setShowFavorites(false);
                        }}
                        className={`flex w-full
                          items-center gap-2 rounded-lg
                          px-3 py-2 text-left text-xs ${
                            selectedCategory === category &&
                            !showFavorites
                              ? "bg-sky-50 font-semibold text-sky-700"
                              : "text-slate-500 hover:bg-slate-50"
                          }`}
                      >
                        <Tag size={13} />
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* NOTES ITEMS */}
                <div className="p-3">

                  <div className="mb-3 flex
                    items-center justify-between px-1">

                    <p className="text-[11px]
                      font-semibold uppercase
                      tracking-wider text-slate-400">
                      Your Notes
                    </p>

                    <span className="text-xs
                      text-slate-400">
                      {filteredNotes.length} results
                    </span>
                  </div>

                  <div className="max-h-[420px]
                    space-y-2 overflow-y-auto">

                    {filteredNotes.length === 0 ? (
                      <div className="py-8 text-center">

                        <NotebookPen
                          size={30}
                          className="mx-auto text-slate-200"
                        />

                        <p className="mt-3 text-xs
                          text-slate-400">
                          No notes found.
                        </p>
                      </div>
                    ) : (
                      filteredNotes.map((note) => (
                        <div
                          key={note.id}
                          className={`group rounded-xl
                            border p-3 transition ${
                              activeId === note.id
                                ? "border-sky-200 bg-sky-50/70"
                                : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                            }`}
                        >

                          <button
                            onClick={() => {
                              setActiveId(note.id);
                              setMobileListOpen(false);
                            }}
                            className="w-full text-left"
                          >

                            <div className="flex
                              items-start justify-between gap-2">

                              <h3 className="line-clamp-1
                                text-sm font-semibold
                                text-slate-700">
                                {note.title || "Untitled Note"}
                              </h3>

                              {note.favorite && (
                                <Star
                                  size={14}
                                  className="shrink-0
                                    fill-amber-400
                                    text-amber-400"
                                />
                              )}
                            </div>

                            <p className="mt-1 line-clamp-2
                              text-xs leading-5
                              text-slate-400">
                              {getPreview(note.content)}
                            </p>

                            <div className="mt-3 flex
                              items-center justify-between gap-2">

                              <span className="rounded-md
                                bg-white px-2 py-1
                                text-[10px] text-slate-500">
                                {note.category}
                              </span>

                              <span className="text-[10px]
                                text-slate-400">
                                {formatDate(note.updatedAt)}
                              </span>
                            </div>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </aside>

              {/* ==================================
                  EDITOR AREA
              ================================== */}

              <section
                className={`min-w-0 overflow-hidden
                  rounded-2xl border border-slate-200
                  bg-white ${
                    mobileListOpen || !activeNote
                      ? "hidden lg:block"
                      : "block"
                  }`}
              >

                {activeNote ? (
                  <div>

                    {/* EDITOR HEADER */}
                    <div className="flex flex-wrap
                      items-center justify-between
                      gap-3 border-b border-slate-100
                      px-5 py-4">

                      <div className="flex
                        items-center gap-3">

                        <button
                          onClick={() =>
                            setMobileListOpen(true)
                          }
                          className="rounded-lg p-2
                            text-slate-500
                            hover:bg-slate-100 lg:hidden"
                        >
                          <ArrowLeft size={18} />
                        </button>

                        <div>
                          <p className="text-sm
                            font-semibold text-slate-700">
                            Note Editor
                          </p>

                          <p className="mt-1 flex
                            items-center gap-1
                            text-[11px] text-slate-400">

                            <Clock3 size={12} />

                            Last edited{" "}
                            {formatDate(activeNote.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">

                        <button
                          onClick={() =>
                            toggleFavorite(activeNote.id)
                          }
                          title="Toggle Favorite"
                          className={`rounded-lg p-2 ${
                            activeNote.favorite
                              ? "bg-amber-50 text-amber-500"
                              : "text-slate-400 hover:bg-slate-100"
                          }`}
                        >
                          <Star
                            size={18}
                            fill={
                              activeNote.favorite
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>

                        <button
                          onClick={() =>
                            deleteNote(activeNote.id)
                          }
                          title="Delete Note"
                          className="rounded-lg p-2
                            text-slate-400 hover:bg-rose-50
                            hover:text-rose-500"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    {/* NOTE INFORMATION */}
                    <div className="space-y-4
                      border-b border-slate-100 p-5">

                      <input
                        value={activeNote.title}
                        onChange={(event) =>
                          updateActiveNote(
                            "title",
                            event.target.value
                          )
                        }
                        placeholder="Untitled Note"
                        className="w-full border-none
                          bg-transparent text-2xl
                          font-bold text-slate-800
                          outline-none
                          placeholder:text-slate-300
                          md:text-3xl"
                      />

                      <div className="flex flex-wrap
                        items-center gap-3">

                        <div className="flex
                          items-center gap-2">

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
                            className="rounded-lg
                              border border-slate-200
                              bg-white px-3 py-1.5
                              text-xs text-slate-600
                              outline-none
                              focus:border-sky-400"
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

                        <span className="text-xs
                          text-slate-400">
                          Created{" "}
                          {formatDate(activeNote.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* RICH TEXT EDITOR */}
                    <div className="p-4 md:p-5">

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
                    <div className="flex flex-wrap
                      items-center justify-between
                      gap-2 border-t border-slate-100
                      bg-slate-50 px-5 py-3">

                      <p className="flex items-center
                        gap-2 text-xs text-slate-400">

                        <span className="h-2 w-2
                          rounded-full bg-emerald-400" />

                        Changes saved automatically
                      </p>

                      <p className="text-xs
                        text-slate-400">
                        InternNotes Workspace
                      </p>
                    </div>
                  </div>
                ) : (

                  /* EMPTY STATE */
                  <div className="flex min-h-[650px]
                    flex-col items-center justify-center
                    p-8 text-center">

                    <div className="rounded-2xl
                      bg-sky-50 p-5 text-sky-500">
                      <NotebookPen size={38} />
                    </div>

                    <h2 className="mt-5 text-lg
                      font-semibold text-slate-800">
                      Your notes, your knowledge.
                    </h2>

                    <p className="mt-2 max-w-sm
                      text-sm leading-6 text-slate-400">
                      Select an existing note or create
                      a new one to start documenting
                      your internship journey.
                    </p>

                    <button
                      onClick={createNote}
                      className="mt-5 flex items-center
                        gap-2 rounded-xl bg-sky-500
                        px-5 py-3 text-sm font-semibold
                        text-white hover:bg-sky-600"
                    >
                      <Plus size={17} />
                      Create New Note
                    </button>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
