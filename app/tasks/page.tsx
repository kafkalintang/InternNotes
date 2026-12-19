
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Plus,
  Search,
  ListTodo,
  CheckCircle2,
  Clock3,
  Circle,
  CalendarDays,
  Flag,
  Pencil,
  Trash2,
  X,
  LayoutGrid,
  List,
  ChevronRight,
  MoreHorizontal,
  ArrowUpRight,
  ClipboardList,
} from "lucide-react";

type TaskStatus = "To Do" | "In Progress" | "Completed";
type Priority = "Low" | "Medium" | "High";

interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "internnotes-tasks";

const categories = [
  "Internship",
  "College",
  "Development",
  "Testing & QA",
  "Documentation",
  "Personal",
  "Other",
];

const statuses: TaskStatus[] = ["To Do", "In Progress", "Completed"];
const priorities: Priority[] = ["Low", "Medium", "High"];

const emptyTask = (): Task => ({
  id: "",
  title: "",
  description: "",
  category: "Internship",
  status: "To Do",
  priority: "Medium",
  dueDate: "",
  createdAt: "",
  updatedAt: "",
});

const statusStyle: Record<TaskStatus, string> = {
  "To Do": "bg-slate-100 text-slate-600",
  "In Progress": "bg-sky-50 text-sky-600",
  Completed: "bg-emerald-50 text-emerald-600",
};

const priorityStyle: Record<Priority, string> = {
  Low: "text-slate-400",
  Medium: "text-amber-500",
  High: "text-rose-500",
};

