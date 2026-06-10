// Top navbar: sidebar toggle, search, notification bell, theme switch, user block.
// The bell shows the admin's total pending approvals (role requests +
// reactivation requests) and links to Settings, where they're reviewed.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, LogOut, Bell, Search } from "lucide-react";

import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { roleRequestService } from "../../api/roleRequestService";
import { reactivationService } from "../../api/reactivationService";

export default function Navbar({ onToggleSidebar, title }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);

  // Admins: count all pending approvals across the project (role + reactivation).
  useEffect(() => {
    if (!isAdmin) {
      setPendingCount(0);
      return;
    }
    let active = true;
    const refresh = () => {
      Promise.all([
        roleRequestService.getPending().catch(() => []),
        reactivationService.getPending().catch(() => []),
      ]).then(([roles, reacts]) => {
        if (active) setPendingCount(roles.length + reacts.length);
      });
    };
    refresh();
    const id = setInterval(refresh, 20000); // keep the badge fresh
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [isAdmin]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 dark:border-zinc-800 dark:bg-zinc-900 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Menu size={20} />
        </button>
        <h1 className="hidden font-display text-lg font-bold text-zinc-800 dark:text-zinc-50 sm:block">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative hidden md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            placeholder="Search here..."
            onKeyDown={(e) => e.key === "Enter" && navigate("/employees")}
            className="w-56 rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        {/* Notification bell — admins only have approvals to act on */}
        {isAdmin && (
          <button
            onClick={() => navigate("/settings")}
            className="relative rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Pending approvals"
            title={pendingCount > 0 ? `${pendingCount} pending approval(s)` : "No pending approvals"}
          >
            <Bell size={19} />
            {pendingCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </button>
        )}

        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <div className="flex items-center gap-2 rounded-lg px-2 py-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-200">
            {(user?.email?.[0] || "U").toUpperCase()}
          </div>
          <div className="hidden text-left leading-tight sm:block">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              {user?.role === "admin" ? "Admin User" : "User"}
            </p>
            <p className="text-[11px] capitalize text-zinc-400">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
