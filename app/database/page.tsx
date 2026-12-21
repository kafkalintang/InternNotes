
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Copy,
  Check,
  Table2,
  Code2,
  FolderKanban,
  Tag,
  CalendarDays,
  Filter,
  Layers3,
  HardDrive,
  FileCode2,
  Eye,
} from "lucide-react";

type DatabaseType =
  | "MySQL"
  | "PostgreSQL"
  | "MongoDB"
  | "SQLite"
  | "SQL Server"
  | "Other";

type DatabaseNote = {
  id: string;
  title: string;
  databaseName: string;
  databaseType: DatabaseType;
  tableName: string;
  category: string;
  description: string;
  query: string;
  tags: string[];
  createdAt: string;
};

const STORAGE_KEY = "internnotes-database-notes";

const initialNotes: DatabaseNote[] = [
  {
    id: "DB-001",
    title: "Koneksi Database MySQL",
    databaseName: "webku",
    databaseType: "MySQL",
    tableName: "login",
    category: "Connection",
    description:
      "Contoh koneksi PHP menggunakan mysqli untuk menghubungkan aplikasi dengan database MySQL.",
    query: `<?php
$koneksi = mysqli_connect(
    "localhost",
    "root",
    "",
    "webku"
);

if (!$koneksi) {
    die("Koneksi gagal: " . mysqli_connect_error());
}
?>`,
    tags: ["PHP", "MySQL", "Connection"],
    createdAt: "2026-12-18",
  },
  {
    id: "DB-002",
    title: "Mengambil Data Pengguna",
    databaseName: "webku",
    databaseType: "MySQL",
    tableName: "login",
    category: "Query",
    description:
      "Mengambil seluruh data pengguna dari tabel login berdasarkan username.",
    query: `SELECT
    id_user,
    username,
    role
FROM login
WHERE username = 'admin';`,
    tags: ["SELECT", "User", "MySQL"],
    createdAt: "2026-12-19",
  },
  {
    id: "DB-003",
    title: "Struktur Tabel Catatan",
    databaseName: "internnotes",
    databaseType: "MySQL",
    tableName: "notes",
    category: "Table Structure",
    description:
      "Struktur tabel untuk menyimpan catatan pengguna.",
    query: `CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
    tags: ["CREATE TABLE", "Notes"],
    createdAt: "2026-12-20",
  },
];

const emptyForm = {
  title: "",
  databaseName: "",
  databaseType: "MySQL" as DatabaseType,
  tableName: "",
  category: "Query",
  description: "",
  query: "",
  tags: "",
};

const databaseColors: Record<DatabaseType, string> = {
  MySQL: "bg-blue-50 text-blue-600",
  PostgreSQL: "bg-indigo-50 text-indigo-600",
  MongoDB: "bg-emerald-50 text-emerald-600",
  SQLite: "bg-violet-50 text-violet-600",
  "SQL Server": "bg-rose-50 text-rose-600",
  Other: "bg-slate-100 text-slate-600",
};

export default function DatabasePage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notes, setNotes] = useState<DatabaseNote[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<DatabaseNote | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch {
        setNotes(initialNotes);
      }
    } else {
      setNotes(initialNotes);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialNotes));
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes, loaded]);

  const filteredNotes = useMemo(() => {
    const keyword = search.toLowerCase();

    return notes.filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(keyword) ||
        note.databaseName.toLowerCase().includes(keyword) ||
        note.tableName.toLowerCase().includes(keyword) ||
        note.description.toLowerCase().includes(keyword) ||
        note.query.toLowerCase().includes(keyword) ||
        note.tags.some((tag) => tag.toLowerCase().includes(keyword));

      const matchesType =
        typeFilter === "All" || note.databaseType === typeFilter;

      const matchesCategory =
        categoryFilter === "All" || note.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [notes, search, typeFilter, categoryFilter]);

  const totalDatabases = new Set(
    notes.map((note) => note.databaseName.toLowerCase())
  ).size;

  const totalTables = new Set(
    notes
      .map((note) => note.tableName.trim().toLowerCase())
      .filter(Boolean)
  ).size;

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (note: DatabaseNote) => {
    setEditingId(note.id);
    setForm({
      title: note.title,
      databaseName: note.databaseName,
      databaseType: note.databaseType,
      tableName: note.tableName,
      category: note.category,
      description: note.description,
      query: note.query,
      tags: note.tags.join(", "),
    });
    setSelectedNote(null);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.databaseName.trim() ||
      !form.query.trim()
    ) {
      return;
    }

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (editingId) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingId
            ? {
                ...note,
                ...form,
                tags,
              }
            : note
        )
      );
    } else {
      const newNote: DatabaseNote = {
        id: `DB-${String(Date.now()).slice(-6)}`,
        ...form,
        tags,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setNotes((current) => [newNote, ...current]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Yakin ingin menghapus database note ini?")) return;

    setNotes((current) => current.filter((note) => note.id !== id));
    setSelectedNote(null);
  };

  const copyQuery = async (note: DatabaseNote) => {
    try {
      await navigator.clipboard.writeText(note.query);
      setCopiedId(note.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      window.alert("Gagal menyalin query. Silakan salin secara manual.");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={() => {
            window.dispatchEvent(new Event("internnotes-create-note"));
          }}
        />

        <main className="mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-6 lg:px-8">
          {/* HEADER */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <span>Workspace</span>
                <span>/</span>
                <span className="text-sky-600">Database Notes</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Database Notes
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Simpan struktur database, query SQL, dan dokumentasi teknis.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
            >
              <Plus size={18} />
              Add Database Note
            </button>
          </div>

          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Notes",
                value: notes.length,
                icon: Database,
                color: "bg-sky-50 text-sky-600",
              },
              {
                label: "Databases",
                value: totalDatabases,
                icon: HardDrive,
                color: "bg-indigo-50 text-indigo-600",
              },
              {
                label: "Tables",
                value: totalTables,
                icon: Table2,
                color: "bg-emerald-50 text-emerald-600",
              },
              {
                label: "Query Snippets",
                value: notes.filter((note) => note.query.trim()).length,
                icon: Code2,
                color: "bg-violet-50 text-violet-600",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-500">{stat.label}</p>
                      <h2 className="mt-2 text-3xl font-bold text-slate-800">
                        {stat.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* FILTER */}
          <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari database, tabel, query, atau tag..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className={`${inputClass} lg:w-48`}
              >
                <option value="All">All Database Types</option>
                <option value="MySQL">MySQL</option>
                <option value="PostgreSQL">PostgreSQL</option>
                <option value="MongoDB">MongoDB</option>
                <option value="SQLite">SQLite</option>
                <option value="SQL Server">SQL Server</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} lg:w-48`}
              >
                <option value="All">All Categories</option>
                <option value="Connection">Connection</option>
                <option value="Query">Query</option>
                <option value="Table Structure">Table Structure</option>
                <option value="Relationship">Relationship</option>
                <option value="Documentation">Documentation</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </section>

          {/* NOTES */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Saved Database Notes
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {filteredNotes.length} catatan ditemukan
                </p>
              </div>
            </div>

            {filteredNotes.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
                <Database className="mx-auto mb-4 text-slate-300" size={30} />
                <h3 className="font-semibold text-slate-700">
                  Belum ada database note
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Tambahkan catatan atau ubah filter pencarian.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredNotes.map((note) => (
                  <article
                    key={note.id}
                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="p-5">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <Database size={22} />
                        </div>

                        <span
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${databaseColors[note.databaseType]}`}
                        >
                          {note.databaseType}
                        </span>
                      </div>

                      <p className="mb-1 text-xs font-semibold text-sky-600">
                        {note.id}
                      </p>

                      <h3 className="line-clamp-1 font-bold text-slate-800">
                        {note.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                        {note.description || "Tidak ada deskripsi."}
                      </p>

                      <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <HardDrive size={14} className="text-sky-500" />
                          <span className="font-medium">Database:</span>
                          {note.databaseName}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Table2 size={14} className="text-sky-500" />
                          <span className="font-medium">Table:</span>
                          {note.tableName || "-"}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Layers3 size={14} className="text-sky-500" />
                          <span className="font-medium">Category:</span>
                          {note.category}
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {note.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-sky-50 px-2 py-1 text-[11px] font-medium text-sky-600"
                          >
                            #{tag}
                          </span>
                        ))}

                        {note.tags.length > 3 && (
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-500">
                            +{note.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* QUERY PREVIEW */}
                    <div className="border-t border-slate-100 bg-slate-950 p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                          <FileCode2 size={14} />
                          Query Preview
                        </div>

                        <button
                          onClick={() => copyQuery(note)}
                          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
                        >
                          {copiedId === note.id ? (
                            <>
                              <Check size={13} />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="max-h-28 overflow-hidden whitespace-pre-wrap break-all font-mono text-xs leading-5 text-sky-200">
                        {note.query}
                      </pre>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <CalendarDays size={13} />
                        {note.createdAt}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSelectedNote(note)}
                          title="View details"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => openEditModal(note)}
                          title="Edit note"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(note.id)}
                          title="Delete note"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Database Note" : "Add Database Note"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Dokumentasikan informasi database kamu.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Note Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Contoh: Query mengambil data pengguna"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Database Name *
                  </label>
                  <input
                    required
                    value={form.databaseName}
                    onChange={(e) =>
                      setForm({ ...form, databaseName: e.target.value })
                    }
                    placeholder="Contoh: webku"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Database Type
                  </label>
                  <select
                    value={form.databaseType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        databaseType: e.target.value as DatabaseType,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="MySQL">MySQL</option>
                    <option value="PostgreSQL">PostgreSQL</option>
                    <option value="MongoDB">MongoDB</option>
                    <option value="SQLite">SQLite</option>
                    <option value="SQL Server">SQL Server</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Table Name
                  </label>
                  <input
                    value={form.tableName}
                    onChange={(e) =>
                      setForm({ ...form, tableName: e.target.value })
                    }
                    placeholder="Contoh: users"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="Connection">Connection</option>
                    <option value="Query">Query</option>
                    <option value="Table Structure">Table Structure</option>
                    <option value="Relationship">Relationship</option>
                    <option value="Documentation">Documentation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Jelaskan fungsi atau kegunaan query..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  SQL Query / Code *
                </label>
                <textarea
                  required
                  rows={9}
                  value={form.query}
                  onChange={(e) =>
                    setForm({ ...form, query: e.target.value })
                  }
                  placeholder="SELECT * FROM users;"
                  spellCheck={false}
                  className={`${inputClass} resize-y bg-slate-950 font-mono text-xs leading-6 text-sky-200 placeholder:text-slate-500 focus:border-sky-400`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tags
                </label>
                <input
                  value={form.tags}
                  onChange={(e) =>
                    setForm({ ...form, tags: e.target.value })
                  }
                  placeholder="Contoh: SQL, MySQL, User (pisahkan dengan koma)"
                  className={inputClass}
                />
                <p className="mt-1.5 text-xs text-slate-400">
                  Pisahkan setiap tag menggunakan tanda koma.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600"
                >
                  {editingId ? "Save Changes" : "Save Database Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold text-sky-600">
                  {selectedNote.id}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-800">
                  {selectedNote.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedNote(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Database</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {selectedNote.databaseName}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Type</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {selectedNote.databaseType}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Table</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {selectedNote.tableName || "-"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-slate-700">
                    {selectedNote.category}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-slate-700">
                  Description
                </h3>
                <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {selectedNote.description || "Tidak ada deskripsi."}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-700">
                    Query / Code
                  </h3>
                  <button
                    onClick={() => copyQuery(selectedNote)}
                    className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-600 hover:bg-sky-100"
                  >
                    {copiedId === selectedNote.id ? (
                      <>
                        <Check size={14} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy Query
                      </>
                    )}
                  </button>
                </div>

                <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-5 font-mono text-xs leading-6 text-sky-200">
                  {selectedNote.query}
                </pre>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedNote.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  onClick={() => handleDelete(selectedNote.id)}
                  className="flex items-center gap-2 rounded-xl border border-rose-100 px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

                <button
                  onClick={() => openEditModal(selectedNote)}
                  className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                >
                  <Pencil size={16} />
                  Edit Note
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
