
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  Check,
  Clock3,
  CheckCircle2,
  CircleDot,
  Flag,
  LayoutGrid,
  List,
} from "lucide-react";

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

type ProjectStatus = "Planning" | "In Progress" | "Completed";
type Priority = "Low" | "Medium" | "High";

type Project = {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  deadline: string;
  progress: number;
  createdAt: string;
};

const STORAGE_KEY = "internnotes-projects";

const initialProjects: Project[] = [
  {
    id: "1",
    name: "InternNotes",
    description:
      "Aplikasi pencatatan aktivitas, dokumentasi, dan pekerjaan selama masa internship.",
    status: "In Progress",
    priority: "High",
    deadline: "2026-12-30",
    progress: 70,
    createdAt: "2026-12-01",
  },
  {
    id: "2",
    name: "WebP4M",
    description:
      "Pengembangan sistem pengelolaan program fasilitasi dan penjaminan mutu.",
    status: "In Progress",
    priority: "High",
    deadline: "2027-01-15",
    progress: 55,
    createdAt: "2026-11-20",
  },
  {
    id: "3",
    name: "Requify",
    description:
      "Pengembangan aplikasi analisis requirement berbasis kecerdasan buatan.",
    status: "Planning",
    priority: "Medium",
    deadline: "2027-05-20",
    progress: 15,
    createdAt: "2026-12-05",
  },
];

const emptyForm = {
  name: "",
  description: "",
  status: "Planning" as ProjectStatus,
  priority: "Medium" as Priority,
  deadline: "",
  progress: 0,
};

