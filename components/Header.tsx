
"use client";

import { Menu, Plus } from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
  onCreateNote: () => void;
}

export default function Header({
  onMenuClick,
  onCreateNote,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-20
      items-center justify-between border-b border-slate-200
      bg-white/90 px-5 backdrop-blur-md md:px-8">

      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200
            p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Dashboard
          </h2>
          <p className="hidden text-xs text-slate-400 sm:block">
            Your personal internship workspace
          </p>
        </div>
      </div>

      <button
        onClick={onCreateNote}
        className="flex items-center gap-2 rounded-xl
          bg-sky-500 px-4 py-2.5 text-sm font-medium
          text-white shadow-sm transition hover:bg-sky-600"
      >
        <Plus size={18} />
        <span className="hidden sm:inline">New Note</span>
        <span className="sm:hidden">New</span>
      </button>
    </header>
  );
}
