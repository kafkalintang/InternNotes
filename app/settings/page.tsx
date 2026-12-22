
"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import {
  Settings,
  User,
  Palette,
  Bell,
  Database,
  ShieldCheck,
  Monitor,
  Moon,
  Sun,
  Laptop,
  Save,
  RotateCcw,
  Download,
  Trash2,
  Info,
  Check,
  ChevronRight,
  Globe,
  Clock,
  LayoutDashboard,
  Sparkles,
  HardDrive,
  CircleHelp,
} from "lucide-react";

type SettingsData = {
  fullName: string;
  email: string;
  role: string;
  theme: string;
  language: string;
  dateFormat: string;
  startPage: string;
  compactMode: boolean;
  emailNotifications: boolean;
  taskReminders: boolean;
  weeklySummary: boolean;
  desktopNotifications: boolean;
};

const DEFAULT_SETTINGS: SettingsData = {
  fullName: "",
  email: "",
  role: "Developer Intern",
  theme: "light",
  language: "English",
  dateFormat: "DD/MM/YYYY",
  startPage: "Dashboard",
  compactMode: false,
  emailNotifications: true,
  taskReminders: true,
  weeklySummary: false,
  desktopNotifications: true,
};

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "general", label: "General", icon: Settings },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "storage", label: "Data & Storage", icon: Database },
  { id: "about", label: "About", icon: Info },
];

