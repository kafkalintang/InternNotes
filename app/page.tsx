"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import {
  NotebookPen, ArrowRight, ChevronDown, BookOpen, CalendarDays, CheckCircle2, Circle, Code2,
  TrendingUp, StickyNote, NotebookText, CalendarCheck, ListChecks, FolderKanban, Bug, Database,
  LibraryBig, Star, Search, Layers, Sprout, Zap, PenLine, ListTodo, FolderCheck, Trophy, LayoutDashboard,
} from "lucide-react";

/* ============ STYLES ============ */
const css = `
@keyframes lp-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
@keyframes lp-gradient { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
@keyframes lp-drift { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(30px,-24px,0); } }

.lp-float { animation: lp-float 7s ease-in-out infinite; }
.lp-drift { animation: lp-drift 18s ease-in-out infinite; }
.lp-gradient-text {
  background: linear-gradient(90deg, #0284c7, #38bdf8, #7dd3fc, #0284c7);
  background-size: 200% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: lp-gradient 8s linear infinite;
}
.lp-btn-shine {
  background: linear-gradient(110deg, #0ea5e9, #38bdf8, #0ea5e9);
  background-size: 200% auto;
  animation: lp-gradient 6s ease infinite;
}
.lp-glass {
  background: rgba(255, 255, 255, 0.62);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.85);
  box-shadow: 0 24px 50px -24px rgba(14, 116, 144, 0.35), 0 2px 6px rgba(148, 163, 184, 0.15);
}
.lp-reveal { opacity: 0; transform: translateY(28px); transition: opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1); }
.lp-in { opacity: 1; transform: none; }
.lp-lift { transition: transform .35s ease, box-shadow .35s ease; }
.lp-lift:hover { transform: translateY(-6px); box-shadow: 0 30px 60px -28px rgba(2, 132, 199, 0.45); }

@media (prefers-reduced-motion: reduce) {
  .lp-float, .lp-drift, .lp-gradient-text, .lp-btn-shine { animation: none; }
  .lp-reveal { opacity: 1; transform: none; transition: none; }
}
`;

/* ============ scroll.ts ============ */
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ============ Reveal.tsx ============ */


