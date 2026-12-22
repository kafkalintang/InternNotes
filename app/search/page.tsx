
"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Search,
  X,
  FileText,
  FolderKanban,
  CheckSquare,
  Code2,
  Bug,
  Database,
  BookOpen,
  Clock3,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles,
  SearchX,
} from "lucide-react";

type SearchResult = {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryLabel: string;
  icon: any;
  color: string;
  href: string;
  date?: string;
  keywords: string;
};

const SOURCES = [
  {
    key: "internnotes-my-notes",
    category: "notes",
    label: "Notes",
    icon: FileText,
    color: "blue",
    href: "/notes",
  },
  {
    key: "internnotes-projects",
    category: "projects",
    label: "Projects",
    icon: FolderKanban,
    color: "violet",
    href: "/projects",
  },
  {
    key: "internnotes-tasks",
    category: "tasks",
    label: "Tasks",
    icon: CheckSquare,
    color: "emerald",
    href: "/tasks",
  },
  {
    key: "internnotes-code-snippets",
    category: "snippets",
    label: "Code Snippets",
    icon: Code2,
    color: "orange",
    href: "/snippets",
  },
  {
    key: "internnotes-bug-tracker",
    category: "bugs",
    label: "Bug Tracker",
    icon: Bug,
    color: "rose",
    href: "/bugs",
  },
  {
    key: "internnotes-database-notes",
    category: "database",
    label: "Database",
    icon: Database,
    color: "cyan",
    href: "/database",
  },
  {
    key: "internnotes-documentation",
    category: "documentation",
    label: "Documentation",
    icon: BookOpen,
    color: "amber",
    href: "/documentation",
  },
];

const FILTERS = [
  { label: "All", value: "all" },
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
      typeof value === "string" ||
      typeof value === "number"
    ) {
      if (String(value).trim()) return String(value);
    }
  }

  return "";
}

function getDescription(item: Record<string, any>): string {
  const fields = [
    "description",
    "content",
    "body",
    "text",
    "code",
    "query",
    "details",
    "notes",
    "summary",
    "actualResult",
    "expectedResult",
  ];

  return fields
    .map((key) => getText(item[key]))
    .filter(Boolean)
    .join(" ")
    .slice(0, 350);
}

function formatDate(value?: string): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getResults(): SearchResult[] {
  if (typeof window === "undefined") return [];

  const results: SearchResult[] = [];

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

        const title =
          getFirstValue(item, [
            "title",
            "name",
            "projectName",
            "taskName",
            "snippetName",
            "documentTitle",
            "heading",
          ]) || "Untitled";

        const description = getDescription(item);

        const keywords = [
          title,
          description,
          getText(item.category),
          getText(item.status),
          getText(item.priority),
          getText(item.language),
          getText(item.project),
          getText(item.tags),
          getText(item.technology),
          getText(item.database),
          getText(item.table),
          getText(item.author),
        ]
          .filter(Boolean)
          .join(" ");

        results.push({
          id: `${source.category}-${item.id ?? index}`,
          title,
          description: description || "Belum ada deskripsi.",
          category: source.category,
          categoryLabel: source.label,
          icon: source.icon,
          color: source.color,
          href: source.href,
          date: getFirstValue(item, [
            "updatedAt",
            "createdAt",
            "date",
            "deadline",
          ]),
          keywords,
        });
      });
    } catch (error) {
      console.error(`Gagal membaca ${source.key}:`, error);
    }
  });

  return results;
}

