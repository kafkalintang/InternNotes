
"use client";

import { useState } from "react";
import {
  NotebookPen,
  ListTodo,
  FolderKanban,
  Bug,
  Plus,
  ArrowRight,
  Clock3,
  Code2,
  Database,
  FileText,
  X,
  Star,
} from "lucide-react";

const initialNotes = [
  {
    title: "API Integration Notes",
    category: "Backend",
    date: "Today",
    icon: Code2,
    color: "bg-sky-50 text-sky-600",
  },
  {
    title: "Fixing Reviewer Dashboard",
    category: "Bug Tracker",
    date: "Today",
    icon: Bug,
    color: "bg-rose-50 text-rose-500",
  },
  {
    title: "Database Structure",
    category: "Database",
    date: "Yesterday",
    icon: Database,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Deployment Checklist",
    category: "Documentation",
    date: "Yesterday",
    icon: FileText,
    color: "bg-violet-50 text-violet-600",
  },
];

const initialTasks = [
  { title: "Review source code", completed: false },
  { title: "Update technical documentation", completed: true },
  { title: "Test reviewer module", completed: false },
  { title: "Fix validation bug", completed: false },
];

export default function Dashboard() {
  const [notes, setNotes] = useState(initialNotes);
  const [tasks, setTasks] = useState(initialTasks);
  const [modalOpen, setModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteCategory, setNoteCategory] = useState("General");
  const [noteContent, setNoteContent] = useState("");

  const createNote = () => {
    if (!noteTitle.trim()) return;

    setNotes([
      {
        title: noteTitle,
        category: noteCategory,
        date: "Just now",
        icon: NotebookPen,
        color: "bg-sky-50 text-sky-600",
      },
      ...notes,
    ]);

    setNoteTitle("");
    setNoteCategory("General");
    setNoteContent("");
    setModalOpen(false);
  };

  const toggleTask = (index: number) => {
    setTasks(
      tasks.map((task, i) =>
        i === index
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  const stats = [
    {
      title: "Total Notes",
      value: notes.length,
      icon: NotebookPen,
      color: "bg-sky-50 text-sky-600",
    },
    {
      title: "Active Tasks",
      value: tasks.filter((task) => !task.completed).length,
      icon: ListTodo,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Projects",
      value: 3,
      icon: FolderKanban,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Unresolved Bugs",
      value: 2,
      icon: Bug,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">

      {/* Greeting */}
      <section className="relative overflow-hidden rounded-2xl
        bg-gradient-to-r from-sky-500 to-blue-500
        p-6 text-white md:p-8">

        <div className="relative z-10 max-w-xl">
          <p className="mb-2 text-sm text-sky-100">
            Your personal workspace
          </p>

          <h1 className="text-2xl font-bold md:text-3xl">
            Welcome to InternNotes!
          </h1>

          <p className="mt-3 text-sm leading-6 text-sky-50">
            Keep track of your tasks, projects, ideas and
            everything you learn during your internship.
          </p>

          <button
            onClick={() => setModalOpen(true)}
            className="mt-5 flex items-center gap-2 rounded-xl
              bg-white px-4 py-2.5 text-sm font-semibold
              text-sky-600 transition hover:bg-sky-50"
          >
            <Plus size={17} />
            Create your first note
          </button>
        </div>

        <div className="pointer-events-none absolute -right-12
          -top-12 h-64 w-64 rounded-full bg-white/10" />

        <div className="pointer-events-none absolute -bottom-24
          right-24 h-64 w-64 rounded-full bg-white/10" />

        <div className="absolute bottom-6 right-8 hidden
          lg:block opacity-20">
          <NotebookPen size={130} />
        </div>
      </section>

      {/* Stats */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Workspace Overview
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            A quick overview of your workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200
                  bg-white p-5 transition hover:shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-400">
                      {stat.title}
                    </p>
                    <h3 className="mt-3 text-3xl font-bold
                      text-slate-800">
                      {stat.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main content */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Recent notes */}
        <div className="xl:col-span-2 rounded-2xl border
          border-slate-200 bg-white">

          <div className="flex items-center justify-between
            border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-800">
                Recent Notes
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest saved notes
              </p>
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1 text-sm
                font-medium text-sky-600 hover:text-sky-700"
            >
              <Plus size={16} />
              Add note
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {notes.slice(0, 5).map((note, index) => {
              const Icon = note.icon;

              return (
                <div
                  key={`${note.title}-${index}`}
                  className="flex items-center gap-4 p-5
                    transition hover:bg-slate-50"
                >
                  <div className={`rounded-xl p-3 ${note.color}`}>
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold
                      text-slate-700">
                      {note.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {note.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5
                    text-xs text-slate-400">
                    <Clock3 size={14} />
                    <span>{note.date}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-100 p-4">
            <button className="flex w-full items-center justify-center
              gap-2 rounded-xl py-2 text-sm font-medium
              text-slate-500 transition hover:bg-slate-50
              hover:text-sky-600">
              View all notes
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Tasks */}
        <div className="rounded-2xl border border-slate-200
          bg-white">

          <div className="flex items-center justify-between
            border-b border-slate-100 p-5">
            <div>
              <h2 className="font-semibold text-slate-800">
                Today's Tasks
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Keep moving forward
              </p>
            </div>

            <div className="rounded-lg bg-sky-50 p-2
              text-sky-600">
              <ListTodo size={20} />
            </div>
          </div>

          <div className="space-y-1 p-4">
            {tasks.map((task, index) => (
              <label
                key={index}
                className="flex cursor-pointer items-start gap-3
                  rounded-xl p-3 transition hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(index)}
                  className="mt-0.5 h-4 w-4 accent-sky-500"
                />

                <span
                  className={`text-sm leading-5 ${
                    task.completed
                      ? "text-slate-400 line-through"
                      : "text-slate-600"
                  }`}
                >
                  {task.title}
                </span>
              </label>
            ))}
          </div>

          <div className="border-t border-slate-100 p-4">
            <button className="flex w-full items-center justify-center
              gap-2 rounded-xl py-2 text-sm font-medium
              text-slate-500 transition hover:bg-slate-50
              hover:text-sky-600">
              View all tasks
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-800">
            Quick Actions
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Quickly capture something important.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2
          lg:grid-cols-4">

          {[
            {
              title: "Write a Note",
              desc: "Capture an idea or information.",
              icon: NotebookPen,
              color: "text-sky-600 bg-sky-50",
            },
            {
              title: "Save a Snippet",
              desc: "Save reusable code.",
              icon: Code2,
              color: "text-violet-600 bg-violet-50",
            },
            {
              title: "Report a Bug",
              desc: "Record a technical issue.",
              icon: Bug,
              color: "text-rose-500 bg-rose-50",
            },
            {
              title: "Documentation",
              desc: "Write technical documentation.",
              icon: FileText,
              color: "text-amber-600 bg-amber-50",
            },
          ].map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.title}
                onClick={() => setModalOpen(true)}
                className="flex items-start gap-4 rounded-2xl
                  border border-slate-200 bg-white p-5
                  text-left transition hover:border-sky-200
                  hover:shadow-sm"
              >
                <div className={`rounded-xl p-3 ${action.color}`}>
                  <Icon size={21} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold
                    text-slate-700">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5
                    text-slate-400">
                    {action.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Create note modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center
          justify-center bg-slate-900/40 p-4 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl
            bg-white shadow-xl">

            <div className="flex items-center justify-between
              border-b border-slate-100 p-5">
              <div>
                <h2 className="font-semibold text-slate-800">
                  Create a New Note
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Capture your thoughts and ideas.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400
                  hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium
                  text-slate-700">
                  Note Title
                </label>

                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Enter note title..."
                  className="w-full rounded-xl border
                    border-slate-200 px-4 py-3 text-sm
                    outline-none transition focus:border-sky-400
                    focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium
                  text-slate-700">
                  Category
                </label>

                <select
                  value={noteCategory}
                  onChange={(e) => setNoteCategory(e.target.value)}
                  className="w-full rounded-xl border
                    border-slate-200 bg-white px-4 py-3
                    text-sm outline-none focus:border-sky-400"
                >
                  <option>General</option>
                  <option>Frontend</option>
                  <option>Backend</option>
                  <option>Database</option>
                  <option>API</option>
                  <option>UI/UX</option>
                  <option>Testing & QA</option>
                  <option>Deployment</option>
                  <option>Documentation</option>
                  <option>Meeting</option>
                  <option>Learning</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium
                  text-slate-700">
                  Content
                </label>

                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write something worth remembering..."
                  rows={5}
                  className="w-full resize-none rounded-xl border
                    border-slate-200 px-4 py-3 text-sm
                    outline-none transition focus:border-sky-400
                    focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <button
                onClick={createNote}
                disabled={!noteTitle.trim()}
                className="flex w-full items-center justify-center
                  gap-2 rounded-xl bg-sky-500 px-4 py-3
                  text-sm font-semibold text-white
                  transition hover:bg-sky-600 disabled:cursor-not-allowed
                  disabled:opacity-40"
              >
                <Plus size={18} />
                Create Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
