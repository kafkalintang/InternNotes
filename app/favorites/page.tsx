
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Star,
  Search,
  FileText,
  FolderKanban,
  CheckSquare,
  Code2,
  Bug,
  Database,
  BookOpen,
  Clock3,
  ArrowUpRight,
  Heart,
  X,
  Sparkles,
  StarOff,
} from "lucide-react";

type FavoriteItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  href: string;
  date: string;
  keywords: string;
  icon: any;
  originalId: string | number;
};

const SOURCES = [
  {
    key: "internnotes-my-notes",
    category: "notes",
    label: "Notes",
    href: "/notes",
    icon: FileText,
  },
  {
    key: "internnotes-projects",
    category: "projects",
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    key: "internnotes-tasks",
    category: "tasks",
    label: "Tasks",
    href: "/tasks",
    icon: CheckSquare,
  },
  {
    key: "internnotes-code-snippets",
    category: "snippets",
    label: "Code Snippets",
    href: "/snippets",
    icon: Code2,
  },
  {
    key: "internnotes-bug-tracker",
    category: "bugs",
    label: "Bug Tracker",
    href: "/bugs",
    icon: Bug,
  },
  {
    key: "internnotes-database-notes",
    category: "database",
    label: "Database",
    href: "/database",
    icon: Database,
  },
  {
    key: "internnotes-documentation",
    category: "documentation",
    label: "Documentation",
    href: "/documentation",
    icon: BookOpen,
  },
];

const FILTERS = [
  { label: "All Favorites", value: "all" },
  { label: "Notes", value: "notes" },
  { label: "Projects", value: "projects" },
  { label: "Tasks", value: "tasks" },
  { label: "Snippets", value: "snippets" },
  { label: "Bugs", value: "bugs" },
  { label: "Database", value: "database" },
  { label: "Documentation", value: "documentation" },
];

function getText(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(getText).join(", ");
  return "";
}

function getFirstValue(
  item: Record<string, any>,
  keys: string[]
): string {
  for (const key of keys) {
    const value = item[key];

    if (
      (typeof value === "string" ||
        typeof value === "number") &&
      String(value).trim()
    ) {
      return String(value);
    }
  }

  return "";
}

function isFavorite(item: Record<string, any>): boolean {
  return (
    item.favorite === true ||
    item.isFavorite === true ||
    item.is_favorite === true ||
    item.favourited === true ||
    item.starred === true
  );
}

function getDescription(item: Record<string, any>): string {
  return (
    getFirstValue(item, [
      "description",
      "content",
      "body",
      "text",
      "code",
      "query",
      "summary",
      "notes",
    ]) || "Belum ada deskripsi."
  ).slice(0, 250);
}

function getDate(value: string): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function readFavorites(): FavoriteItem[] {
  if (typeof window === "undefined") return [];

  const favorites: FavoriteItem[] = [];

  SOURCES.forEach((source) => {
    try {
      const raw = localStorage.getItem(source.key);

      if (!raw) return;

      const parsed = JSON.parse(raw);

      const items = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.data)
          ? parsed.data
          : Array.isArray(parsed?.items)
            ? parsed.items
            : [];

      items.forEach((item: any, index: number) => {
        if (!item || typeof item !== "object") return;
        if (!isFavorite(item)) return;

        const title =
          getFirstValue(item, [
            "title",
            "name",
            "projectName",
            "taskName",
            "snippetName",
            "documentTitle",
          ]) || "Untitled";

        const description = getDescription(item);

        const keywords = [
          title,
          description,
          getText(item.category),
          getText(item.status),
          getText(item.tags),
          getText(item.language),
        ].join(" ");

        favorites.push({
          id: `${source.category}-${item.id ?? index}`,
          originalId: item.id ?? index,
          title,
          description,
          category: source.category,
          categoryLabel: source.label,
          href: source.href,
          date: getFirstValue(item, [
            "updatedAt",
            "createdAt",
            "date",
          ]),
          keywords,
          icon: source.icon,
        });
      });
    } catch (error) {
      console.error(
        `Gagal membaca favorit ${source.label}:`,
        error
      );
    }
  });

  return favorites;
}

