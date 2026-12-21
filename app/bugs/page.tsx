
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Bug,
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  Clock3,
  CircleDot,
  ChevronDown,
  ArrowUpRight,
  CalendarDays,
  Tag,
  FolderKanban,
  RefreshCw,
  ListFilter,
} from "lucide-react";

type BugStatus = "Open" | "In Progress" | "Resolved" | "Closed";
type BugPriority = "Low" | "Medium" | "High" | "Critical";

type BugItem = {
  id: string;
  title: string;
  project: string;
  category: string;
  description: string;
  steps: string;
  expected: string;
  actual: string;
  status: BugStatus;
  priority: BugPriority;
  assignee: string;
  createdAt: string;
};

const STORAGE_KEY = "internnotes-bug-tracker";

const initialBugs: BugItem[] = [
  {
    id: "BUG-001",
    title: "Login gagal meskipun password benar",
    project: "WebP4M",
    category: "Authentication",
    description: "Pengguna tidak dapat masuk ke dashboard.",
    steps: "1. Buka halaman login\n2. Masukkan username dan password\n3. Klik Login",
    expected: "Pengguna berhasil masuk ke dashboard.",
    actual: "Muncul pesan password salah.",
    status: "In Progress",
    priority: "Critical",
    assignee: "Lintang",
    createdAt: "2026-12-18",
  },
  {
    id: "BUG-002",
    title: "Tombol simpan tidak merespons",
    project: "InternNotes",
    category: "UI / Interaction",
    description: "Tombol simpan pada modal catatan tidak bekerja.",
    steps: "1. Buka halaman Notes\n2. Tambahkan catatan\n3. Klik Simpan",
    expected: "Catatan tersimpan.",
    actual: "Tidak ada perubahan pada halaman.",
    status: "Open",
    priority: "High",
    assignee: "Lintang",
    createdAt: "2026-12-19",
  },
  {
    id: "BUG-003",
    title: "Layout tidak responsif pada layar kecil",
    project: "InternNotes",
    category: "Responsive",
    description: "Beberapa komponen keluar dari layar.",
    steps: "1. Buka aplikasi melalui perangkat mobile\n2. Buka halaman Projects",
    expected: "Layout menyesuaikan ukuran layar.",
    actual: "Konten melebar ke samping.",
    status: "Resolved",
    priority: "Medium",
    assignee: "Lintang",
    createdAt: "2026-12-20",
  },
];

const statusStyles: Record<BugStatus, string> = {
  Open: "bg-rose-50 text-rose-600 border-rose-100",
  "In Progress": "bg-amber-50 text-amber-600 border-amber-100",
  Resolved: "bg-emerald-50 text-emerald-600 border-emerald-100",
  Closed: "bg-slate-100 text-slate-500 border-slate-200",
};

const priorityStyles: Record<BugPriority, string> = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-600",
  High: "bg-orange-50 text-orange-600",
  Critical: "bg-rose-50 text-rose-600",
};

const emptyForm = {
  title: "",
  project: "",
  category: "UI / Interaction",
  description: "",
  steps: "",
  expected: "",
  actual: "",
  status: "Open" as BugStatus,
  priority: "Medium" as BugPriority,
  assignee: "",
};