function formatDate(date: string) {
  if (!date) return "No deadline";

  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ProjectsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        setProjects(Array.isArray(parsed) ? parsed : initialProjects);
      } catch {
        setProjects(initialProjects);
      }
    } else {
      setProjects(initialProjects);
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
  }, [projects, loaded]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || project.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const total = projects.length;
  const completed = projects.filter(
    (p) => p.status === "Completed"
  ).length;
  const ongoing = projects.filter(
    (p) => p.status === "In Progress"
  ).length;
  const planning = projects.filter(
    (p) => p.status === "Planning"
  ).length;

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  }

  function openEditModal(project: Project) {
    setEditingId(project.id);

    setForm({
      name: project.name,
      description: project.description,
      status: project.status,
      priority: project.priority,
      deadline: project.deadline,
      progress: project.progress,
    });

    setShowModal(true);
  }

  function saveProject() {
    if (!form.name.trim()) {
      alert("Nama project wajib diisi.");
      return;
    }

    const project: Project = {
      id: editingId || crypto.randomUUID(),
      ...form,
      createdAt:
        projects.find((p) => p.id === editingId)?.createdAt ||
        new Date().toISOString().slice(0, 10),
    };

    if (editingId) {
      setProjects((prev) =>
        prev.map((p) => (p.id === editingId ? project : p))
      );
    } else {
      setProjects((prev) => [project, ...prev]);
    }

    setShowModal(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  function deleteProject(id: string) {
    if (confirm("Yakin ingin menghapus project ini?")) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
    }
  }

  function getStatusStyle(status: ProjectStatus) {
    switch (status) {
      case "Planning":
        return "bg-amber-50 text-amber-700";
      case "In Progress":
        return "bg-blue-50 text-blue-700";
      case "Completed":
        return "bg-emerald-50 text-emerald-700";
    }
  }

  function getPriorityStyle(priority: Priority) {
    switch (priority) {
      case "High":
        return "text-rose-600 bg-rose-50";
      case "Medium":
        return "text-amber-600 bg-amber-50";
      case "Low":
        return "text-slate-500 bg-slate-100";
    }
  }

  if (!loaded) {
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
              window.dispatchEvent(
                new Event("internnotes-create-note")
              );
            }}
          />
          <div className="p-8 text-slate-500">
            Loading projects...
          </div>
        </div>
      </div>
    );
  }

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
                <FolderKanban size={16} />
                Workspace
                <span>/</span>
                Projects
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-slate-800">
                Projects
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Organize your work and keep track of every project.
              </p>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
            >
              <Plus size={18} />
              New Project
            </button>
          </div>

          {/* STATISTICS */}
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "Total Projects",
                value: total,
                icon: FolderKanban,
                color: "bg-sky-50 text-sky-600",
              },
              {
                label: "In Progress",
                value: ongoing,
                icon: Clock3,
                color: "bg-blue-50 text-blue-600",
              },
              {
                label: "Planning",
                value: planning,
                icon: CircleDot,
                color: "bg-amber-50 text-amber-600",
              },
              {
                label: "Completed",
                value: completed,
                icon: CheckCircle2,
                color: "bg-emerald-50 text-emerald-600",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className={`inline-flex rounded-xl p-3 ${item.color}`}>
                    <Icon size={20} />
                  </div>

                  <p className="mt-5 text-2xl font-bold text-slate-800">
                    {item.value}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>

          {/* PROJECT SECTION */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">

            {/* SECTION HEADER */}
            <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  All Projects
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Manage and monitor your ongoing work.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-sky-400 sm:w-56"
                  />
                </div>

                <div className="flex rounded-xl border border-slate-200 p-1">
                  <button
                    onClick={() => setView("grid")}
                    className={`rounded-lg p-2 ${
                      view === "grid"
                        ? "bg-sky-50 text-sky-600"
                        : "text-slate-400"
                    }`}
                    title="Grid view"
                  >
                    <LayoutGrid size={18} />
                  </button>

                  <button
                    onClick={() => setView("list")}
                    className={`rounded-lg p-2 ${
                      view === "list"
                        ? "bg-sky-50 text-sky-600"
                        : "text-slate-400"
                    }`}
                    title="List view"
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* FILTER */}
            <div className="mb-6 flex flex-wrap gap-2">
              {["All", "Planning", "In Progress", "Completed"].map(
                (item) => (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                      filter === item
                        ? "bg-sky-500 text-white"
                        : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            {/* PROJECT LIST */}
            {filteredProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-16 text-center">
                <FolderKanban
                  size={35}
                  className="mx-auto mb-3 text-slate-300"
                />

                <h3 className="font-semibold text-slate-700">
                  No projects found
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Create a project or change your search.
                </p>
              </div>
            ) : (
              <div
                className={
                  view === "grid"
                    ? "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-3"
                }
              >
                {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    className={`group rounded-xl border border-slate-100 bg-white p-5 transition hover:border-sky-200 hover:shadow-md ${
                      view === "list"
                        ? "flex flex-col gap-4 sm:flex-row sm:items-center"
                        : ""
                    }`}
                  >
                    <div className="flex flex-1 items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-sky-50 p-3 text-sky-600">
                          <FolderKanban size={21} />
                        </div>

                        <div>
                          <h3 className="font-bold text-slate-800">
                            {project.name}
                          </h3>

                          <p className="mt-1 text-xs text-slate-400">
                            Created {formatDate(project.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <button
                          onClick={() => openEditModal(project)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-sky-50 hover:text-sky-600"
                          title="Edit project"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => deleteProject(project.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                          title="Delete project"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <p className="my-5 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-500">
                      {project.description || "No description provided."}
                    </p>

                    <div className="mb-4 flex flex-wrap gap-2">
                      <span
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          project.status
                        )}`}
                      >
                        {project.status}
                      </span>

                      <span
                        className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${getPriorityStyle(
                          project.priority
                        )}`}
                      >
                        <Flag size={12} />
                        {project.priority}
                      </span>
                    </div>

                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        Progress
                      </span>

                      <span className="font-bold text-slate-700">
                        {project.progress}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                      <CalendarDays size={15} />
                      Deadline: {formatDate(project.deadline)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {editingId ? "Edit Project" : "Create Project"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Fill in your project information.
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

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Project Name *
                </label>

                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Enter project name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe your project..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                  >
                    <option>Planning</option>
                    <option>In Progress</option>
                    <option>Completed</option>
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
                        priority: e.target.value as Priority,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Deadline
                </label>

                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between">
                  <label className="text-sm font-semibold text-slate-700">
                    Progress
                  </label>

                  <span className="text-sm font-bold text-sky-600">
                    {form.progress}%
                  </span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={form.progress}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      progress: Number(e.target.value),
                    })
                  }
                  className="w-full accent-sky-500"
                />
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                onClick={saveProject}
                className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-600"
              >
                <Check size={17} />
                {editingId ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