const formatDate = (date: string) => {
  if (!date) return "No deadline";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [view, setView] = useState<"List" | "Board">("List");

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [form, setForm] = useState<Task>(emptyTask());
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showMobileDetail, setShowMobileDetail] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setTasks(parsed);
      }
    } catch (error) {
      console.error("Failed to load tasks:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const inProgressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const todoCount = tasks.filter(
    (task) => task.status === "To Do"
  ).length;

  const overdueCount = tasks.filter(
    (task) =>
      task.status !== "Completed" &&
      task.dueDate &&
      task.dueDate < new Date().toISOString().slice(0, 10)
  ).length;

  const progress =
    tasks.length > 0
      ? Math.round((completedCount / tasks.length) * 100)
      : 0;

  const filteredTasks = useMemo(() => {
    const keyword = search.toLowerCase();

    return [...tasks]
      .filter((task) => {
        const matchesSearch =
          task.title.toLowerCase().includes(keyword) ||
          task.description.toLowerCase().includes(keyword) ||
          task.category.toLowerCase().includes(keyword);

        const matchesStatus =
          statusFilter === "All" || task.status === statusFilter;

        const matchesPriority =
          priorityFilter === "All" || task.priority === priorityFilter;

        const matchesCategory =
          categoryFilter === "All" || task.category === categoryFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority &&
          matchesCategory
        );
      })
      .sort((a, b) => {
        if (!a.dueDate && !b.dueDate) {
          return b.updatedAt.localeCompare(a.updatedAt);
        }
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      });
  }, [tasks, search, statusFilter, priorityFilter, categoryFilter]);

  const activeTask = tasks.find((task) => task.id === activeTaskId) || null;

  const updateForm = (field: keyof Task, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const createTask = () => {
    setForm(emptyTask());
    setActiveTaskId(null);
    setIsCreating(true);
    setIsEditing(true);
    setShowMobileDetail(true);
  };

  const editTask = (task: Task) => {
    setForm({ ...task });
    setActiveTaskId(task.id);
    setIsCreating(false);
    setIsEditing(true);
    setShowMobileDetail(true);
  };

  const saveTask = () => {
    if (!form.title.trim()) {
      alert("Task title wajib diisi.");
      return;
    }

    const now = new Date().toISOString();

    if (isCreating) {
      const newTask: Task = {
        ...form,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      setTasks((previous) => [newTask, ...previous]);
      setActiveTaskId(newTask.id);
    } else {
      const updatedTask = {
        ...form,
        updatedAt: now,
      };

      setTasks((previous) =>
        previous.map((task) =>
          task.id === form.id ? updatedTask : task
        )
      );
      setActiveTaskId(form.id);
    }

    setIsEditing(false);
    setIsCreating(false);
  };

  const deleteTask = (id: string) => {
    if (!window.confirm("Yakin ingin menghapus task ini?")) return;

    setTasks((previous) => previous.filter((task) => task.id !== id));

    if (activeTaskId === id) setActiveTaskId(null);

    setIsEditing(false);
    setIsCreating(false);
  };

  const changeStatus = (id: string, status: TaskStatus) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              status,
              updatedAt: new Date().toISOString(),
            }
          : task
      )
    );

    if (activeTaskId === id && activeTask) {
      setActiveTaskId(id);
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setIsCreating(false);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setCategoryFilter("All");
  };

  const renderTask = (task: Task) => (
    <div
      key={task.id}
      onClick={() => {
        setActiveTaskId(task.id);
        setIsEditing(false);
        setIsCreating(false);
        setShowMobileDetail(true);
      }}
      className={`cursor-pointer rounded-xl border p-4 transition ${
        activeTaskId === task.id
          ? "border-sky-200 bg-sky-50/70"
          : "border-slate-100 bg-white hover:border-sky-100 hover:bg-slate-50"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              changeStatus(
                task.id,
                task.status === "Completed" ? "To Do" : "Completed"
              );
            }}
            className={`mt-0.5 shrink-0 ${
              task.status === "Completed"
                ? "text-emerald-500"
                : "text-slate-300 hover:text-sky-500"
            }`}
            title="Toggle completion"
          >
            <CheckCircle2 size={19} />
          </button>

          <div className="min-w-0">
            <h3
              className={`break-words text-sm font-semibold ${
                task.status === "Completed"
                  ? "text-slate-400 line-through"
                  : "text-slate-800"
              }`}
            >
              {task.title}
            </h3>
            {task.description && (
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                {task.description}
              </p>
            )}
          </div>
        </div>

        <span
          className={`shrink-0 text-xs font-semibold ${priorityStyle[task.priority]}`}
        >
          <Flag size={15} />
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">
          {task.category}
        </span>

        <span
          className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${statusStyle[task.status]}`}
        >
          {task.status}
        </span>

        <span className="ml-auto flex items-center gap-1 text-[11px] text-slate-400">
          <CalendarDays size={12} />
          {formatDate(task.dueDate)}
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7faff] text-slate-800">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="min-h-screen lg:ml-[260px]">
        <Header
          title="Tasks"
          subtitle="Organize your work, manage priorities, and stay productive"
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={createTask}
        />

        <div className="px-5 pb-10 pt-5 sm:px-8 lg:px-10">
          {/* Heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <span>Workspace</span>
                <ChevronRight size={14} />
                <span className="text-sky-600">Tasks</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                My Tasks
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Keep everything organized and make progress every day.
              </p>
            </div>

            <button
              onClick={createTask}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-600"
            >
              <Plus size={18} />
              Add New Task
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-sky-50 p-3 text-sky-600">
                  <ListTodo size={20} />
                </div>
                <span className="text-xs text-slate-400">All tasks</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{tasks.length}</p>
              <p className="mt-1 text-sm text-slate-500">Total tasks</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <CheckCircle2 size={20} />
                </div>
                <span className="text-xs text-slate-400">Finished</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{completedCount}</p>
              <p className="mt-1 text-sm text-slate-500">Completed tasks</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Clock3 size={20} />
                </div>
                <span className="text-xs text-slate-400">Ongoing</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{inProgressCount}</p>
              <p className="mt-1 text-sm text-slate-500">In progress</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-rose-50 p-3 text-rose-500">
                  <CalendarDays size={20} />
                </div>
                <span className="text-xs text-slate-400">Needs attention</span>
              </div>
              <p className="mt-4 text-2xl font-bold">{overdueCount}</p>
              <p className="mt-1 text-sm text-slate-500">Overdue tasks</p>
            </div>
          </div>

          {/* Progress */}
          <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">
                  Overall Progress
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Your completed tasks compared to all tasks.
                </p>
              </div>
              <span className="text-xl font-bold text-sky-600">
                {progress}%
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
              <span>{completedCount} completed</span>
              <span>{todoCount} remaining in To Do</span>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 xl:flex">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-sky-400"
                >
                  <option value="All">All Status</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-sky-400"
                >
                  <option value="All">All Priority</option>
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-sky-400"
                >
                  <option value="All">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  onClick={() => setView("List")}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    view === "List"
                      ? "bg-white text-sky-600 shadow-sm"
                      : "text-slate-500"
                  }`}
                >
                  <List size={15} />
                  List
                </button>
                <button
                  onClick={() => setView("Board")}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    view === "Board"
                      ? "bg-white text-sky-600 shadow-sm"
                      : "text-slate-500"
                  }`}
                >
                  <LayoutGrid size={15} />
                  Board
                </button>
              </div>
            </div>

            {(search ||
              statusFilter !== "All" ||
              priorityFilter !== "All" ||
              categoryFilter !== "All") && (
              <button
                onClick={clearFilters}
                className="mt-3 text-xs font-medium text-sky-600 hover:text-sky-700"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Task content */}
          {view === "List" ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-800">
                    Task List
                  </h2>
                  <span className="text-xs text-slate-400">
                    {filteredTasks.length} tasks
                  </span>
                </div>

                {filteredTasks.length === 0 ? (
                  <div className="flex flex-col items-center py-16 text-center">
                    <div className="mb-4 rounded-2xl bg-sky-50 p-4 text-sky-500">
                      <ClipboardList size={28} />
                    </div>
                    <h3 className="font-semibold text-slate-700">
                      No tasks found
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      Add a task to start organizing your work.
                    </p>
                    <button
                      onClick={createTask}
                      className="mt-5 text-sm font-semibold text-sky-600"
                    >
                      Create your first task
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredTasks.map(renderTask)}
                  </div>
                )}
              </section>

              <section className="h-fit rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <h2 className="mb-4 font-semibold text-slate-800">
                  Task Overview
                </h2>

                <div className="space-y-4">
                  {statuses.map((status) => {
                    const count = tasks.filter(
                      (task) => task.status === status
                    ).length;

                    const percentage =
                      tasks.length > 0
                        ? Math.round((count / tasks.length) * 100)
                        : 0;

                    return (
                      <div key={status}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                          <span className="text-slate-600">{status}</span>
                          <span className="font-semibold text-slate-700">
                            {count}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${
                              status === "Completed"
                                ? "bg-emerald-400"
                                : status === "In Progress"
                                ? "bg-sky-400"
                                : "bg-slate-300"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 rounded-xl bg-sky-50 p-4">
                  <div className="flex items-center gap-2 text-sky-600">
                    <TargetIcon />
                    <span className="text-sm font-semibold">
                      Keep going!
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-sky-700/70">
                    Every completed task brings you one step closer to your goals.
                  </p>
                </div>
              </section>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {statuses.map((status) => {
                const columnTasks = filteredTasks.filter(
                  (task) => task.status === status
                );

                return (
                  <section
                    key={status}
                    className="min-h-[400px] rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            status === "Completed"
                              ? "bg-emerald-400"
                              : status === "In Progress"
                              ? "bg-sky-400"
                              : "bg-slate-400"
                          }`}
                        />
                        <h2 className="text-sm font-semibold text-slate-700">
                          {status}
                        </h2>
                      </div>
                      <span className="rounded-lg bg-white px-2.5 py-1 text-xs text-slate-500">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {columnTasks.map((task) => (
                        <div key={task.id}>
                          {renderTask(task)}
                          <div className="mt-2 flex gap-2">
                            {statuses
                              .filter((item) => item !== status)
                              .map((nextStatus) => (
                                <button
                                  key={nextStatus}
                                  onClick={() =>
                                    changeStatus(task.id, nextStatus)
                                  }
                                  className="text-[11px] font-medium text-sky-600 hover:text-sky-700"
                                >
                                  Move to {nextStatus}
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}

                      {columnTasks.length === 0 && (
                        <p className="rounded-xl border border-dashed border-slate-200 bg-white/60 px-4 py-8 text-center text-xs text-slate-400">
                          No tasks here yet.
                        </p>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* Task detail panel */}
          {activeTask && !isEditing && (
            <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-sky-600">
                    Selected task
                  </p>
                  <h2 className="text-xl font-bold text-slate-800">
                    {activeTask.title}
                  </h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-500">
                    {activeTask.description || "No description provided."}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => editTask(activeTask)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                  <button
                    onClick={() => deleteTask(activeTask.id)}
                    className="rounded-xl border border-rose-100 p-2.5 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {activeTask.status}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Priority</p>
                  <p
                    className={`mt-1 text-sm font-semibold ${priorityStyle[activeTask.priority]}`}
                  >
                    {activeTask.priority}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {activeTask.category}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-400">Deadline</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {formatDate(activeTask.dueDate)}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-xs font-medium text-slate-500">
                  Update status
                </label>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((status) => (
                    <button
                      key={status}
                      onClick={() => changeStatus(activeTask.id, status)}
                      className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                        activeTask.status === status
                          ? "bg-sky-500 text-white"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Edit form */}
          {isEditing && (
            <div className="mt-5 rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
                <div>
                  <h2 className="font-semibold text-slate-800">
                    {isCreating ? "Create New Task" : "Edit Task"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Fill in the task details below.
                  </p>
                </div>
                <button
                  onClick={cancelEditing}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-7">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Task title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="e.g. Complete WebP4M testing"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      updateForm("description", e.target.value)
                    }
                    placeholder="Describe what needs to be done..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => updateForm("category", e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-400"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={form.dueDate}
                      onChange={(e) => updateForm("dueDate", e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateForm("status", e.target.value as TaskStatus)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-400"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Priority
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        updateForm("priority", e.target.value as Priority)
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-sky-400"
                    >
                      {priorities.map((priority) => (
                        <option key={priority} value={priority}>
                          {priority}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    onClick={cancelEditing}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveTask}
                    className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                  >
                    Save Task
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function TargetIcon() {
  return <ArrowUpRight size={17} />;
}