export default function FavoritesPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setFavorites(readFavorites());
      setLoaded(true);
    };

    refresh();

    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const filteredFavorites = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return favorites.filter((item) => {
      const matchesQuery =
        !keyword ||
        item.keywords.toLowerCase().includes(keyword);

      const matchesCategory =
        activeFilter === "all" ||
        item.category === activeFilter;

      return matchesQuery && matchesCategory;
    });
  }, [favorites, query, activeFilter]);

  const categoryCount = (category: string) =>
    favorites.filter((item) => item.category === category)
      .length;

  return (
    <div className="flex min-h-screen bg-[#f7faff]">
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

        <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
          {/* HEADER */}
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-sky-600">
              <Star size={16} />
              <span>Workspace</span>
              <span className="text-slate-300">/</span>
              <span>Favorites</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                  Favorites
                </h1>
                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Semua item penting yang kamu simpan dalam
                  satu tempat.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-white px-3 py-2 text-sm font-medium text-amber-500 shadow-sm">
                <Star size={16} fill="currentColor" />
                <span>Saved Items</span>
              </div>
            </div>
          </div>

          {/* OVERVIEW */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <Star size={21} fill="currentColor" />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Total Saved
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-800">
                {loaded ? favorites.length : "..."}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Favorite items
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                  <FolderKanban size={21} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Categories
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-800">
                {new Set(favorites.map((item) => item.category)).size}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Categories with favorites
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <Heart size={21} />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  Collection
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-800">
                {loaded ? "Active" : "..."}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Your personal collection
              </p>
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your favorites..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-11 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-50"
              />

              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    activeFilter === filter.value
                      ? "bg-sky-500 text-white shadow-sm shadow-sky-200"
                      : "border border-slate-200 bg-white text-slate-500 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                  }`}
                >
                  {filter.label}
                  {filter.value !== "all" && (
                    <span className="ml-1.5 opacity-70">
                      {categoryCount(filter.value)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* FAVORITES LIST */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Your Collection
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredFavorites.length} saved items
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Sparkles size={14} />
              Favorites
            </div>
          </div>

          {!loaded ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-sky-100 border-t-sky-500" />
              <p className="mt-3 text-sm text-slate-500">
                Loading favorites...
              </p>
            </div>
          ) : filteredFavorites.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <Star size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                {query || activeFilter !== "all"
                  ? "No matching favorites"
                  : "Your favorites are empty"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {query || activeFilter !== "all"
                  ? "Coba kata kunci atau kategori lainnya."
                  : "Item yang kamu tandai sebagai favorit akan muncul di sini. Mulai simpan notes, snippets, dan item penting lainnya."}
              </p>

              {(query || activeFilter !== "all") && (
                <button
                  onClick={() => {
                    setQuery("");
                    setActiveFilter("all");
                  }}
                  className="mt-5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredFavorites.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100/50"
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 transition group-hover:bg-sky-100">
                        <Icon size={21} />
                      </div>

                      <div className="rounded-lg bg-amber-50 p-2 text-amber-500">
                        <Star size={16} fill="currentColor" />
                      </div>
                    </div>

                    <div className="mb-2">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <h3 className="line-clamp-1 text-base font-bold text-slate-800 transition group-hover:text-sky-600">
                      {item.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-5 text-slate-500">
                      {item.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      {item.date ? (
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Clock3 size={13} />
                          {getDate(item.date)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">
                          Saved item
                        </span>
                      )}

                      <span className="flex items-center gap-1 text-xs font-semibold text-sky-600">
                        Open
                        <ArrowUpRight
                          size={14}
                          className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-10 border-t border-slate-200 py-5 text-center">
            <p className="text-xs text-slate-400">
              InternNotes Favorites · Keep your important things close.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
