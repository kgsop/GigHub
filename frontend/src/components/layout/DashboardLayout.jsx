import { useState } from "react";
import { Outlet, Link } from "react-router-dom";
import { Menu, Home } from "lucide-react";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ links = [], title = "Dashboard" }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-void text-ink-primary">
      <Sidebar
        links={links}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-abyss/80 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-card text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold text-white sm:text-xl">
              {title}
            </h1>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-cyan/40 hover:text-white transition-colors"
          >
            <Home className="h-3.5 w-3.5 text-cyan" />
            Marketplace Home
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
