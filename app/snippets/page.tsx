
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Code2,
  Plus,
  Search,
  Copy,
  Pencil,
  Trash2,
  X,
  Check,
  Star,
  StarOff,
  Terminal,
  Hash,
  Clock3,
  Layers,
  FileCode2,
  Filter,
  ChevronDown,
  Braces,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

type Snippet = {
  id: string;
  title: string;
  description: string;
  language: string;
  code: string;
  tags: string[];
  favorite: boolean;
  createdAt: string;
};

const STORAGE_KEY = "internnotes-code-snippets";

const languages = [
  "PHP",
  "JavaScript",
  "TypeScript",
  "Python",
  "SQL",
  "HTML",
  "CSS",
  "Java",
  "C++",
  "JSON",
  "Bash",
  "Other",
];

const initialSnippets: Snippet[] = [
  {
    id: "1",
    title: "Database Connection",
    description: "Basic PHP database connection using MySQLi.",
    language: "PHP",
    code: `<?php

$host = "localhost";
$user = "root";
$password = "";
$database = "webku";

$conn = mysqli_connect(
    $host,
    $user,
    $password,
    $database
);

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

?>`,
    tags: ["Database", "Backend"],
    favorite: true,
    createdAt: "2026-12-10",
  },
  {
    id: "2",
    title: "Fetch API",
    description: "Simple example of fetching data from an API.",
    language: "JavaScript",
    code: `async function getData() {
  try {
    const response = await fetch("/api/data");

    if (!response.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await response.json();

    console.log(data);
  } catch (error) {
    console.error(error);
  }
}`,
    tags: ["API", "JavaScript"],
    favorite: false,
    createdAt: "2026-12-11",
  },
  {
    id: "3",
    title: "SQL Select Query",
    description: "Retrieve records from a database table.",
    language: "SQL",
    code: `SELECT
    id,
    nama,
    email
FROM users
WHERE status = 'active'
ORDER BY nama ASC;`,
    tags: ["SQL", "Database"],
    favorite: true,
    createdAt: "2026-12-12",
  },
];

const emptyForm = {
  title: "",
  description: "",
  language: "PHP",
  code: "",
  tags: "",
  favorite: false,
};

