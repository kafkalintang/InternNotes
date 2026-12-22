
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
  Archive,
  ArchiveRestore,
  Copy,
  Download,
  RotateCcw,
  Trash,
  CalendarDays,
  Hash,
  Type,
  AlignLeft,
  FolderPlus,
  SlidersHorizontal,
  ArrowDownAZ,
  ArrowUpAZ,
  Check,
  PlusCircle,
  FilePlus2,
  Eye,
  LayoutGrid,
  SearchX,
  MoreVertical,
  FileCode2,
  Lightbulb,
  Code2,
  BriefcaseBusiness,
  GraduationCap,
  ClipboardList,
  History,
  XCircle,
  CheckCircle2,
  Circle,
  BookMarked,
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
  tags: string[];
  folder: string;
  archived: boolean;
  deletedAt: string | null;
}

type ViewMode = "grid" | "list";

type SortMode =
  | "updated-desc"
  | "updated-asc"
  | "created-desc"
  | "created-asc"
  | "title-asc"
  | "title-desc";

type PageFilter =
  | "all"
  | "favorites"
  | "pinned"
  | "archived"
  | "trash";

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

const defaultFolders = [
  "General",
  "Work",
  "Learning",
  "Projects",
  "Personal",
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

const templates = [
  {
    name: "Meeting Notes",
    description: "Record meeting discussions and action items.",
    category: "Meeting",
    folder: "Work",
    icon: ClipboardList,
    content: `
      <h2>Meeting Information</h2>
      <p><strong>Date:</strong> </p>
      <p><strong>Participants:</strong> </p>
      <h2>Agenda</h2>
      <ul><li></li></ul>
      <h2>Discussion Points</h2>
      <p></p>
      <h2>Decisions</h2>
      <ul><li></li></ul>
      <h2>Action Items</h2>
      <ul><li></li></ul>
      <h2>Next Meeting</h2>
      <p></p>
    `,
  },
  {
    name: "Daily Learning",
    description: "Document what you learned today.",
    category: "Learning",
    folder: "Learning",
    icon: GraduationCap,
    content: `
      <h2>Today's Learning</h2>
      <p></p>
      <h2>Topics Learned</h2>
      <ul><li></li></ul>
      <h2>What I Understand</h2>
      <p></p>
      <h2>Challenges</h2>
      <p></p>
      <h2>Things to Explore Further</h2>
      <ul><li></li></ul>
      <h2>Next Steps</h2>
      <p></p>
    `,
  },
  {
    name: "Bug Investigation",
    description: "Record bugs, findings, and solutions.",
    category: "Testing & QA",
    folder: "Work",
    icon: BugIcon,
    content: `
      <h2>Bug Information</h2>
      <p><strong>Bug Title:</strong> </p>
      <p><strong>Module:</strong> </p>
      <p><strong>Severity:</strong> </p>
      <h2>Steps to Reproduce</h2>
      <ol><li></li></ol>
      <h2>Expected Result</h2>
      <p></p>
      <h2>Actual Result</h2>
      <p></p>
      <h2>Investigation</h2>
      <p></p>
      <h2>Solution</h2>
      <p></p>
    `,
  },
  {
    name: "Technical Documentation",
    description: "Document technical implementations.",
    category: "Documentation",
    folder: "Projects",
    icon: FileCode2,
    content: `
      <h2>Overview</h2>
      <p></p>
      <h2>Purpose</h2>
      <p></p>
      <h2>Requirements</h2>
      <ul><li></li></ul>
      <h2>Implementation</h2>
      <p></p>
      <h2>Technical Details</h2>
      <p></p>
      <h2>Testing</h2>
      <p></p>
      <h2>References</h2>
      <p></p>
    `,
  },
  {
    name: "Project Notes",
    description: "Organize project ideas and progress.",
    category: "General",
    folder: "Projects",
    icon: BriefcaseBusiness,
    content: `
      <h2>Project Overview</h2>
      <p></p>
      <h2>Objectives</h2>
      <ul><li></li></ul>
      <h2>Requirements</h2>
      <ul><li></li></ul>
      <h2>Progress</h2>
      <p></p>
      <h2>Challenges</h2>
      <p></p>
      <h2>Next Steps</h2>
      <ul><li></li></ul>
    `,
  },
];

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
  tags: [],
  folder: "General",
  archived: false,
  deletedAt: null,
});

const getPreview = (html: string) => {
  if (typeof document === "undefined") return "";

  const element = document.createElement("div");
  element.innerHTML = html;

  return element.textContent?.trim() || "No content yet...";
};

const getPlainText = (html: string) => {
  if (typeof document === "undefined") return "";

  const element = document.createElement("div");
  element.innerHTML = html;

  return element.textContent?.trim() || "";
};

