
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  FileText,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Copy,
  Check,
  Eye,
  BookOpen,
  FileCode2,
  Clock3,
  CheckCircle2,
  FolderKanban,
  CalendarDays,
  Tag,
  Filter,
  ArrowUpRight,
  FilePlus2,
} from "lucide-react";

type DocStatus = "Draft" | "In Review" | "Published";

type Documentation = {
  id: string;
  title: string;
  project: string;
  category: string;
  description: string;
  content: string;
  author: string;
  status: DocStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "internnotes-documentation";

const initialDocs: Documentation[] = [
  {
    id: "DOC-001",
    title: "Project Installation Guide",
    project: "InternNotes",
    category: "Installation",
    description:
      "Panduan instalasi dan konfigurasi awal aplikasi InternNotes.",
    content: `# Installation Guide

## Requirements
- Node.js
- npm
- Visual Studio Code

## Installation Steps

1. Clone repository project.
2. Buka folder project melalui terminal.
3. Install dependencies:

\`\`\`bash
npm install
\`\`\`

4. Jalankan development server:

\`\`\`bash
npm run dev
\`\`\`

5. Buka http://localhost:3000.

## Notes
Pastikan versi Node.js sudah sesuai dengan kebutuhan project.`,
    author: "Lintang",
    status: "Published",
    tags: ["Next.js", "Installation", "Setup"],
    createdAt: "2026-12-18",
    updatedAt: "2026-12-20",
  },
  {
    id: "DOC-002",
    title: "Database Documentation",
    project: "WebP4M",
    category: "Technical",
    description:
      "Dokumentasi struktur database dan relasi tabel aplikasi WebP4M.",
    content: `# Database Documentation

## Database
webku

## Main Tables
- login
- pengumuman
- pendaftaran_buku
- penilaian_buku
- penilaian_video_digital

## Notes
Dokumentasikan setiap perubahan struktur tabel agar mudah ditelusuri.`,
    author: "Lintang",
    status: "In Review",
    tags: ["Database", "MySQL", "WebP4M"],
    createdAt: "2026-12-19",
    updatedAt: "2026-12-19",
  },
  {
    id: "DOC-003",
    title: "API Integration Notes",
    project: "InternNotes",
    category: "API",
    description:
      "Catatan integrasi API dan cara mengelola request dari aplikasi.",
    content: `# API Integration Notes

## Fetch API

Contoh mengambil data dari API:

\`\`\`javascript
const response = await fetch("/api/data");
const data = await response.json();

console.log(data);
\`\`\`

## Error Handling
Gunakan try-catch untuk menangani kegagalan request.`,
    author: "Lintang",
    status: "Draft",
    tags: ["API", "JavaScript", "Integration"],
    createdAt: "2026-12-20",
    updatedAt: "2026-12-20",
  },
];

const emptyForm = {
  title: "",
  project: "",
  category: "Technical",
  description: "",
  content: "",
  author: "Lintang",
  status: "Draft" as DocStatus,
  tags: "",
};

const statusStyles: Record<DocStatus, string> = {
  Draft: "bg-slate-100 text-slate-600 border-slate-200",
  "In Review": "bg-amber-50 text-amber-600 border-amber-100",
  Published: "bg-emerald-50 text-emerald-600 border-emerald-100",
};

const categoryStyles: Record<string, string> = {
  Technical: "bg-blue-50 text-blue-600",
  API: "bg-violet-50 text-violet-600",
  Installation: "bg-emerald-50 text-emerald-600",
  "User Guide": "bg-amber-50 text-amber-600",
  "Meeting Notes": "bg-pink-50 text-pink-600",
  Other: "bg-slate-100 text-slate-600",
};

export default function DocumentationPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [docs, setDocs] = useState<Documentation[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<Documentation | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setDocs(JSON.parse(saved));
      } catch {
        setDocs(initialDocs);
      }
    } else {
      setDocs(initialDocs);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialDocs));
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    }
  }, [docs, loaded]);

  const filteredDocs = useMemo(() => {
    const keyword = search.toLowerCase();

    return docs.filter((doc) => {
      const matchesSearch =
        doc.title.toLowerCase().includes(keyword) ||
        doc.project.toLowerCase().includes(keyword) ||
        doc.category.toLowerCase().includes(keyword) ||
        doc.description.toLowerCase().includes(keyword) ||
        doc.content.toLowerCase().includes(keyword) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(keyword));

      const matchesCategory =
        categoryFilter === "All" || doc.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || doc.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [docs, search, categoryFilter, statusFilter]);

  const stats = {
    total: docs.length,
    draft: docs.filter((doc) => doc.status === "Draft").length,
    review: docs.filter((doc) => doc.status === "In Review").length,
    published: docs.filter((doc) => doc.status === "Published").length,
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (doc: Documentation) => {
    setEditingId(doc.id);
    setForm({
      title: doc.title,
      project: doc.project,
      category: doc.category,
      description: doc.description,
      content: doc.content,
      author: doc.author,
      status: doc.status,
      tags: doc.tags.join(", "),
    });
    setSelectedDoc(null);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim() || !form.project.trim()) return;

    const now = new Date().toISOString().slice(0, 10);
    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (editingId) {
      setDocs((current) =>
        current.map((doc) =>
          doc.id === editingId
            ? {
                ...doc,
                ...form,
                tags,
                updatedAt: now,
              }
            : doc
        )
      );
    } else {
      const newDoc: Documentation = {
        id: `DOC-${String(Date.now()).slice(-6)}`,
        ...form,
        tags,
        createdAt: now,
        updatedAt: now,
      };

      setDocs((current) => [newDoc, ...current]);
    }

    setShowModal(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Yakin ingin menghapus dokumentasi ini?")) return;

    setDocs((current) => current.filter((doc) => doc.id !== id));
    setSelectedDoc(null);
  };

  const copyContent = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.alert("Gagal menyalin dokumentasi.");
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
          {/* PAGE HEADER */}
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <span>Workspace</span>
                <span>/</span>
                <span className="text-sky-600">Documentation</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Documentation
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Kelola dokumentasi teknis, panduan, dan catatan project.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
            >
              <Plus size={18} />
              New Documentation
            </button>
          </div>

          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Documents",
                value: stats.total,
                icon: FileText,
                color: "bg-sky-50 text-sky-600",
              },
              {
                label: "Draft",
                value: stats.draft,
                icon: FilePlus2,
                color: "bg-slate-100 text-slate-600",
              },
              {
                label: "In Review",
                value: stats.review,
                icon: Clock3,
                color: "bg-amber-50 text-amber-600",
              },
              {
                label: "Published",
                value: stats.published,
                icon: CheckCircle2,
                color: "bg-emerald-50 text-emerald-600",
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

          {/* FILTERS */}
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
                  placeholder="Cari dokumentasi, project, atau isi dokumen..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} lg:w-48`}
              >
                <option value="All">All Categories</option>
                <option value="Technical">Technical</option>
                <option value="API">API</option>
                <option value="Installation">Installation</option>
                <option value="User Guide">User Guide</option>
                <option value="Meeting Notes">Meeting Notes</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${inputClass} lg:w-44`}
              >
                <option value="All">All Status</option>
                <option value="Draft">Draft</option>
                <option value="In Review">In Review</option>
                <option value="Published">Published</option>
              </select>
            </div>
          </section>

          {/* DOCUMENT LIST */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-800">
                  Your Documents
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {filteredDocs.length} dokumentasi ditemukan
                </p>
              </div>
            </div>

            {filteredDocs.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
                <BookOpen className="mx-auto mb-4 text-slate-300" size={30} />
                <h3 className="font-semibold text-slate-700">
                  Tidak ada dokumentasi ditemukan
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Coba ubah pencarian atau tambahkan dokumentasi baru.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {filteredDocs.map((doc) => (
                  <article
                    key={doc.id}
                    className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                        <FileText size={22} />
                      </div>

                      <span
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[doc.status]}`}
                      >
                        {doc.status}
                      </span>
                    </div>

                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-sky-600">
                        {doc.id}
                      </span>
                      <span className="text-xs text-slate-300">•</span>
                      <span
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold ${categoryStyles[doc.category] || categoryStyles.Other}`}
                      >
                        {doc.category}
                      </span>
                    </div>

                    <h3 className="line-clamp-1 font-bold text-slate-800">
                      {doc.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                      {doc.description || "Tidak ada deskripsi."}
                    </p>

                    <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <FolderKanban size={14} className="text-sky-500" />
                        Project: {doc.project}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <BookOpen size={14} className="text-sky-500" />
                        Author: {doc.author || "-"}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays size={14} className="text-sky-500" />
                        Updated: {doc.updatedAt}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {doc.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-sky-50 px-2 py-1 text-[11px] font-medium text-sky-600"
                        >
                          #{tag}
                        </span>
                      ))}

                      {doc.tags.length > 3 && (
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-500">
                          +{doc.tags.length - 3}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                      <button
                        onClick={() => setSelectedDoc(doc)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-sky-600 transition hover:text-sky-700"
                      >
                        <Eye size={15} />
                        Read Document
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(doc)}
                          title="Edit documentation"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(doc.id)}
                          title="Delete documentation"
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
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Documentation" : "Create Documentation"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Lengkapi informasi dan isi dokumentasi.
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
                  Document Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Contoh: API Integration Guide"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Project *
                  </label>
                  <input
                    required
                    value={form.project}
                    onChange={(e) =>
                      setForm({ ...form, project: e.target.value })
                    }
                    placeholder="Nama project"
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
                    <option value="Technical">Technical</option>
                    <option value="API">API</option>
                    <option value="Installation">Installation</option>
                    <option value="User Guide">User Guide</option>
                    <option value="Meeting Notes">Meeting Notes</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Author
                  </label>
                  <input
                    value={form.author}
                    onChange={(e) =>
                      setForm({ ...form, author: e.target.value })
                    }
                    placeholder="Nama author"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as DocStatus,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="Draft">Draft</option>
                    <option value="In Review">In Review</option>
                    <option value="Published">Published</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Ringkasan isi dokumentasi..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Documentation Content *
                </label>
                <textarea
                  required
                  rows={15}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder={`# Judul Dokumentasi

## Pendahuluan
Tuliskan isi dokumentasi di sini...

## Langkah-langkah
1. Langkah pertama
2. Langkah kedua`}
                  spellCheck={false}
                  className={`${inputClass} resize-y font-mono text-xs leading-6`}
                />
                <p className="mt-2 text-xs text-slate-400">
                  Mendukung teks biasa dan sintaks Markdown. Preview tersedia
                  melalui tombol Read Document.
                </p>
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
                  placeholder="Technical, API, Guide (pisahkan dengan koma)"
                  className={inputClass}
                />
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
                  {editingId ? "Save Changes" : "Create Documentation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT DETAIL / PREVIEW */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-sky-600">
                  {selectedDoc.id} · {selectedDoc.category}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-800">
                  {selectedDoc.title}
                </h2>
                <p className="mt-2 text-xs text-slate-400">
                  {selectedDoc.project} · {selectedDoc.author} · Updated{" "}
                  {selectedDoc.updatedAt}
                </p>
              </div>

              <button
                onClick={() => setSelectedDoc(null)}
                className="ml-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedDoc.status]}`}
                >
                  {selectedDoc.status}
                </span>

                <button
                  onClick={() => copyContent(selectedDoc.content)}
                  className="flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-600 hover:bg-sky-100"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy Content"}
                </button>
              </div>

              {selectedDoc.description && (
                <p className="mb-6 rounded-xl bg-sky-50 p-4 text-sm leading-6 text-sky-800">
                  {selectedDoc.description}
                </p>
              )}

              <div className="rounded-xl border border-slate-100 bg-white p-5">
                <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-slate-700">
                  {selectedDoc.content}
                </pre>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {selectedDoc.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  onClick={() => handleDelete(selectedDoc.id)}
                  className="flex items-center gap-2 rounded-xl border border-rose-100 px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

                <button
                  onClick={() => openEditModal(selectedDoc)}
                  className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                >
                  <Pencil size={16} />
                  Edit Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