export default function SettingsPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("profile");
  const [settings, setSettings] = useState<SettingsData>(
    DEFAULT_SETTINGS
  );
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(
        "internnotes-settings"
      );

      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
        });
      }
    } catch (error) {
      console.error("Gagal membaca pengaturan:", error);
    }

    setLoaded(true);
  }, []);

  const updateSetting = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setSaved(false);
  };

  const saveSettings = () => {
    localStorage.setItem(
      "internnotes-settings",
      JSON.stringify(settings)
    );

    setSaved(true);
  };

  const resetSettings = () => {
    const confirmed = window.confirm(
      "Reset semua pengaturan ke pengaturan default?"
    );

    if (!confirmed) return;

    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(
      "internnotes-settings",
      JSON.stringify(DEFAULT_SETTINGS)
    );
    setSaved(true);
  };

  const exportData = () => {
    const keys = [
      "internnotes-my-notes",
      "internnotes-projects",
      "internnotes-tasks",
      "internnotes-code-snippets",
      "internnotes-bug-tracker",
      "internnotes-database-notes",
      "internnotes-documentation",
      "internnotes-settings",
    ];

    const data: Record<string, unknown> = {};

    keys.forEach((key) => {
      const value = localStorage.getItem(key);

      if (value) {
        try {
          data[key] = JSON.parse(value);
        } catch {
          data[key] = value;
        }
      }
    });

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "internnotes-backup.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearWorkspace = () => {
    const confirmed = window.confirm(
      "PERINGATAN: Semua data InternNotes yang tersimpan di browser ini akan dihapus. Lanjutkan?"
    );

    if (!confirmed) return;

    const keys = [
      "internnotes-my-notes",
      "internnotes-projects",
      "internnotes-tasks",
      "internnotes-code-snippets",
      "internnotes-bug-tracker",
      "internnotes-database-notes",
      "internnotes-documentation",
      "internnotes-settings",
    ];

    keys.forEach((key) => localStorage.removeItem(key));

    setSettings(DEFAULT_SETTINGS);
    alert("Data workspace berhasil dihapus.");
    window.location.reload();
  };

  const toggle = (
    key: keyof SettingsData,
    value: boolean
  ) => {
    updateSetting(key, value);
  };

  const SettingToggle = ({
    title,
    description,
    checked,
    onChange,
  }: {
    title: string;
    description: string;
    checked: boolean;
    onChange: (value: boolean) => void;
  }) => (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">
          {title}
        </p>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onChange(!checked)}
        aria-pressed={checked}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-sky-500" : "bg-slate-200"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const SelectField = ({
    label,
    value,
    options,
    onChange,
  }: {
    label: string;
    value: string;
    options: string[];
    onChange: (value: string) => void;
  }) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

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
              <Settings size={16} />
              <span>Workspace</span>
              <span className="text-slate-300">/</span>
              <span>Settings</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
              Settings
            </h1>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Manage your workspace preferences and
              application settings.
            </p>
          </div>

          {!loaded ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-sky-100 border-t-sky-500" />
              <p className="mt-3 text-sm text-slate-500">
                Loading settings...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
              {/* SETTINGS SIDEBAR */}
              <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Preferences
                </p>

                <div className="space-y-1">
                  {SECTIONS.map((section) => {
                    const Icon = section.icon;
                    const active =
                      activeSection === section.id;

                    return (
                      <button
                        key={section.id}
                        onClick={() =>
                          setActiveSection(section.id)
                        }
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                          active
                            ? "bg-sky-50 text-sky-600"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon size={17} />
                          {section.label}
                        </span>
                        {active && (
                          <ChevronRight size={16} />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-xl bg-gradient-to-br from-sky-50 to-blue-50 p-4">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sky-500 shadow-sm">
                    <Sparkles size={18} />
                  </div>
                  <p className="text-xs font-bold text-slate-700">
                    InternNotes Workspace
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                    Your personal space to stay organized
                    and productive.
                  </p>
                </div>
              </aside>

              {/* SETTINGS CONTENT */}
              <div className="min-w-0 space-y-5">
                {/* PROFILE */}
                {activeSection === "profile" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <User size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            Profile Settings
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Manage your personal information.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mb-6 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-xl font-bold text-sky-600">
                        {settings.fullName
                          ? settings.fullName
                              .charAt(0)
                              .toUpperCase()
                          : "U"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          {settings.fullName || "Your Name"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {settings.role}
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={settings.fullName}
                          onChange={(e) =>
                            updateSetting(
                              "fullName",
                              e.target.value
                            )
                          }
                          placeholder="Enter your name"
                          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={settings.email}
                          onChange={(e) =>
                            updateSetting(
                              "email",
                              e.target.value
                            )
                          }
                          placeholder="Enter your email"
                          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Role / Position
                        </label>
                        <input
                          type="text"
                          value={settings.role}
                          onChange={(e) =>
                            updateSetting(
                              "role",
                              e.target.value
                            )
                          }
                          placeholder="Your role"
                          className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-50"
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* APPEARANCE */}
                {activeSection === "appearance" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-500">
                          <Palette size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            Appearance
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Customize how InternNotes looks.
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      Theme Preference
                    </p>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        {
                          value: "light",
                          label: "Light",
                          icon: Sun,
                        },
                        {
                          value: "dark",
                          label: "Dark",
                          icon: Moon,
                        },
                        {
                          value: "system",
                          label: "System",
                          icon: Laptop,
                        },
                      ].map((theme) => {
                        const Icon = theme.icon;
                        const active =
                          settings.theme === theme.value;

                        return (
                          <button
                            key={theme.value}
                            onClick={() =>
                              updateSetting(
                                "theme",
                                theme.value
                              )
                            }
                            className={`rounded-xl border p-4 text-left transition ${
                              active
                                ? "border-sky-400 bg-sky-50 ring-2 ring-sky-100"
                                : "border-slate-200 hover:border-sky-200"
                            }`}
                          >
                            <Icon
                              size={21}
                              className={
                                active
                                  ? "text-sky-600"
                                  : "text-slate-400"
                              }
                            />
                            <p className="mt-3 text-sm font-bold text-slate-700">
                              {theme.label}
                            </p>
                            {active && (
                              <span className="mt-2 flex items-center gap-1 text-xs text-sky-600">
                                <Check size={13} />
                                Selected
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <SettingToggle
                        title="Compact Mode"
                        description="Reduce spacing to display more content."
                        checked={settings.compactMode}
                        onChange={(value) =>
                          toggle("compactMode", value)
                        }
                      />
                    </div>
                  </section>
                )}

                {/* GENERAL */}
                {activeSection === "general" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                          <Globe size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            General Preferences
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Configure your workspace preferences.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <SelectField
                        label="Language"
                        value={settings.language}
                        options={[
                          "English",
                          "Bahasa Indonesia",
                        ]}
                        onChange={(value) =>
                          updateSetting("language", value)
                        }
                      />

                      <SelectField
                        label="Date Format"
                        value={settings.dateFormat}
                        options={[
                          "DD/MM/YYYY",
                          "MM/DD/YYYY",
                          "YYYY-MM-DD",
                        ]}
                        onChange={(value) =>
                          updateSetting("dateFormat", value)
                        }
                      />

                      <SelectField
                        label="Default Start Page"
                        value={settings.startPage}
                        options={[
                          "Dashboard",
                          "Notes",
                          "Tasks",
                          "Projects",
                        ]}
                        onChange={(value) =>
                          updateSetting("startPage", value)
                        }
                      />
                    </div>
                  </section>
                )}

                {/* NOTIFICATIONS */}
                {activeSection === "notifications" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                          <Bell size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            Notifications
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Control your notification preferences.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      <SettingToggle
                        title="Email Notifications"
                        description="Receive important updates through email."
                        checked={settings.emailNotifications}
                        onChange={(value) =>
                          toggle("emailNotifications", value)
                        }
                      />

                      <SettingToggle
                        title="Task Reminders"
                        description="Get reminders for upcoming tasks and deadlines."
                        checked={settings.taskReminders}
                        onChange={(value) =>
                          toggle("taskReminders", value)
                        }
                      />

                      <SettingToggle
                        title="Weekly Summary"
                        description="Receive a weekly summary of workspace activity."
                        checked={settings.weeklySummary}
                        onChange={(value) =>
                          toggle("weeklySummary", value)
                        }
                      />

                      <SettingToggle
                        title="Desktop Notifications"
                        description="Allow browser desktop notifications."
                        checked={settings.desktopNotifications}
                        onChange={(value) =>
                          toggle("desktopNotifications", value)
                        }
                      />
                    </div>

                    <p className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                      Notification preferences are saved locally.
                      Actual email and browser notifications require
                      additional integration.
                    </p>
                  </section>
                )}

                {/* STORAGE */}
                {activeSection === "storage" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                          <Database size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            Data & Storage
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Manage your locally stored workspace data.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                          <HardDrive size={19} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-700">
                            Browser Local Storage
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Your workspace data is stored in this browser.
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700">
                        Data is stored locally and is not automatically
                        synchronized across devices.
                      </div>
                    </div>

                    <div className="mt-6 space-y-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-bold text-slate-700">
                            Export Workspace Data
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Download a JSON backup of your workspace.
                          </p>
                        </div>

                        <button
                          onClick={exportData}
                          className="flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-600 transition hover:bg-sky-100"
                        >
                          <Download size={16} />
                          Export Backup
                        </button>
                      </div>

                      <div className="border-t border-slate-100 pt-5">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div>
                            <p className="text-sm font-bold text-rose-600">
                              Clear Workspace Data
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Permanently delete all locally stored workspace data.
                            </p>
                          </div>

                          <button
                            onClick={clearWorkspace}
                            className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
                          >
                            <Trash2 size={16} />
                            Clear Data
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* ABOUT */}
                {activeSection === "about" && (
                  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 border-b border-slate-100 pb-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
                          <Info size={21} />
                        </div>
                        <div>
                          <h2 className="text-base font-bold text-slate-800">
                            About InternNotes
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Information about your workspace.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 p-6 text-white">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                        <LayoutDashboard size={28} />
                      </div>

                      <h3 className="mt-5 text-2xl font-bold">
                        InternNotes
                      </h3>

                      <p className="mt-2 max-w-md text-sm leading-6 text-sky-50">
                        Your personal developer workspace to organize
                        notes, manage projects, track tasks, and
                        document your technical journey.
                      </p>

                      <div className="mt-5 inline-flex rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold">
                        Developer Workspace
                      </div>
                    </div>

                    <div className="mt-6 divide-y divide-slate-100">
                      <div className="flex items-center justify-between py-4">
                        <span className="text-sm text-slate-500">
                          Application
                        </span>
                        <span className="text-sm font-semibold text-slate-700">
                          InternNotes
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-4">
                        <span className="text-sm text-slate-500">
                          Version
                        </span>
                        <span className="text-sm font-semibold text-slate-700">
                          1.0.0
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-4">
                        <span className="text-sm text-slate-500">
                          Platform
                        </span>
                        <span className="text-sm font-semibold text-slate-700">
                          Web Application
                        </span>
                      </div>

                      <div className="flex items-center justify-between py-4">
                        <span className="text-sm text-slate-500">
                          Technology
                        </span>
                        <span className="text-sm font-semibold text-slate-700">
                          Next.js & Tailwind CSS
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* ACTIONS */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <button
                    onClick={resetSettings}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <RotateCcw size={16} />
                    Reset Settings
                  </button>

                  <div className="flex items-center gap-3">
                    {saved && (
                      <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                        <Check size={15} />
                        Saved successfully
                      </span>
                    )}

                    <button
                      onClick={saveSettings}
                      className="flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:bg-sky-600"
                    >
                      <Save size={16} />
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-10 border-t border-slate-200 py-5 text-center">
            <p className="text-xs text-slate-400">
              InternNotes Settings · Make your workspace your own.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
