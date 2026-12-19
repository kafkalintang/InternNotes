
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Plus,
  Search,
  CalendarDays,
  Clock3,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Target,
  Pencil,
  Trash2,
  X,
  ChevronRight,
  FileText,
  BriefcaseBusiness,
  Code2,
  Users,
  GraduationCap,
  MoreHorizontal,
} from "lucide-react";

interface DailyLog {
  id: string;
  title: string;
  date: string;
  category: string;
  startTime: string;
  endTime: string;
  activities: string;
  achievements: string;
  challenges: string;
  nextPlan: string;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "internnotes-daily-logs";

const categories = [
  "Development",
  "Meeting",
  "Testing & QA",
  "Research",
  "Documentation",
  "Learning",
  "Other",
];

const emptyLog = (): DailyLog => ({
  id: "",
  title: "",
  date: new Date().toISOString().slice(0, 10),
  category: "Development",
  startTime: "08:00",
  endTime: "17:00",
  activities: "",
  achievements: "",
  challenges: "",
  nextPlan: "",
  createdAt: "",
  updatedAt: "",
});

const formatDate = (date: string) => {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDate = (date: string) => {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const categoryIcon = (category: string) => {
  switch (category) {
    case "Development":
      return Code2;
    case "Meeting":
      return Users;
    case "Testing & QA":
      return CheckCircle2;
    case "Research":
      return BookOpen;
    case "Documentation":
      return FileText;
    case "Learning":
      return GraduationCap;
    default:
      return BriefcaseBusiness;
  }
};

export default function DailyLogPage() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeLogId, setActiveLogId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showMobileDetail, setShowMobileDetail] = useState(false);
  const [form, setForm] = useState<DailyLog>(emptyLog());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setLogs(parsed);
        }
      }
    } catch (error) {
      console.error("Failed to load daily logs:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => {
      return (
        new Date(b.date).getTime() - new Date(a.date).getTime() ||
        b.updatedAt.localeCompare(a.updatedAt)
      );
    });
  }, [logs]);

  const filteredLogs = useMemo(() => {
    return sortedLogs.filter((log) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        log.title.toLowerCase().includes(keyword) ||
        log.activities.toLowerCase().includes(keyword) ||
        log.achievements.toLowerCase().includes(keyword) ||
        log.category.toLowerCase().includes(keyword);

      const matchesCategory =
        selectedCategory === "All" || log.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sortedLogs, search, selectedCategory]);

  const activeLog = logs.find((log) => log.id === activeLogId) || null;

  const activeDays = new Set(logs.map((log) => log.date)).size;

  const todayCount = logs.filter(
    (log) => log.date === new Date().toISOString().slice(0, 10)
  ).length;

  const updateForm = (field: keyof DailyLog, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const createLog = () => {
    setForm(emptyLog());
    setActiveLogId(null);
    setIsCreating(true);
    setIsEditing(true);
    setShowMobileDetail(true);
  };

  const editLog = (log: DailyLog) => {
    setForm({ ...log });
    setActiveLogId(log.id);
    setIsCreating(false);
    setIsEditing(true);
    setShowMobileDetail(true);
  };

  const saveLog = () => {
    if (!form.title.trim() || !form.activities.trim()) {
      alert("Judul dan aktivitas harian wajib diisi.");
      return;
    }

    const now = new Date().toISOString();

    if (isCreating) {
      const newLog: DailyLog = {
        ...form,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      setLogs((previous) => [newLog, ...previous]);
      setActiveLogId(newLog.id);
    } else {
      const updatedLog = {
        ...form,
        updatedAt: now,
      };

      setLogs((previous) =>
        previous.map((log) =>
          log.id === form.id ? updatedLog : log
        )
      );
      setActiveLogId(form.id);
    }

    setIsEditing(false);
    setIsCreating(false);
  };

  const deleteLog = (id: string) => {
    const confirmed = window.confirm(
      "Yakin ingin menghapus daily log ini?"
    );

    if (!confirmed) return;

    setLogs((previous) => previous.filter((log) => log.id !== id));

    if (activeLogId === id) {
      setActiveLogId(null);
    }

    setIsEditing(false);
    setIsCreating(false);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setIsCreating(false);
  };

  return (
    <div className="min-h-screen bg-[#f7faff] text-slate-800">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="min-h-screen lg:ml-[260px]">
        <Header
          title="Daily Log"
          subtitle="Track your daily activities, progress, and learnings"
          onMenuClick={() => setMobileOpen(true)}
          onCreateNote={createLog}
        />

        <div className="px-5 pb-10 pt-5 sm:px-8 lg:px-10">
          {/* Page heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                <span>Workspace</span>
                <ChevronRight size={14} />
                <span className="text-sky-600">Daily Log</span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                Daily Activity Journal
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Keep track of what you do and what you achieve every day.
              </p>
            </div>

            <button
              onClick={createLog}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-600"
            >
              <Plus size={18} />
              New Daily Log
            </button>
          </div>

          {/* Statistics */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-sky-50 p-3 text-sky-600">
                  <BookOpen size={20} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  All time
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">
                {logs.length}
              </p>
              <p className="mt-1 text-sm text-slate-500">Total daily logs</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <CalendarDays size={20} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Unique dates
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">
                {activeDays}
              </p>
              <p className="mt-1 text-sm text-slate-500">Active days recorded</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                  <Clock3 size={20} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Today
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">
                {todayCount}
              </p>
              <p className="mt-1 text-sm text-slate-500">Logs created today</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                  <Target size={20} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Categories
                </span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">
                {new Set(logs.map((log) => log.category)).size}
              </p>
              <p className="mt-1 text-sm text-slate-500">Categories used</p>
            </div>
          </div>

          {/* Main workspace */}
          <div className="grid min-h-[620px] grid-cols-1 gap-5 xl:grid-cols-[390px_minmax(0,1fr)]">
            {/* Log list */}
            <section
              className={`overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm ${
                showMobileDetail ? "hidden xl:block" : "block"
              }`}
            >
              <div className="border-b border-slate-100 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-semibold text-slate-800">
                    Your Entries
                  </h2>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                    {filteredLogs.length} entries
                  </span>
                </div>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search daily logs..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                  {["All", ...categories].map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition ${
                        selectedCategory === category
                          ? "bg-sky-500 text-white"
                          : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[650px] overflow-y-auto p-3">
                {filteredLogs.length === 0 ? (
                  <div className="flex flex-col items-center px-5 py-16 text-center">
                    <div className="mb-4 rounded-2xl bg-sky-50 p-4 text-sky-500">
                      <FileText size={28} />
                    </div>
                    <h3 className="font-semibold text-slate-700">
                      No daily logs found
                    </h3>
                    <p className="mt-2 max-w-[230px] text-sm text-slate-400">
                      Start documenting your activities to build your daily journal.
                    </p>
                    <button
                      onClick={createLog}
                      className="mt-5 text-sm font-semibold text-sky-600 hover:text-sky-700"
                    >
                      Create your first log
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredLogs.map((log) => {
                      const Icon = categoryIcon(log.category);
                      const isActive = activeLogId === log.id;

                      return (
                        <button
                          key={log.id}
                          onClick={() => {
                            setActiveLogId(log.id);
                            setIsEditing(false);
                            setIsCreating(false);
                            setShowMobileDetail(true);
                          }}
                          className={`w-full rounded-xl border p-4 text-left transition ${
                            isActive
                              ? "border-sky-200 bg-sky-50/70"
                              : "border-transparent hover:border-slate-100 hover:bg-slate-50"
                          }`}
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <div className="rounded-lg bg-white p-2 text-sky-600 shadow-sm">
                                <Icon size={16} />
                              </div>
                              <span className="truncate text-xs font-medium text-slate-500">
                                {log.category}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400">
                              {formatShortDate(log.date)}
                            </span>
                          </div>

                          <h3 className="truncate text-sm font-semibold text-slate-800">
                            {log.title}
                          </h3>

                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                            {log.activities}
                          </p>

                          <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock3 size={12} />
                              {log.startTime} - {log.endTime}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Detail / Editor */}
            <section
              className={`min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm ${
                showMobileDetail ? "block" : "hidden xl:block"
              }`}
            >
              {isEditing ? (
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
                    <div>
                      <h2 className="font-semibold text-slate-800">
                        {isCreating ? "Create Daily Log" : "Edit Daily Log"}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        Record your work and daily progress.
                      </p>
                    </div>
                    <button
                      onClick={cancelEditing}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <div className="max-h-[700px] space-y-5 overflow-y-auto p-5 sm:p-7">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Log title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        value={form.title}
                        onChange={(e) => updateForm("title", e.target.value)}
                        placeholder="e.g. Working on WebP4M improvements"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Date
                        </label>
                        <input
                          type="date"
                          value={form.date}
                          onChange={(e) => updateForm("date", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Start time
                        </label>
                        <input
                          type="time"
                          value={form.startTime}
                          onChange={(e) => updateForm("startTime", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          End time
                        </label>
                        <input
                          type="time"
                          value={form.endTime}
                          onChange={(e) => updateForm("endTime", e.target.value)}
                          className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                        />
                      </div>
                    </div>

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
                        Activities <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={5}
                        value={form.activities}
                        onChange={(e) => updateForm("activities", e.target.value)}
                        placeholder="Describe the activities you worked on today..."
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <CheckCircle2 size={16} className="text-emerald-500" />
                        Achievements
                      </label>
                      <textarea
                        rows={3}
                        value={form.achievements}
                        onChange={(e) =>
                          updateForm("achievements", e.target.value)
                        }
                        placeholder="What did you accomplish today?"
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <AlertCircle size={16} className="text-amber-500" />
                        Challenges
                      </label>
                      <textarea
                        rows={3}
                        value={form.challenges}
                        onChange={(e) =>
                          updateForm("challenges", e.target.value)
                        }
                        placeholder="Any problems or blockers you encountered?"
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Target size={16} className="text-sky-500" />
                        Next plan
                      </label>
                      <textarea
                        rows={3}
                        value={form.nextPlan}
                        onChange={(e) => updateForm("nextPlan", e.target.value)}
                        placeholder="What are you planning to work on next?"
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                      />
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                      <button
                        onClick={cancelEditing}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={saveLog}
                        className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                      >
                        Save Daily Log
                      </button>
                    </div>
                  </div>
                </div>
              ) : activeLog ? (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-7">
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <CalendarDays size={16} />
                      {formatDate(activeLog.date)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => editLog(activeLog)}
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => deleteLog(activeLog.id)}
                        className="rounded-lg border border-rose-100 p-2 text-rose-500 hover:bg-rose-50"
                        title="Delete log"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <article className="p-5 sm:p-8">
                    <div className="mb-5 flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-600">
                        {activeLog.category}
                      </span>
                      <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
                        <Clock3 size={13} />
                        {activeLog.startTime} - {activeLog.endTime}
                      </span>
                    </div>

                    <h2 className="text-2xl font-bold leading-tight text-slate-800">
                      {activeLog.title}
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                      Last updated{" "}
                      {new Date(activeLog.updatedAt).toLocaleString("id-ID")}
                    </p>

                    <div className="my-7 h-px bg-slate-100" />

                    <div className="space-y-7">
                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                            <FileText size={16} />
                          </div>
                          Activities
                        </h3>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                          {activeLog.activities || "No activities recorded."}
                        </p>
                      </section>

                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                            <CheckCircle2 size={16} />
                          </div>
                          Achievements
                        </h3>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                          {activeLog.achievements || "No achievements recorded."}
                        </p>
                      </section>

                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                            <AlertCircle size={16} />
                          </div>
                          Challenges
                        </h3>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                          {activeLog.challenges || "No challenges recorded."}
                        </p>
                      </section>

                      <section>
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                          <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                            <Target size={16} />
                          </div>
                          Next Plan
                        </h3>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                          {activeLog.nextPlan || "No next plan recorded."}
                        </p>
                      </section>
                    </div>
                  </article>
                </div>
              ) : (
                <div className="flex min-h-[600px] flex-col items-center justify-center px-6 text-center">
                  <div className="mb-5 rounded-3xl bg-sky-50 p-6 text-sky-500">
                    <CalendarDays size={35} strokeWidth={1.5} />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-700">
                    Your daily journal
                  </h2>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                    Select an entry from the list to view its details, or create
                    a new daily log to document your progress.
                  </p>
                  <button
                    onClick={createLog}
                    className="mt-6 flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-600"
                  >
                    <Plus size={17} />
                    Create Daily Log
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Mobile back button */}
      {showMobileDetail && (
        <button
          onClick={() => setShowMobileDetail(false)}
          className="fixed bottom-5 left-5 z-20 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-lg xl:hidden"
        >
          Back to entries
        </button>
      )}
    </div>
  );
}
