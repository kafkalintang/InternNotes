
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  ListTodo,
  FolderKanban,
  Code2,
  Bug,
  Database,
  BookOpen,
  Bookmark,
  Settings,
  Search,
  X,
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const workspaceMenu = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "My Notes", href: "/notes", icon: NotebookPen },
  { label: "Daily Log", href: "/daily-log", icon: CalendarDays },
  { label: "Tasks", href: "/tasks", icon: ListTodo },
  { label: "Projects", href: "/projects", icon: FolderKanban },
];

const developerMenu = [
  { label: "Code Snippets", href: "/snippets", icon: Code2 },
  { label: "Bug Tracker", href: "/bugs", icon: Bug },
  { label: "Database Notes", href: "/database", icon: Database },
  { label: "Documentation", href: "/documentation", icon: BookOpen },
];

const personalMenu = [
  { label: "Favorites", href: "/favorites", icon: Bookmark },
  { label: "Search", href: "/search", icon: Search },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar({
  mobileOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  const renderMenu = (
    items: typeof workspaceMenu
  ) => (
    <div className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            className={`flex items-center gap-3 rounded-xl
              px-3 py-2.5 text-sm transition-all
              ${
                active
                  ? "bg-sky-50 text-sky-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64
        flex-col border-r border-slate-200 bg-white
        transition-transform duration-300 lg:static lg:translate-x-0
        ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center
              rounded-xl bg-sky-100 text-sky-600">
              <NotebookPen size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-800">
                InternNotes
              </h1>
              <p className="text-xs text-slate-400">
                Developer Workspace
              </p>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400
              hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-4">
          <div className="flex items-center gap-2 rounded-xl
            border border-slate-200 bg-slate-50 px-3 py-2">
            <Search size={16} className="text-slate-400" />
            <span className="text-xs text-slate-400">
              Search workspace...
            </span>
            <span className="ml-auto text-xs text-slate-400">
              /
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 pb-6">
          <div className="mb-6">
            <p className="mb-3 px-3 text-[11px] font-semibold
              uppercase tracking-wider text-slate-400">
              Workspace
            </p>
            {renderMenu(workspaceMenu)}
          </div>

          <div className="mb-6">
            <p className="mb-3 px-3 text-[11px] font-semibold
              uppercase tracking-wider text-slate-400">
              Developer Tools
            </p>
            {renderMenu(developerMenu)}
          </div>

          <div>
            <p className="mb-3 px-3 text-[11px] font-semibold
              uppercase tracking-wider text-slate-400">
              Personal
            </p>
            {renderMenu(personalMenu)}
          </div>
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl
            bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center
              rounded-full bg-sky-100 text-sm font-bold text-sky-700">
              R
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-700">
                My Workspace
              </p>
              <p className="text-xs text-slate-400">
                Personal account
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