function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`lp-reveal ${show ? "lp-in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/* ============ Background.tsx ============ */
function Background() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
      <div className="lp-drift absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-sky-200/50 blur-3xl" />
      <div className="lp-drift absolute -right-32 top-24 h-[460px] w-[460px] rounded-full bg-cyan-100/70 blur-3xl [animation-delay:-6s]" />
      <div className="lp-drift absolute left-1/3 top-[900px] h-[420px] w-[420px] rounded-full bg-sky-100/70 blur-3xl [animation-delay:-11s]" />
      <div className="lp-drift absolute -right-24 top-[1900px] h-[420px] w-[420px] rounded-full bg-slate-200/60 blur-3xl [animation-delay:-3s]" />
    </div>
  );
}

/* ============ Navbar.tsx ============ */


const links = [
  { id: "features", label: "Features" },
  { id: "why", label: "Why" },
  { id: "preview", label: "Preview" },
];

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-300 sm:px-6 ${
          scrolled ? "lp-glass" : "border border-transparent"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-lg shadow-sky-200">
            <NotebookPen size={18} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-800">InternNotes</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => scrollToId(l.id)}
              className="text-sm font-medium text-slate-500 transition-colors hover:text-sky-600"
            >
              {l.label}
            </button>
          ))}
        </div>

        <Link
          href="/dashboard"
          className="group inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-600 active:scale-95"
        >
          Open Workspace
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </nav>
    </header>
  );
}

/* ============ HeroScene.tsx ============ */


const BASE = "rotateX(4deg) rotateY(-8deg)";

function Layer({
  x, y, z, depth, rotate = 0, delay = 0, className = "", children,
}: {
  x: number; y: number; z: number; depth: number; rotate?: number; delay?: number;
  className?: string; children: ReactNode;
}) {
  const style: CSSProperties = {
    left: x,
    top: y,
    transform: `translate3d(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth}px), ${z}px) rotate(${rotate}deg)`,
    transition: "transform .25s ease-out",
  };
  return (
    <div className={`absolute ${className}`} style={style}>
      <div className="lp-float" style={{ animationDelay: `${delay}s` }}>{children}</div>
    </div>
  );
}

function HeroScene() {
  const stage = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = stage.current;
    if (!el) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    el.style.setProperty("--mx", nx.toFixed(3));
    el.style.setProperty("--my", ny.toFixed(3));
    el.style.transform = `rotateX(${(4 - ny * 6).toFixed(2)}deg) rotateY(${(-8 + nx * 8).toFixed(2)}deg)`;
  };

  const onLeave = () => {
    const el = stage.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
    el.style.transform = BASE;
  };

  return (
    <div
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative flex h-[320px] items-center justify-center overflow-hidden sm:h-[400px] lg:h-[520px] lg:overflow-visible"
      style={{ perspective: "1400px" }}
    >
      <div
        ref={stage}
        className="relative h-[480px] w-[560px] shrink-0 scale-[0.56] sm:scale-[0.78] lg:scale-100"
        style={{ transformStyle: "preserve-3d", transform: BASE, transition: "transform .3s ease-out" }}
      >
        {/* back glass panel */}
        <Layer x={40} y={30} z={-60} depth={6}>
          <div className="lp-glass h-[420px] w-[480px] rounded-[2rem] bg-gradient-to-br from-white/70 to-sky-100/60" />
        </Layer>

        {/* notebook */}
        <Layer x={150} y={70} z={40} depth={18} rotate={-4} delay={0.2}>
          <div className="relative h-[320px] w-[250px] rounded-2xl border border-white bg-white p-5 pl-9 shadow-2xl shadow-sky-200/70">
            <div className="absolute left-3 top-6 flex flex-col gap-5">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="h-2.5 w-2.5 rounded-full bg-sky-200 ring-2 ring-sky-100" />
              ))}
            </div>
            <div className="flex items-center gap-2 text-sky-600">
              <BookOpen size={18} />
              <span className="text-sm font-semibold text-slate-800">Daily Log</span>
            </div>
            <div className="mt-5 space-y-3">
              {[90, 100, 70, 95, 60, 85, 50].map((w, i) => (
                <div key={i} className="h-2 rounded-full bg-slate-100" style={{ width: `${w}%` }} />
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-sky-50 p-3 text-xs text-sky-700">Learned: API routing, Git flow</div>
          </div>
        </Layer>

        {/* task card */}
        <Layer x={0} y={50} z={90} depth={28} rotate={-3} delay={0.8}>
          <div className="lp-glass w-[200px] rounded-2xl p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tasks</p>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-sky-500" />Fix login bug</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={16} className="text-sky-500" />Weekly report</li>
              <li className="flex items-center gap-2"><Circle size={16} className="text-slate-300" />Review PR</li>
            </ul>
          </div>
        </Layer>

        {/* calendar */}
        <Layer x={385} y={10} z={80} depth={26} rotate={4} delay={1.4}>
          <div className="lp-glass w-[165px] rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>December</span><CalendarDays size={14} className="text-sky-500" />
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] text-slate-500">
              {Array.from({ length: 21 }).map((_, i) => {
                const d = i + 8;
                return (
                  <span key={d} className={d === 16 ? "rounded-md bg-sky-500 font-semibold text-white" : ""}>{d}</span>
                );
              })}
            </div>
          </div>
        </Layer>

        {/* code snippet */}
        <Layer x={10} y={330} z={100} depth={32} rotate={2} delay={0.5}>
          <div className="w-[240px] rounded-2xl border border-white bg-white/90 p-4 font-mono text-[11px] leading-5 shadow-xl shadow-sky-200/60">
            <div className="mb-2 flex items-center gap-2 font-sans text-xs font-semibold text-slate-500">
              <Code2 size={14} className="text-sky-500" />snippet.ts
            </div>
            <p><span className="text-sky-600">const</span> <span className="text-slate-700">notes</span> = <span className="text-sky-600">await</span></p>
            <p className="pl-3 text-slate-500">fetch(<span className="text-cyan-600">&quot;/api/notes&quot;</span>)</p>
          </div>
        </Layer>

        {/* progress */}
        <Layer x={370} y={290} z={110} depth={34} rotate={-2} delay={1.1}>
          <div className="lp-glass flex w-[185px] items-center gap-3 rounded-2xl p-4">
            <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0">
              <circle cx="28" cy="28" r="22" fill="none" stroke="#e0f2fe" strokeWidth="6" />
              <circle cx="28" cy="28" r="22" fill="none" stroke="#0ea5e9" strokeWidth="6" strokeLinecap="round"
                strokeDasharray="138" strokeDashoffset="39" transform="rotate(-90 28 28)" />
            </svg>
            <div>
              <p className="flex items-center gap-1 text-lg font-bold text-slate-800">72%<TrendingUp size={14} className="text-sky-500" /></p>
              <p className="text-[11px] text-slate-400">Progress</p>
            </div>
          </div>
        </Layer>

        {/* sticky notes */}
        <Layer x={262} y={398} z={130} depth={38} rotate={6} delay={0.3}>
          <div className="w-[110px] rounded-md bg-amber-100 p-3 text-[11px] text-amber-800 shadow-lg shadow-amber-200/60">
            <StickyNote size={13} className="mb-1" />Ask mentor about deploy
          </div>
        </Layer>
        <Layer x={352} y={165} z={120} depth={36} rotate={-7} delay={1.7}>
          <div className="w-[100px] rounded-md bg-sky-100 p-3 text-[11px] text-sky-800 shadow-lg shadow-sky-200/60">
            <StickyNote size={13} className="mb-1" />Idea: weekly recap
          </div>
        </Layer>

        {/* geometric objects */}
        <Layer x={448} y={215} z={150} depth={44} delay={0.9}>
          <div className="h-14 w-14 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffffff,#7dd3fc_55%,#0ea5e9)] shadow-xl shadow-sky-300/60" />
        </Layer>
        <Layer x={215} y={14} z={70} depth={22} rotate={14} delay={1.2}>
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-white to-sky-200 shadow-lg shadow-sky-200" />
        </Layer>
        <Layer x={18} y={248} z={60} depth={20} delay={1.9}>
          <div className="h-12 w-12 rounded-full border-[6px] border-sky-200/90" />
        </Layer>
      </div>
    </div>
  );
}

/* ============ Hero.tsx ============ */


function Hero() {
  return (
    <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-32 sm:px-6 lg:min-h-screen lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pt-28">
      <div className="text-center lg:text-left">
        <span className="lp-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-[0.18em] text-sky-700">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
          YOUR PERSONAL WORKSPACE
        </span>

        <h1 className="mt-6 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
          Your Internship Journey, <span className="lp-gradient-text">Organized in One Place.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg lg:mx-0">
          Capture your ideas, manage your tasks, document your progress, and turn every internship
          experience into meaningful growth.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
          <Link
            href="/dashboard"
            className="lp-btn-shine group inline-flex items-center gap-2 rounded-2xl px-7 py-4 font-semibold text-white shadow-xl shadow-sky-200 transition hover:-translate-y-0.5 active:scale-95"
          >
            Enter My Workspace
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <button
            onClick={() => scrollToId("features")}
            className="lp-glass inline-flex items-center gap-2 rounded-2xl px-7 py-4 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:text-sky-600 active:scale-95"
          >
            Explore Features
            <ChevronDown size={18} />
          </button>
        </div>
      </div>

      <HeroScene />
    </section>
  );
}

/* ============ Features.tsx ============ */

const features = [
  { icon: NotebookText, title: "My Notes", desc: "Tempat menyimpan ide, catatan, dan informasi penting." },
  { icon: CalendarCheck, title: "Daily Log", desc: "Dokumentasi aktivitas magang sehari-hari." },
  { icon: ListChecks, title: "Tasks", desc: "Pengelolaan pekerjaan dan daftar tugas." },
  { icon: FolderKanban, title: "Projects", desc: "Dokumentasi proyek yang sedang dikerjakan." },
  { icon: Code2, title: "Code Snippets", desc: "Simpan potongan kode yang sering digunakan." },
  { icon: Bug, title: "Bug Tracker", desc: "Catat dan pantau bug sampai selesai." },
  { icon: Database, title: "Database Notes", desc: "Simpan dokumentasi struktur dan query database." },
  { icon: LibraryBig, title: "Documentation", desc: "Pusat dokumentasi untuk semua pembelajaranmu." },
  { icon: Star, title: "Favorites", desc: "Akses cepat ke catatan favorit." },
  { icon: Search, title: "Search", desc: "Cari informasi apa pun dengan cepat." },
];

function Features() {
  return (
    <section id="features" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-sky-600">FEATURES</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything your internship needs</h2>
        <p className="mt-4 text-slate-500">Sepuluh modul yang saling terhubung dalam satu workspace yang tenang dan rapi.</p>
      </Reveal>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <Reveal key={title} delay={(i % 4) * 80} className={i === 0 || i === 9 ? "lg:col-span-2" : ""}>
            <div className="lp-glass lp-lift group relative h-full overflow-hidden rounded-3xl p-6">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-100/70 transition-transform duration-500 group-hover:scale-150" />
              <div className="relative">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-lg shadow-sky-200 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ============ WhyInternNotes.tsx ============ */

const reasons = [
  { icon: Layers, title: "Satu tempat untuk semuanya", desc: "Catatan, tugas, kode, dan bug tidak lagi tercecer di banyak aplikasi dan file." },
  { icon: Sprout, title: "Bukti pertumbuhanmu", desc: "Setiap log harian menjadi rekam jejak yang bisa dipakai untuk laporan dan evaluasi magang." },
  { icon: Zap, title: "Cepat ditemukan", desc: "Search dan Favorites membuat informasi penting selalu dalam jangkauan." },
];

function WhyInternNotes() {
  return (
    <section id="why" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.2em] text-sky-600">WHY INTERNNOTES</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Dibuat karena magang terlalu berharga untuk dilupakan.</h2>
          <p className="mt-4 leading-relaxed text-slate-500">
            InternNotes lahir dari kebutuhan pribadi: merapikan semua yang dipelajari selama magang agar tidak hilang begitu saja.
          </p>
        </Reveal>
        <div className="space-y-4">
          {reasons.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 100}>
              <div className="lp-glass lp-lift flex gap-5 rounded-3xl p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-600"><Icon size={22} /></span>
                <div>
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">{desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============ Productivity.tsx ============ */

const steps = [
  { icon: PenLine, title: "Capture", desc: "Tulis ide dan catatan saat itu juga.", value: 90 },
  { icon: ListTodo, title: "Organize", desc: "Susun tugas dan prioritas harianmu.", value: 75 },
  { icon: FolderCheck, title: "Document", desc: "Rangkum proyek, bug, dan database.", value: 60 },
  { icon: Trophy, title: "Grow", desc: "Tinjau progres dan pelajaranmu.", value: 82 },
];

function Productivity() {
  return (
    <section className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-sky-600">PERSONAL PRODUCTIVITY</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Dari catatan kecil menjadi pertumbuhan nyata</h2>
      </Reveal>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, title, desc, value }, i) => (
          <Reveal key={title} delay={i * 90}>
            <div className="lp-glass lp-lift h-full rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg shadow-sky-200"><Icon size={20} /></span>
                <span className="text-xs font-semibold text-slate-400">0{i + 1}</span>
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{desc}</p>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-sky-100">
                <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-sky-600" style={{ width: `${value}%` }} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ============ WorkspacePreview.tsx ============ */

const nav = [LayoutDashboard, NotebookText, ListChecks, Bug];

function WorkspacePreview() {
  return (
    <section id="preview" className="relative z-10 mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-[0.2em] text-sky-600">WORKSPACE PREVIEW</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sekilas tampilan Dashboard</h2>
      </Reveal>

      <Reveal delay={100} className="mt-12">
        <div style={{ perspective: "1600px" }}>
          <div
            className="lp-glass mx-auto max-w-4xl rounded-[1.75rem] p-3 transition-transform duration-700 hover:[transform:rotateX(0deg)]"
            style={{ transform: "rotateX(8deg)", transformOrigin: "center top" }}
          >
            <div className="flex overflow-hidden rounded-2xl bg-white">
              <div className="hidden w-16 flex-col items-center gap-4 border-r border-slate-100 bg-sky-50/60 py-5 sm:flex">
                {nav.map((Icon, i) => (
                  <span key={i} className={`flex h-9 w-9 items-center justify-center rounded-xl ${i === 0 ? "bg-sky-500 text-white" : "text-slate-400"}`}><Icon size={17} /></span>
                ))}
              </div>
              <div className="flex-1 p-4 sm:p-6">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-400"><Search size={15} />Search notes...</div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {["Notes", "Tasks", "Bugs"].map((t, i) => (
                    <div key={t} className="rounded-2xl bg-sky-50 p-3 sm:p-4">
                      <p className="text-xl font-bold text-sky-700 sm:text-2xl">{[24, 8, 3][i]}</p>
                      <p className="text-xs text-slate-500">{t}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 space-y-2.5">
                  {["Setup REST API endpoint", "Weekly report draft", "Fix pagination bug"].map((t) => (
                    <div key={t} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 text-sm text-slate-600">
                      {t}<span className="h-2 w-2 rounded-full bg-sky-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ============ ClosingCta.tsx ============ */

function ClosingCta() {
  return (
    <section className="relative z-10 mx-auto max-w-5xl px-5 py-20 sm:px-6">
      <Reveal>
        <div className="lp-glass relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-white/80 to-sky-100/70 px-6 py-16 text-center sm:px-12">
          <div className="lp-drift absolute -left-16 -top-16 h-56 w-56 rounded-full bg-sky-200/60 blur-3xl" />
          <div className="relative">
            <h2 className="mx-auto max-w-xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Siap merapikan perjalanan magangmu?</h2>
            <p className="mx-auto mt-4 max-w-md text-slate-500">Workspace-mu sudah menunggu. Mulai catat hari ini.</p>
            <Link
              href="/dashboard"
              className="lp-btn-shine group mt-8 inline-flex items-center gap-2 rounded-2xl px-8 py-4 font-semibold text-white shadow-xl shadow-sky-200 transition hover:-translate-y-0.5 active:scale-95"
            >
              Enter My Workspace
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ============ Footer.tsx ============ */

function Footer() {
  return (
    <footer className="relative z-10 border-t border-slate-100 px-6 py-10 text-center">
      <div className="flex items-center justify-center gap-2 font-semibold text-slate-800">
        <NotebookPen size={16} className="text-sky-500" />InternNotes
      </div>
      <p className="mt-2 text-sm text-slate-400">Made for my internship journey.</p>
    </footer>
  );
}

/* ============ PAGE ============ */
export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-white text-slate-800">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Background />
      <Navbar />
      <Hero />
      <Features />
      <WhyInternNotes />
      <Productivity />
      <WorkspacePreview />
      <ClosingCta />
      <Footer />
    </main>
  );
}