function formatDate(date: string) {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getLanguageColor(language: string) {
  const colors: Record<string, string> = {
    PHP: "bg-indigo-50 text-indigo-600",
    JavaScript: "bg-amber-50 text-amber-700",
    TypeScript: "bg-blue-50 text-blue-600",
    Python: "bg-yellow-50 text-yellow-700",
    SQL: "bg-sky-50 text-sky-600",
    HTML: "bg-orange-50 text-orange-600",
    CSS: "bg-purple-50 text-purple-600",
    Java: "bg-red-50 text-red-600",
    "C++": "bg-cyan-50 text-cyan-700",
    JSON: "bg-slate-100 text-slate-600",
    Bash: "bg-emerald-50 text-emerald-700",
    Other: "bg-gray-100 text-gray-600",
  };

  return colors[language] || colors.Other;
}

export default function SnippetsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("All");
  const [favoriteOnly, setFavoriteOnly] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setSnippets(Array.isArray(parsed) ? parsed : initialSnippets);
      } catch {
        setSnippets(initialSnippets);
      }
    } else {
      setSnippets(initialSnippets);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
    }
  }, [snippets, loaded]);

  const filteredSnippets = useMemo(() => {
    return snippets.filter((snippet) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        snippet.title.toLowerCase().includes(keyword) ||
        snippet.description.toLowerCase().includes(keyword) ||
        snippet.language.toLowerCase().includes(keyword) ||
        snippet.code.toLowerCase().includes(keyword) ||
        snippet.tags.some((tag) => tag.toLowerCase().includes(keyword));

      const matchesLanguage =
        languageFilter === "All" ||
        snippet.language === languageFilter;

      const matchesFavorite =
        !favoriteOnly || snippet.favorite;

      return matchesSearch && matchesLanguage && matchesFavorite;
    });
  }, [snippets, search, languageFilter, favoriteOnly]);

  const favoriteCount = snippets.filter((s) => s.favorite).length;

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(snippet: Snippet) {
    setEditingId(snippet.id);

    setForm({
      title: snippet.title,
      description: snippet.description,
      language: snippet.language,
      code: snippet.code,
      tags: snippet.tags.join(", "),
      favorite: snippet.favorite,
    });

    setShowModal(true);
  }

  function saveSnippet() {
    if (!form.title.trim()) {
      alert("Snippet title wajib diisi.");
      return;
    }

    if (!form.code.trim()) {
      alert("Code snippet wajib diisi.");
      return;
    }

    const snippet: Snippet = {
      id: editingId || crypto.randomUUID(),
      title: form.title.trim(),
      description: form.description.trim(),
      language: form.language,
      code: form.code,
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      favorite: form.favorite,
      createdAt:
        snippets.find((s) => s.id === editingId)?.createdAt ||
        new Date().toISOString().slice(0, 10),
    };

    if (editingId) {
      setSnippets((prev) =>
        prev.map((s) => (s.id === editingId ? snippet : s))
      );
    } else {
      setSnippets((prev) => [snippet, ...prev]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function deleteSnippet(id: string) {
    if (confirm("Yakin ingin menghapus snippet ini?")) {
      setSnippets((prev) => prev.filter((s) => s.id !== id));
    }
  }

  function toggleFavorite(id: string) {
    setSnippets((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, favorite: !s.favorite } : s
      )
    );
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      alert("Code berhasil disalin!");
    } catch {
      alert("Tidak dapat menyalin kode. Periksa izin clipboard browser.");
    }
  }

  if (!loaded) {
    return <div className="p-8 text-slate-500">Loading snippets...</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* SIDEBAR */}
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* MAIN */}
      <div className="min-w-0 flex-1">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={() => {
            window.dispatchEvent(
              new Event("internnotes-create-note")
            );
          }}
        />

        <main className="min-h-screen bg-[#f8fafc] px-5 py-8 md:px-9">

          {/* PAGE HEADER */}
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <Code2 size={16} />
                Workspace
                <span>/</span>
                Snippets
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-800">
                Code Snippets
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Save, organize, and reuse your favorite code snippets.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
            >
              <Plus size={18} />
              New Snippet
            </button>
          </div>

          {/* STATISTICS */}
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="inline-flex rounded-xl bg-sky-50 p-3 text-sky-600">
                <Code2 size={20} />
              </div>
              <p className="mt-5 text-2xl font-bold text-slate-800">
                {snippets.length}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Total Snippets
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="inline-flex rounded-xl bg-amber-50 p-3 text-amber-600">
                <Star size={20} />
              </div>
              <p className="mt-5 text-2xl font-bold text-slate-800">
                {favoriteCount}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Favorites
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm col-span-2 lg:col-span-1">
              <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Layers size={20} />
              </div>
              <p className="mt-5 text-2xl font-bold text-slate-800">
                {new Set(snippets.map((s) => s.language)).size}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Programming Languages
              </p>
            </div>
          </div>

          {/* SNIPPET LIBRARY */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Snippet Library
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Your personal collection of reusable code.
                </p>
              </div>

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search snippets..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-sky-400 sm:w-64"
                />
              </div>
            </div>

            {/* FILTERS */}
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Filter size={15} />
                Filter:
              </div>

              <select
                value={languageFilter}
                onChange={(e) => setLanguageFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 outline-none focus:border-sky-400"
              >
                <option value="All">All Languages</option>
                {languages.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setFavoriteOnly(!favoriteOnly)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  favoriteOnly
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                <Star size={14} />
                Favorites only
              </button>
            </div>

            {/* SNIPPET CARDS */}
            {filteredSnippets.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-16 text-center">
                <FileCode2
                  size={36}
                  className="mx-auto mb-3 text-slate-300"
                />
                <h3 className="font-semibold text-slate-700">
                  No snippets found
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Try another search or create a new snippet.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 xl:grid-cols-2">
                {filteredSnippets.map((snippet) => (
                  <div
                    key={snippet.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-sky-200 hover:shadow-md"
                  >
                    {/* CARD HEADER */}
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                          <Braces size={20} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-slate-800">
                            {snippet.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                            {snippet.description || "No description"}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => toggleFavorite(snippet.id)}
                        className={`shrink-0 rounded-lg p-2 transition ${
                          snippet.favorite
                            ? "bg-amber-50 text-amber-500"
                            : "text-slate-300 hover:bg-amber-50 hover:text-amber-500"
                        }`}
                        title="Toggle favorite"
                      >
                        <Star
                          size={17}
                          fill={snippet.favorite ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    {/* LANGUAGE & TAGS */}
                    <div className="flex flex-wrap items-center gap-2 px-4 py-3">
                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${getLanguageColor(
                          snippet.language
                        )}`}
                      >
                        {snippet.language}
                      </span>

                      {snippet.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-500"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* CODE PREVIEW */}
                    <div className="mx-4 overflow-hidden rounded-xl bg-[#172033]">
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        </div>

                        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                          {snippet.language}
                        </span>
                      </div>

                      <pre className="max-h-64 overflow-auto p-4 text-xs leading-6 text-slate-200">
                        <code>{snippet.code}</code>
                      </pre>
                    </div>

                    {/* CARD FOOTER */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock3 size={14} />
                        {formatDate(snippet.createdAt)}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => copyCode(snippet.code)}
                          className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-600 transition hover:bg-sky-100"
                        >
                          <Copy size={14} />
                          Copy
                        </button>

                        <button
                          onClick={() => openEditModal(snippet)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Edit snippet"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => deleteSnippet(snippet.id)}
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                          title="Delete snippet"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Snippet" : "Create Snippet"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Save your reusable code for future projects.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">

              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Snippet Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Example: Database Connection"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What does this code do?"
                  rows={2}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
              </div>

              {/* LANGUAGE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Programming Language
                </label>
                <select
                  value={form.language}
                  onChange={(e) =>
                    setForm({ ...form, language: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                >
                  {languages.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
              </div>

              {/* CODE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Code *
                </label>
                <textarea
                  value={form.code}
                  onChange={(e) =>
                    setForm({ ...form, code: e.target.value })
                  }
                  placeholder="Paste your code here..."
                  rows={10}
                  spellCheck={false}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-[#172033] px-4 py-4 font-mono text-xs leading-6 text-slate-100 outline-none focus:border-sky-400"
                />
              </div>

              {/* TAGS */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tags
                </label>
                <input
                  value={form.tags}
                  onChange={(e) =>
                    setForm({ ...form, tags: e.target.value })
                  }
                  placeholder="Database, Backend, API"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Separate tags with commas.
                </p>
              </div>

              {/* FAVORITE */}
              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-amber-50/70 p-3">
                <input
                  type="checkbox"
                  checked={form.favorite}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      favorite: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-amber-500"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    Add to Favorites
                  </p>
                  <p className="text-xs text-slate-400">
                    Keep this snippet in your favorite collection.
                  </p>
                </div>
              </label>
            </div>

            {/* MODAL FOOTER */}
            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={saveSnippet}
                className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-600"
              >
                <Check size={17} />
                {editingId ? "Save Changes" : "Save Snippet"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
