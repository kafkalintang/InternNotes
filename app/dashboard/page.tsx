
"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import Dashboard from "@/components/Dashboard";

export default function DashboardPage() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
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

        <Dashboard />
      </div>
    </div>
  );
}