export default function BugsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bugs, setBugs] = useState<BugItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedBug, setSelectedBug] = useState<BugItem | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        setBugs(JSON.parse(saved));
      } catch {
        setBugs(initialBugs);
      }
    } else {
      setBugs(initialBugs);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialBugs));
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bugs));
    }
  }, [bugs, loaded]);

  const filteredBugs = useMemo(() => {
    return bugs.filter((bug) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        bug.title.toLowerCase().includes(keyword) ||
        bug.id.toLowerCase().includes(keyword) ||
        bug.project.toLowerCase().includes(keyword) ||
        bug.category.toLowerCase().includes(keyword) ||
        bug.description.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "All" || bug.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || bug.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [bugs, search, statusFilter, priorityFilter]);

  const stats = {
    total: bugs.length,
    open: bugs.filter((bug) => bug.status === "Open").length,
    progress: bugs.filter((bug) => bug.status === "In Progress").length,
    resolved: bugs.filter(
      (bug) => bug.status === "Resolved" || bug.status === "Closed"
    ).length,
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (bug: BugItem) => {
    setEditingId(bug.id);
    setForm({
      title: bug.title,
      project: bug.project,
      category: bug.category,
      description: bug.description,
      steps: bug.steps,
      expected: bug.expected,
      actual: bug.actual,
      status: bug.status,
      priority: bug.priority,
      assignee: bug.assignee,
    });
    setShowModal(true);
    setSelectedBug(null);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.title.trim() || !form.project.trim()) return;

    if (editingId) {
      setBugs((current) =>
        current.map((bug) =>
          bug.id === editingId ? { ...bug, ...form } : bug
        )
      );
    } else {
      const newBug: BugItem = {
        id: `BUG-${String(Date.now()).slice(-6)}`,
        ...form,
        createdAt: new Date().toISOString().slice(0, 10),
      };

      setBugs((current) => [newBug, ...current]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Yakin ingin menghapus laporan bug ini?")) return;

    setBugs((current) => current.filter((bug) => bug.id !== id));
    setSelectedBug(null);
  };

  const updateStatus = (bug: BugItem, status: BugStatus) => {
    setBugs((current) =>
      current.map((item) =>
        item.id === bug.id ? { ...item, status } : item
      )
    );

    setSelectedBug({ ...bug, status });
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
                <span className="text-sky-600">Bug Tracker</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Bug Tracker
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Catat, pantau, dan kelola masalah pada project kamu.
              </p>
            </div>

            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
            >
              <Plus size={18} />
              Report New Bug
            </button>
          </div>

          {/* STATISTICS */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Total Bugs",
                value: stats.total,
                icon: Bug,
                color: "bg-sky-50 text-sky-600",
              },
              {
                label: "Open Bugs",
                value: stats.open,
                icon: AlertCircle,
                color: "bg-rose-50 text-rose-500",
              },
              {
                label: "In Progress",
                value: stats.progress,
                icon: Clock3,
                color: "bg-amber-50 text-amber-600",
              },
              {
                label: "Resolved",
                value: stats.resolved,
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
                  placeholder="Cari bug berdasarkan judul, ID, project..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <ListFilter
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className={`${inputClass} min-w-40 pl-9`}
                  >
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                <div className="relative">
                  <Filter
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className={`${inputClass} min-w-40 pl-9`}
                  >
                    <option value="All">All Priority</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* BUG LIST */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold text-slate-800">Bug Reports</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Menampilkan {filteredBugs.length} dari {bugs.length} laporan
                </p>
              </div>

              <button
                onClick={() => {
                  setSearch("");
                  setStatusFilter("All");
                  setPriorityFilter("All");
                }}
                className="flex items-center gap-2 self-start rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-slate-50 hover:text-sky-600 sm:self-auto"
              >
                <RefreshCw size={14} />
                Reset Filter
              </button>
            </div>

            {filteredBugs.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                  <Bug size={26} />
                </div>
                <h3 className="font-semibold text-slate-700">
                  Tidak ada bug ditemukan
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Coba ubah kata kunci atau filter pencarian.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredBugs.map((bug) => (
                  <div
                    key={bug.id}
                    className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="flex min-w-0 gap-4">
                      <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                        <Bug size={20} />
                      </div>

                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-sky-600">
                            {bug.id}
                          </span>
                          <span className="text-xs text-slate-300">•</span>
                          <span className="text-xs text-slate-400">
                            {bug.createdAt}
                          </span>
                        </div>

                        <button
                          onClick={() => setSelectedBug(bug)}
                          className="text-left font-semibold text-slate-800 transition hover:text-sky-600"
                        >
                          {bug.title}
                        </button>

                        <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-slate-500">
                          {bug.description}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <FolderKanban size={13} />
                            {bug.project}
                          </span>
                          <span className="flex items-center gap-1">
                            <Tag size={13} />
                            {bug.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <CircleDot size={13} />
                            {bug.assignee || "Unassigned"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <span
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${priorityStyles[bug.priority]}`}
                      >
                        {bug.priority}
                      </span>

                      <span
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[bug.status]}`}
                      >
                        {bug.status}
                      </span>

                      <button
                        onClick={() => setSelectedBug(bug)}
                        title="Lihat detail"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                      >
                        <ArrowUpRight size={16} />
                      </button>

                      <button
                        onClick={() => openEditModal(bug)}
                        title="Edit bug"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(bug.id)}
                        title="Hapus bug"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <p className="text-center text-xs text-slate-400">
            InternNotes Bug Tracker · Your personal developer workspace
          </p>
        </main>
      </div>

      {/* CREATE / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Bug Report" : "Report New Bug"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Lengkapi informasi untuk mendokumentasikan bug.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Bug Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Contoh: Login button tidak berfungsi"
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
                    <option>UI / Interaction</option>
                    <option>Authentication</option>
                    <option>Database</option>
                    <option>API / Backend</option>
                    <option>Performance</option>
                    <option>Responsive</option>
                    <option>Validation</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        priority: e.target.value as BugPriority,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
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
                        status: e.target.value as BugStatus,
                      })
                    }
                    className={inputClass}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Assignee
                </label>
                <input
                  value={form.assignee}
                  onChange={(e) =>
                    setForm({ ...form, assignee: e.target.value })
                  }
                  placeholder="Nama orang yang menangani bug"
                  className={inputClass}
                />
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
                  placeholder="Jelaskan masalah yang ditemukan..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Steps to Reproduce
                </label>
                <textarea
                  rows={3}
                  value={form.steps}
                  onChange={(e) =>
                    setForm({ ...form, steps: e.target.value })
                  }
                  placeholder={"1. Buka halaman...\n2. Klik tombol...\n3. Amati hasilnya..."}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Expected Result
                  </label>
                  <textarea
                    rows={3}
                    value={form.expected}
                    onChange={(e) =>
                      setForm({ ...form, expected: e.target.value })
                    }
                    placeholder="Hasil yang seharusnya..."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Actual Result
                  </label>
                  <textarea
                    rows={3}
                    value={form.actual}
                    onChange={(e) =>
                      setForm({ ...form, actual: e.target.value })
                    }
                    placeholder="Hasil yang ditemukan..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-600"
                >
                  {editingId ? "Save Changes" : "Create Bug Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BUG DETAIL MODAL */}
      {selectedBug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold text-sky-600">
                  {selectedBug.id}
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-800">
                  {selectedBug.title}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Dilaporkan pada {selectedBug.createdAt}
                </p>
              </div>

              <button
                onClick={() => setSelectedBug(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap gap-2">
                <span
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${priorityStyles[selectedBug.priority]}`}
                >
                  {selectedBug.priority} Priority
                </span>
                <span
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedBug.status]}`}
                >
                  {selectedBug.status}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Project</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selectedBug.project}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Assignee</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selectedBug.assignee || "Unassigned"}
                  </p>
                </div>
              </div>

              {[
                ["Description", selectedBug.description],
                ["Steps to Reproduce", selectedBug.steps],
                ["Expected Result", selectedBug.expected],
                ["Actual Result", selectedBug.actual],
              ].map(([label, value]) => (
                <div key={label}>
                  <h3 className="mb-2 text-sm font-semibold text-slate-700">
                    {label}
                  </h3>
                  <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    {value || "Belum ada informasi."}
                  </p>
                </div>
              ))}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Update Status
                </label>
                <select
                  value={selectedBug.status}
                  onChange={(e) =>
                    updateStatus(
                      selectedBug,
                      e.target.value as BugStatus
                    )
                  }
                  className={inputClass}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  onClick={() => handleDelete(selectedBug.id)}
                  className="flex items-center gap-2 rounded-xl border border-rose-100 px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

                <button
                  onClick={() => openEditModal(selectedBug)}
                  className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                >
                  <Pencil size={16} />
                  Edit Bug
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