const formatDate = (date: string) => {
  if (!date) return "-";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("id-ID", {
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

function normalizeNote(note: any): Note {
  return {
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
    tags: Array.isArray(note.tags)
      ? note.tags.filter(
          (tag: unknown) => typeof tag === "string"
        )
      : [],
    folder:
      typeof note.folder === "string" && note.folder.trim()
        ? note.folder
        : "General",
    archived: Boolean(note.archived),
    deletedAt: note.deletedAt || null,
  };
}

function downloadFile(
  filename: string,
  content: string,
  type: string
) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function BugIcon({
  size = 20,
}: {
  size?: number;
}) {
  return <Circle size={size} />;
}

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

  const [selectedFolder, setSelectedFolder] =
    useState("All Folders");

  const [selectedTag, setSelectedTag] = useState("All Tags");

  const [showFavorites, setShowFavorites] = useState(false);
  const [pageFilter, setPageFilter] =
    useState<PageFilter>("all");

  const [sortMode, setSortMode] =
    useState<SortMode>("updated-desc");

  // VIEW
  const [viewMode, setViewMode] =
    useState<ViewMode>("grid");

  // UI
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileListOpen, setMobileListOpen] = useState(true);
  const [menuId, setMenuId] = useState<string | null>(null);

  const [tagInput, setTagInput] = useState("");
  const [folderInput, setFolderInput] = useState("");
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const [folders, setFolders] = useState<string[]>(defaultFolders);

  const [saveStatus, setSaveStatus] = useState<
    "saved" | "saving" | "idle"
  >("idle");

  // ======================================================
  // LOAD NOTES
  // ======================================================

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const normalized: Note[] = parsed.map(normalizeNote);

          setNotes(normalized);

          const existingFolders = normalized
            .map((note) => note.folder)
            .filter(Boolean);

          setFolders((previous) => [
            ...new Set([...previous, ...existingFolders]),
          ]);
        }
      }

      const savedFolders = localStorage.getItem(
        "internnotes-note-folders"
      );

      if (savedFolders) {
        const parsedFolders = JSON.parse(savedFolders);

        if (Array.isArray(parsedFolders)) {
          setFolders([
            ...new Set([
              ...defaultFolders,
              ...parsedFolders.filter(
                (folder: unknown) =>
                  typeof folder === "string"
              ),
            ]),
          ]);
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

    setSaveStatus("saving");

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notes)
      );

      localStorage.setItem(
        "internnotes-note-folders",
        JSON.stringify(folders)
      );

      setSaveStatus("saved");
    } catch (error) {
      console.error("Failed to save notes:", error);

      setSaveStatus("idle");

      alert(
        "Penyimpanan penuh. Coba kurangi ukuran gambar pada catatan."
      );
    }
  }, [notes, folders, loaded]);

  // ======================================================
  // ACTIVE NOTE
  // ======================================================

  const activeNote = notes.find(
    (note) => note.id === activeId
  );

  // ======================================================
  // STATISTICS
  // ======================================================

  const activeNotes = notes.filter(
    (note) => !note.archived && !note.deletedAt
  );

  const totalNotes = activeNotes.length;

  const favoriteCount = activeNotes.filter(
    (note) => note.favorite
  ).length;

  const pinnedCount = activeNotes.filter(
    (note) => note.pinned
  ).length;

  const archivedCount = notes.filter(
    (note) => note.archived && !note.deletedAt
  ).length;

  const trashCount = notes.filter(
    (note) => Boolean(note.deletedAt)
  ).length;

  const usedCategories = new Set(
    activeNotes.map((note) => note.category)
  ).size;

  const allTags = [
    ...new Set(
      activeNotes.flatMap((note) => note.tags || [])
    ),
  ].sort();

  // ======================================================
  // FILTER NOTES
  // ======================================================

  const filteredNotes = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return notes
      .filter((note) => {
        if (pageFilter === "trash") {
          return Boolean(note.deletedAt);
        }

        if (note.deletedAt) return false;

        if (pageFilter === "archived") {
          return note.archived;
        }

        if (note.archived) return false;

        if (pageFilter === "favorites" && !note.favorite) {
          return false;
        }

        if (pageFilter === "pinned" && !note.pinned) {
          return false;
        }

        const preview = getPreview(note.content).toLowerCase();

        const matchesSearch =
          note.title.toLowerCase().includes(keyword) ||
          preview.includes(keyword) ||
          note.tags.some((tag) =>
            tag.toLowerCase().includes(keyword)
          );

        const matchesCategory =
          selectedCategory === "All Notes" ||
          note.category === selectedCategory;

        const matchesFolder =
          selectedFolder === "All Folders" ||
          note.folder === selectedFolder;

        const matchesTag =
          selectedTag === "All Tags" ||
          note.tags.includes(selectedTag);

        const matchesFavorite =
          !showFavorites || note.favorite;

        return (
          matchesSearch &&
          matchesCategory &&
          matchesFolder &&
          matchesTag &&
          matchesFavorite
        );
      })
      .sort((a, b) => {
        if (
          pageFilter !== "trash" &&
          pageFilter !== "archived" &&
          a.pinned !== b.pinned
        ) {
          return Number(b.pinned) - Number(a.pinned);
        }

        switch (sortMode) {
          case "updated-asc":
            return (
              new Date(a.updatedAt).getTime() -
              new Date(b.updatedAt).getTime()
            );

          case "created-desc":
            return (
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
            );

          case "created-asc":
            return (
              new Date(a.createdAt).getTime() -
              new Date(b.createdAt).getTime()
            );

          case "title-asc":
            return a.title.localeCompare(b.title);

          case "title-desc":
            return b.title.localeCompare(a.title);

          default:
            return (
              new Date(b.updatedAt).getTime() -
              new Date(a.updatedAt).getTime()
            );
        }
      });
  }, [
    notes,
    search,
    selectedCategory,
    selectedFolder,
    selectedTag,
    showFavorites,
    pageFilter,
    sortMode,
  ]);

  // ======================================================
  // NOTE INSIGHTS
  // ======================================================

  const plainText = activeNote
    ? getPlainText(activeNote.content)
    : "";

  const wordCount = plainText
    ? plainText.split(/\s+/).filter(Boolean).length
    : 0;

  const characterCount = plainText.length;

  const readingTime = Math.max(
    1,
    Math.ceil(wordCount / 200)
  );

  // ======================================================
  // RESET FILTERS
  // ======================================================

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("All Notes");
    setSelectedFolder("All Folders");
    setSelectedTag("All Tags");
    setShowFavorites(false);
    setPageFilter("all");
  };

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

    resetFilters();
  };

  // ======================================================
  // CREATE FROM TEMPLATE
  // ======================================================

  const createFromTemplate = (template: (typeof templates)[number]) => {
    const newNote: Note = {
      ...createEmptyNote(),
      title: template.name,
      category: template.category,
      folder: template.folder,
      content: template.content,
    };

    setNotes((previous) => [newNote, ...previous]);

    setActiveId(newNote.id);
    setShowTemplates(false);
    setMobileListOpen(false);

    resetFilters();
  };

  // ======================================================
  // UPDATE NOTE
  // ======================================================

  const updateActiveNote = (
    field: keyof Note,
    value: string | boolean | string[] | null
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

  const moveToTrash = (id: string) => {
    const confirmed = window.confirm(
      "Move this note to Recently Deleted?"
    );

    if (!confirmed) return;

    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              deletedAt: getDate(),
              pinned: false,
              updatedAt: getDate(),
            }
          : note
      )
    );

    if (activeId === id) {
      setActiveId(null);
      setMobileListOpen(true);
    }

    setMenuId(null);
  };

  const restoreNote = (id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              deletedAt: null,
              updatedAt: getDate(),
            }
          : note
      )
    );
  };

  const permanentlyDelete = (id: string) => {
    const confirmed = window.confirm(
      "Permanently delete this note? This action cannot be undone."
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

  const emptyTrash = () => {
    if (trashCount === 0) return;

    const confirmed = window.confirm(
      "Permanently delete all notes in Recently Deleted?"
    );

    if (!confirmed) return;

    setNotes((previous) =>
      previous.filter((note) => !note.deletedAt)
    );

    setActiveId(null);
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
  // ARCHIVE NOTES
  // ======================================================

  const toggleArchive = (id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? {
              ...note,
              archived: !note.archived,
              pinned: false,
              updatedAt: getDate(),
            }
          : note
      )
    );

    if (activeId === id) {
      setActiveId(null);
      setMobileListOpen(true);
    }

    setMenuId(null);
  };

  // ======================================================
  // DUPLICATE NOTE
  // ======================================================

  const duplicateNote = (note: Note) => {
    const duplicate: Note = {
      ...note,
      id: crypto.randomUUID(),
      title: `${note.title || "Untitled Note"} (Copy)`,
      favorite: false,
      pinned: false,
      archived: false,
      deletedAt: null,
      createdAt: getDate(),
      updatedAt: getDate(),
      tags: [...note.tags],
    };

    setNotes((previous) => [
      duplicate,
      ...previous,
    ]);

    setActiveId(duplicate.id);
    setMobileListOpen(false);
    setMenuId(null);
  };

  // ======================================================
  // TAG MANAGEMENT
  // ======================================================

  const addTag = () => {
    if (!activeNote) return;

    const tag = tagInput.trim();

    if (!tag) return;

    if (
      activeNote.tags.some(
        (existing) =>
          existing.toLowerCase() === tag.toLowerCase()
      )
    ) {
      setTagInput("");
      return;
    }

    updateActiveNote("tags", [
      ...activeNote.tags,
      tag,
    ]);

    setTagInput("");
  };

  const removeTag = (tag: string) => {
    if (!activeNote) return;

    updateActiveNote(
      "tags",
      activeNote.tags.filter((item) => item !== tag)
    );
  };

  // ======================================================
  // FOLDER MANAGEMENT
  // ======================================================

  const addFolder = () => {
    const name = folderInput.trim();

    if (!name) return;

    if (
      folders.some(
        (folder) =>
          folder.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert("Folder already exists.");
      return;
    }

    setFolders((previous) => [
      ...previous,
      name,
    ]);

    setFolderInput("");
    setShowFolderForm(false);
  };

  // ======================================================
  // EXPORT NOTES
  // ======================================================

  const exportNote = (
    note: Note,
    format: "txt" | "html"
  ) => {
    const filename =
      (note.title || "untitled-note")
        .replace(/[^a-z0-9-_ ]/gi, "")
        .replace(/\s+/g, "-")
        .toLowerCase();

    if (format === "txt") {
      const content = [
        note.title,
        "",
        `Category: ${note.category}`,
        `Folder: ${note.folder}`,
        `Tags: ${note.tags.join(", ")}`,
        `Created: ${formatDate(note.createdAt)}`,
        `Updated: ${formatDate(note.updatedAt)}`,
        "",
        getPlainText(note.content),
      ].join("\n");

      downloadFile(
        `${filename}.txt`,
        content,
        "text/plain;charset=utf-8"
      );
    } else {
      const html = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>${note.title}</title>
          <style>
            body {
              max-width: 850px;
              margin: 60px auto;
              padding: 0 24px;
              font-family: Arial, sans-serif;
              line-height: 1.7;
              color: #334155;
            }
            h1 { color: #0f172a; }
            .meta { color: #64748b; font-size: 13px; }
          </style>
        </head>
        <body>
          <h1>${note.title}</h1>
          <div class="meta">
            ${note.category} · ${note.folder}
            <br>
            ${note.tags.join(", ")}
          </div>
          <hr>
          ${note.content}
        </body>
        </html>
      `;

      downloadFile(
        `${filename}.html`,
        html,
        "text/html;charset=utf-8"
      );
    }

    setMenuId(null);
  };

  // ======================================================
  // FILTER HANDLERS
  // ======================================================

  const selectAllNotes = () => {
    setPageFilter("all");
    setSelectedCategory("All Notes");
    setSelectedFolder("All Folders");
    setSelectedTag("All Tags");
    setShowFavorites(false);
  };

  const selectFavorites = () => {
    setPageFilter("favorites");
    setSelectedCategory("All Notes");
    setSelectedFolder("All Folders");
    setSelectedTag("All Tags");
    setShowFavorites(false);
  };

  const selectPinned = () => {
    setPageFilter("pinned");
    setSelectedCategory("All Notes");
    setShowFavorites(false);
  };

  const selectArchived = () => {
    setPageFilter("archived");
    setSelectedCategory("All Notes");
    setShowFavorites(false);
  };

  const selectTrash = () => {
    setPageFilter("trash");
    setSelectedCategory("All Notes");
    setShowFavorites(false);
  };

  // ======================================================
  // VIEW LABEL
  // ======================================================

  const currentTitle = {
    all: "All Notes",
    favorites: "Favorite Notes",
    pinned: "Pinned Notes",
    archived: "Archived Notes",
    trash: "Recently Deleted",
  }[pageFilter];

  // ======================================================
  // MAIN LAYOUT
  // ======================================================

  return (
    <div className="flex min-h-screen bg-[#f7faff] text-slate-800">

      {/* SIDEBAR */}

      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* MAIN CONTENT */}

      <main className="min-w-0 flex-1">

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

            {/* PAGE HEADING */}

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

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowTemplates(true)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                >
                  <BookMarked size={17} />
                  Templates
                </button>

                <button
                  onClick={createNote}
                  className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:-translate-y-0.5 hover:bg-sky-600 active:scale-95"
                >
                  <Plus size={18} />
                  Create Note
                </button>
              </div>
            </div>

            {/* STATISTICS */}

            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              {[
                {
                  label: "Total Notes",
                  value: totalNotes,
                  icon: NotebookPen,
                  description: "Active notes",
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

            {/* WORKSPACE HEADER */}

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
                <span className={`h-2 w-2 rounded-full ${
                  saveStatus === "idle"
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                }`} />

                <span className="text-[11px] font-medium text-slate-500">
                  {saveStatus === "saving"
                    ? "Saving..."
                    : saveStatus === "saved"
                      ? "All changes saved"
                      : "Save error"}
                </span>
              </div>
            </div>

            {/* MAIN WORKSPACE */}

            <div className="grid min-h-[700px] grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">

              {/* LEFT PANEL */}

              <aside
                className={`min-w-0 overflow-visible rounded-2xl border border-slate-200 bg-white ${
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
                        My Collection
                      </h3>

                      <p className="mt-1 text-[11px] text-slate-400">
                        {totalNotes} active notes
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
                      placeholder="Search notes, content, tags..."
                      className="w-full bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
                    />

                    {search && (
                      <button onClick={() => setSearch("")}>
                        <X size={15} className="text-slate-400" />
                      </button>
                    )}
                  </div>
                </div>

                {/* QUICK FILTERS */}

                <div className="border-b border-slate-100 p-4">

                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                    Quick Filters
                  </p>

                  {[
                    {
                      label: "All Notes",
                      count: totalNotes,
                      icon: FileText,
                      active: pageFilter === "all",
                      action: selectAllNotes,
                    },
                    {
                      label: "Favorites",
                      count: favoriteCount,
                      icon: Star,
                      active: pageFilter === "favorites",
                      action: selectFavorites,
                    },
                    {
                      label: "Pinned Notes",
                      count: pinnedCount,
                      icon: Pin,
                      active: pageFilter === "pinned",
                      action: selectPinned,
                    },
                    {
                      label: "Archived",
                      count: archivedCount,
                      icon: Archive,
                      active: pageFilter === "archived",
                      action: selectArchived,
                    },
                    {
                      label: "Recently Deleted",
                      count: trashCount,
                      icon: Trash2,
                      active: pageFilter === "trash",
                      action: selectTrash,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.label}
                        onClick={item.action}
                        className={`mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition ${
                          item.active
                            ? "bg-sky-50 font-semibold text-sky-700"
                            : "text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Icon size={16} />
                          {item.label}
                        </span>

                        <span>{item.count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* FOLDERS */}

                <div className="border-b border-slate-100 p-4">

                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Folders
                    </p>

                    <button
                      onClick={() => setShowFolderForm(!showFolderForm)}
                      title="Add folder"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                    >
                      <FolderPlus size={15} />
                    </button>
                  </div>

                  {showFolderForm && (
                    <div className="mb-3 rounded-xl bg-slate-50 p-2">
                      <input
                        value={folderInput}
                        onChange={(event) =>
                          setFolderInput(event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") addFolder();
                        }}
                        placeholder="Folder name..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-sky-400"
                      />

                      <div className="mt-2 flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setShowFolderForm(false);
                            setFolderInput("");
                          }}
                          className="px-2 py-1 text-[10px] text-slate-400"
                        >
                          Cancel
                        </button>

                        <button
                          onClick={addFolder}
                          className="rounded-lg bg-sky-500 px-3 py-1.5 text-[10px] font-semibold text-white"
                        >
                          Add Folder
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="max-h-40 space-y-1 overflow-y-auto">
                    <button
                      onClick={() => {
                        setSelectedFolder("All Folders");
                        setPageFilter("all");
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs ${
                        selectedFolder === "All Folders"
                          ? "bg-sky-50 font-semibold text-sky-700"
                          : "text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <FolderOpen size={15} />
                        All Folders
                      </span>

                      <span>{activeNotes.length}</span>
                    </button>

                    {folders.map((folder) => {
                      const count = activeNotes.filter(
                        (note) => note.folder === folder
                      ).length;

                      return (
                        <button
                          key={folder}
                          onClick={() => {
                            setSelectedFolder(folder);
                            setPageFilter("all");
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs ${
                            selectedFolder === folder
                              ? "bg-sky-50 font-semibold text-sky-700"
                              : "text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <FolderOpen size={14} />
                            {folder}
                          </span>

                          <span className="text-[10px] text-slate-400">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CATEGORIES */}

                <div className="border-b border-slate-100 p-4">

                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                      Categories
                    </p>

                    <Tag size={13} className="text-slate-400" />
                  </div>

                  <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                    <button
                      onClick={() => {
                        setSelectedCategory("All Notes");
                        setPageFilter("all");
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs ${
                        selectedCategory === "All Notes"
                          ? "bg-sky-50 font-semibold text-sky-700"
                          : "text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      All Categories
                    </button>

                    {categories.map((category) => {
                      const count = activeNotes.filter(
                        (note) => note.category === category
                      ).length;

                      return (
                        <button
                          key={category}
                          onClick={() => {
                            setSelectedCategory(category);
                            setPageFilter("all");
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs ${
                            selectedCategory === category
                              ? "bg-sky-50 font-semibold text-sky-700"
                              : "text-slate-500 hover:bg-slate-50"
                          }`}
                        >
                          <span>{category}</span>

                          <span className="text-[10px] text-slate-400">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TAG FILTER */}

                <div className="p-4">

                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                    Tags
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSelectedTag("All Tags");
                        setPageFilter("all");
                      }}
                      className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${
                        selectedTag === "All Tags"
                          ? "bg-sky-500 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      All
                    </button>

                    {allTags.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setSelectedTag(tag);
                          setPageFilter("all");
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-[10px] font-medium ${
                          selectedTag === tag
                            ? "bg-sky-500 text-white"
                            : "bg-slate-100 text-slate-500 hover:bg-sky-50 hover:text-sky-600"
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  {allTags.length === 0 && (
                    <p className="text-[10px] text-slate-400">
                      Tags will appear here when you add them.
                    </p>
                  )}
                </div>
              </aside>

              {/* EDITOR AREA */}

              <section
                className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white ${
                  mobileListOpen || !activeNote
                    ? "hidden lg:block"
                    : "block"
                }`}
              >

                {activeNote ? (
                  <div className="flex min-h-[700px] flex-col">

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
                          onClick={() => toggleArchive(activeNote.id)}
                          title="Archive note"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-sky-600"
                        >
                          <Archive size={17} />
                        </button>

                        <div className="relative">
                          <button
                            onClick={() =>
                              setMenuId(
                                menuId === activeNote.id
                                  ? null
                                  : activeNote.id
                              )
                            }
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                          >
                            <MoreHorizontal size={18} />
                          </button>

                          {menuId === activeNote.id && (
                            <div className="absolute right-0 top-10 z-30 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                              <button
                                onClick={() => duplicateNote(activeNote)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                              >
                                <Copy size={14} />
                                Duplicate Note
                              </button>

                              <button
                                onClick={() => exportNote(activeNote, "txt")}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                              >
                                <Download size={14} />
                                Export TXT
                              </button>

                              <button
                                onClick={() => exportNote(activeNote, "html")}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                              >
                                <FileCode2 size={14} />
                                Export HTML
                              </button>

                              <div className="my-1 border-t border-slate-100" />

                              <button
                                onClick={() => moveToTrash(activeNote.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-500 hover:bg-rose-50"
                              >
                                <Trash2 size={14} />
                                Move to Trash
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* NOTE TITLE AND DETAILS */}

                    <div className="space-y-5 border-b border-slate-100 p-5 md:p-6">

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

                      <div className="flex flex-wrap items-center gap-3">

                        <div className="flex items-center gap-2">
                          <Tag size={14} className="text-slate-400" />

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
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <FolderOpen size={14} className="text-slate-400" />

                          <select
                            value={activeNote.folder}
                            onChange={(event) =>
                              updateActiveNote(
                                "folder",
                                event.target.value
                              )
                            }
                            className="max-w-[150px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-50"
                          >
                            {folders.map((folder) => (
                              <option key={folder} value={folder}>
                                {folder}
                              </option>
                            ))}
                          </select>
                        </div>

                        <span className="text-[10px] text-slate-400">
                          Created {formatDate(activeNote.createdAt)}
                        </span>
                      </div>

                      {/* TAG MANAGEMENT */}

                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <Hash size={14} className="text-slate-400" />

                          <span className="text-[11px] font-semibold text-slate-500">
                            Note Tags
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                          {activeNote.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[10px] font-medium text-sky-600"
                            >
                              #{tag}

                              <button
                                onClick={() => removeTag(tag)}
                                className="rounded-full hover:text-rose-500"
                                title={`Remove ${tag}`}
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}

                          <div className="flex items-center gap-1">
                            <input
                              value={tagInput}
                              onChange={(event) =>
                                setTagInput(event.target.value)
                              }
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  addTag();
                                }
                              }}
                              placeholder="Add tag..."
                              className="w-24 rounded-lg border border-dashed border-slate-200 px-2.5 py-1.5 text-[10px] outline-none focus:border-sky-400"
                            />

                            <button
                              onClick={addTag}
                              className="rounded-lg bg-slate-100 p-1.5 text-slate-500 hover:bg-sky-50 hover:text-sky-600"
                              title="Add tag"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* NOTE STATUS */}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">

                        <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <Clock3 size={12} />
                            Updated {formatRelativeDate(activeNote.updatedAt)}
                          </span>

                          {activeNote.pinned && (
                            <span className="flex items-center gap-1 text-sky-600">
                              <Pin size={12} />
                              Pinned
                            </span>
                          )}

                          {activeNote.favorite && (
                            <span className="flex items-center gap-1 text-amber-500">
                              <Star size={12} fill="currentColor" />
                              Favorite
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-500">
                          <CheckCircle2 size={13} />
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

                    {/* NOTE INSIGHTS */}

                    <div className="grid grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-4">

                      {[
                        {
                          label: "Words",
                          value: wordCount,
                          icon: Type,
                        },
                        {
                          label: "Characters",
                          value: characterCount,
                          icon: AlignLeft,
                        },
                        {
                          label: "Reading Time",
                          value: `${readingTime} min`,
                          icon: Clock3,
                        },
                        {
                          label: "Tags",
                          value: activeNote.tags.length,
                          icon: Hash,
                        },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div
                            key={item.label}
                            className="rounded-xl border border-slate-100 bg-white p-3"
                          >
                            <div className="flex items-center gap-2 text-slate-400">
                              <Icon size={14} />
                              <span className="text-[10px]">
                                {item.label}
                              </span>
                            </div>

                            <p className="mt-2 text-sm font-bold text-slate-700">
                              {item.value}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* EDITOR FOOTER */}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3">

                      <p className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                        {saveStatus === "saving"
                          ? "Saving changes..."
                          : "Changes saved automatically"}
                      </p>

                      <button
                        onClick={() => exportNote(activeNote, "txt")}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-semibold text-sky-600 transition hover:bg-sky-50"
                      >
                        <Download size={13} />
                        Export Note
                      </button>
                    </div>
                  </div>
                ) : (

                  /* EMPTY STATE */

                  <div className="flex min-h-[700px] flex-col items-center justify-center px-6 py-12 text-center">

                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-sky-50 text-sky-500">
                      {pageFilter === "trash" ? (
                        <Trash2 size={36} strokeWidth={1.5} />
                      ) : pageFilter === "archived" ? (
                        <Archive size={36} strokeWidth={1.5} />
                      ) : (
                        <NotebookPen size={36} strokeWidth={1.5} />
                      )}
                    </div>

                    <h2 className="mt-6 text-xl font-bold text-slate-800">
                      {filteredNotes.length === 0
                        ? pageFilter === "trash"
                          ? "Your trash is empty."
                          : pageFilter === "archived"
                            ? "No archived notes."
                            : "Your notes, your knowledge."
                        : "Select a note to get started."}
                    </h2>

                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                      {pageFilter === "trash"
                        ? "Deleted notes will appear here. You can restore them or permanently delete them."
                        : "Select an existing note or create a new one to start documenting your ideas, learning, and internship journey."}
                    </p>

                    {pageFilter === "trash" && trashCount > 0 ? (
                      <button
                        onClick={emptyTrash}
                        className="mt-6 flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
                      >
                        <Trash2 size={16} />
                        Empty Trash
                      </button>
                    ) : pageFilter !== "archived" ? (
                      <button
                        onClick={createNote}
                        className="mt-6 flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                      >
                        <Plus size={17} />
                        Create New Note
                      </button>
                    ) : null}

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

            {/* NOTE LIST AND SORTING */}

            <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-4">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {currentTitle}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {filteredNotes.length} notes available
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">

                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                    <SlidersHorizontal size={13} className="text-slate-400" />

                    <select
                      value={sortMode}
                      onChange={(event) =>
                        setSortMode(event.target.value as SortMode)
                      }
                      className="bg-transparent text-[11px] text-slate-600 outline-none"
                    >
                      <option value="updated-desc">Recently Updated</option>
                      <option value="updated-asc">Oldest Updated</option>
                      <option value="created-desc">Newest Created</option>
                      <option value="created-asc">Oldest Created</option>
                      <option value="title-asc">Title A - Z</option>
                      <option value="title-desc">Title Z - A</option>
                    </select>
                  </div>

                  <div className="flex rounded-lg border border-slate-200 p-1">
                    <button
                      onClick={() => setViewMode("grid")}
                      className={`rounded-md p-1.5 ${
                        viewMode === "grid"
                          ? "bg-sky-50 text-sky-600"
                          : "text-slate-400"
                      }`}
                      title="Grid view"
                    >
                      <Grid2X2 size={15} />
                    </button>

                    <button
                      onClick={() => setViewMode("list")}
                      className={`rounded-md p-1.5 ${
                        viewMode === "list"
                          ? "bg-sky-50 text-sky-600"
                          : "text-slate-400"
                      }`}
                      title="List view"
                    >
                      <List size={15} />
                    </button>
                  </div>

                  <button
                    onClick={resetFilters}
                    className="rounded-lg px-3 py-2 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>

              {/* NOTES COLLECTION */}

              <div
                className={`mt-5 ${
                  viewMode === "grid"
                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                    : "space-y-2"
                }`}
              >

                {filteredNotes.length === 0 ? (
                  <div className="col-span-full rounded-xl border border-dashed border-slate-200 py-10 text-center">
                    <SearchX
                      size={28}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm font-semibold text-slate-600">
                      No notes found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filters.
                    </p>
                  </div>
                ) : (
                  filteredNotes.map((note) => (
                    <div
                      key={note.id}
                      className={`group relative rounded-xl border p-4 transition ${
                        activeId === note.id
                          ? "border-sky-300 bg-sky-50/50"
                          : "border-slate-100 bg-white hover:border-sky-200 hover:shadow-sm"
                      } ${
                        viewMode === "list"
                          ? "flex flex-wrap items-center gap-4"
                          : ""
                      }`}
                    >

                      <button
                        onClick={() => {
                          setActiveId(note.id);
                          setMobileListOpen(false);
                          setMenuId(null);
                        }}
                        className={`min-w-0 text-left ${
                          viewMode === "list" ? "flex-1" : "w-full"
                        }`}
                      >

                        <div className="mb-3 flex items-start justify-between gap-2">

                          <span
                            className={`rounded-md px-2 py-1 text-[9px] font-semibold ${
                              categoryColors[note.category] ||
                              "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {note.category}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {note.pinned && (
                              <Pin
                                size={13}
                                className="text-sky-500"
                              />
                            )}

                            {note.favorite && (
                              <Star
                                size={14}
                                className="fill-amber-400 text-amber-400"
                              />
                            )}
                          </div>
                        </div>

                        <h3 className="line-clamp-1 text-sm font-bold text-slate-700">
                          {note.title || "Untitled Note"}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">
                          {getPreview(note.content)}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {note.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-slate-100 px-2 py-1 text-[9px] text-slate-500"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <span className="flex items-center gap-1 text-[10px] text-slate-400">
                            <Clock3 size={11} />
                            {formatRelativeDate(note.updatedAt)}
                          </span>

                          <span className="text-[10px] text-slate-400">
                            {note.folder}
                          </span>
                        </div>
                      </button>

                      {/* ITEM MENU */}

                      <div className="relative shrink-0">
                        <button
                          onClick={() =>
                            setMenuId(
                              menuId === note.id ? null : note.id
                            )
                          }
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <MoreVertical size={16} />
                        </button>

                        {menuId === note.id && (
                          <div className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">

                            {note.deletedAt ? (
                              <>
                                <button
                                  onClick={() => {
                                    restoreNote(note.id);
                                    setMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-emerald-600 hover:bg-emerald-50"
                                >
                                  <RotateCcw size={14} />
                                  Restore Note
                                </button>

                                <button
                                  onClick={() => permanentlyDelete(note.id)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-500 hover:bg-rose-50"
                                >
                                  <Trash size={14} />
                                  Delete Permanently
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    setActiveId(note.id);
                                    setMobileListOpen(false);
                                    setMenuId(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                                >
                                  <Pencil size={14} />
                                  Edit Note
                                </button>

                                <button
                                  onClick={() => duplicateNote(note)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                                >
                                  <Copy size={14} />
                                  Duplicate
                                </button>

                                <button
                                  onClick={() => toggleFavorite(note.id)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                                >
                                  <Star size={14} />
                                  {note.favorite
                                    ? "Remove Favorite"
                                    : "Add Favorite"}
                                </button>

                                <button
                                  onClick={() => toggleArchive(note.id)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
                                >
                                  <Archive size={14} />
                                  {note.archived
                                    ? "Unarchive"
                                    : "Archive"}
                                </button>

                                <div className="my-1 border-t border-slate-100" />

                                <button
                                  onClick={() => moveToTrash(note.id)}
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-500 hover:bg-rose-50"
                                >
                                  <Trash2 size={14} />
                                  Move to Trash
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* FOOTER */}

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

      {/* ==================================================
          TEMPLATES MODAL
      ================================================== */}

      {showTemplates && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowTemplates(false);
            }
          }}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">

            <div className="mb-6 flex items-start justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-sky-600">
                  <Sparkles size={15} />
                  NOTE TEMPLATES
                </div>

                <h2 className="text-xl font-bold text-slate-800">
                  Start with a template
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Choose a template and customize it with your own content.
                </p>
              </div>

              <button
                onClick={() => setShowTemplates(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {templates.map((template) => {
                const Icon = template.icon;

                return (
                  <button
                    key={template.name}
                    onClick={() => createFromTemplate(template)}
                    className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-sky-300 hover:bg-sky-50/50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                      <Icon size={19} />
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-slate-800">
                      {template.name}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {template.description}
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[10px] font-medium text-sky-600">
                        {template.category}
                      </span>

                      <span className="flex items-center gap-1 text-[10px] font-semibold text-sky-600">
                        Use Template
                        <ChevronRight size={13} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowTemplates(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