export default function SearchPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setResults(getResults());
    setLoaded(true);

    const refresh = () => setResults(getResults());

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const filteredResults = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return results.filter((item) => {
      const matchesQuery =
        !keyword ||
        item.keywords.toLowerCase().includes(keyword);

      const matchesCategory =
        activeFilter === "all" ||
        item.category === activeFilter;

      return matchesQuery && matchesCategory;
    });
  }, [query, activeFilter, results]);

  const groupedResults = useMemo(() => {
    return SOURCES.map((source) => ({
      ...source,
      items: filteredResults.filter(
        (item) => item.category === source.category
      ),
    })).filter((group) => group.items.length > 0);
  }, [filteredResults]);

  const hasQuery = query.trim().length > 0;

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
          {/* PAGE HEADER */}
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-sky-600">
              <Search size={16} />
              <span>Workspace</span>
              <span className="text-slate-300">/</span>
              <span>Search</span>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                  Search Everything
                </h1>
                <p className="mt-2 text-sm text-slate-500 sm:text-base">
                  Temukan notes, project, tasks, dan informasi
                  lainnya dalam satu tempat.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-sky-100 bg-white px-3 py-2 text-sm text-sky-600 shadow-sm">
                <Sparkles size={16} />
                <span className="font-medium">
                  Global Search
                </span>
              </div>
            </div>
          </div>

          {/* SEARCH BOX */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="relative">
              <Search
                size={21}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari sesuatu di InternNotes..."
                className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-50"
              />

              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div className="mr-1 flex items-center gap-2 text-xs font-semibold text-slate-500">
                <SlidersHorizontal size={14} />
                FILTER:
              </div>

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
                </button>
              ))}
            </div>
          </div>

          {/* SEARCH STATS */}
          <div className="my-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                {hasQuery ? "Search Results" : "Explore Your Workspace"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {hasQuery
                  ? `Menampilkan ${filteredResults.length} hasil untuk "${query}"`
                  : "Mulai ketik untuk menemukan informasi yang kamu butuhkan."}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
              {loaded ? results.length : "..."} total items
            </div>
          </div>

          {/* RESULTS */}
          {!loaded ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-sky-100 border-t-sky-500" />
              <p className="mt-3 text-sm text-slate-500">
                Memuat data...
              </p>
            </div>
          ) : !hasQuery ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-500">
                <Search size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                What are you looking for?
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Ketik kata kunci di kolom pencarian untuk
                menemukan catatan, project, kode, bug, dan
                dokumentasi yang tersimpan di workspace kamu.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {["WebP4M", "InternNotes", "PHP", "Database"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuery(suggestion)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <SearchX size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-800">
                No results found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Tidak ada hasil untuk "{query}".
                Coba gunakan kata kunci yang berbeda.
              </p>

              <button
                onClick={() => {
                  setQuery("");
                  setActiveFilter("all");
                }}
                className="mt-5 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="space-y-7">
              {groupedResults.map((group) => {
                const Icon = group.icon;

                return (
                  <section key={group.category}>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <Icon size={18} />
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-800">
                            {group.label}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {group.items.length} result
                            {group.items.length !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {group.items.map((item) => {
                        const ItemIcon = item.icon;

                        return (
                          <a
                            key={item.id}
                            href={item.href}
                            className="group flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-sky-200 hover:shadow-md hover:shadow-sky-100/50 sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="flex min-w-0 gap-3">
                              <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition group-hover:bg-sky-50 group-hover:text-sky-600">
                                <ItemIcon size={19} />
                              </div>

                              <div className="min-w-0">
                                <h4 className="truncate text-sm font-bold text-slate-800 transition group-hover:text-sky-600">
                                  {item.title}
                                </h4>

                                <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
                                  {item.description}
                                </p>

                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                  <span className="rounded-md bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-600">
                                    {item.categoryLabel}
                                  </span>

                                  {item.date && (
                                    <span className="flex items-center gap-1 text-[11px] text-slate-400">
                                      <Clock3 size={12} />
                                      {formatDate(item.date)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <ArrowUpRight
                              size={18}
                              className="hidden shrink-0 text-slate-300 transition group-hover:text-sky-500 sm:block"
                            />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* FOOTER */}
          <div className="mt-10 border-t border-slate-200 py-5 text-center">
            <p className="text-xs text-slate-400">
              InternNotes Search · Find everything in one workspace.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
