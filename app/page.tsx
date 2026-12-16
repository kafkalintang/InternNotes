
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold text-sky-600">
          InternNotes.
        </h1>

        <Link
          href="/dashboard"
          className="rounded-xl bg-sky-500 px-5 py-3 text-white hover:bg-sky-600"
        >
          Open Workspace
        </Link>
      </nav>

      <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 rounded-full bg-sky-100 px-4 py-2 text-sm text-sky-700">
          Your Internship Companion
        </p>

        <h2 className="max-w-3xl text-5xl font-bold leading-tight">
          Organize Your Work.
          <span className="text-sky-500">
            {" "}Capture Your Growth.
          </span>
        </h2>

        <p className="mt-6 max-w-xl text-slate-500">
          A personal workspace to organize your notes,
          daily logs, tasks, projects, and everything
          you learn throughout your internship.
        </p>

        <Link
          href="/dashboard"
          className="mt-8 rounded-xl bg-sky-500 px-8 py-4 font-semibold text-white shadow-lg shadow-sky-100 hover:bg-sky-600"
        >
          Get Started →
        </Link>
      </section>

    </main>
  );
}
