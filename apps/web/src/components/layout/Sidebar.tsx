"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS = [
  { href: "/overview", label: "Overview", icon: "◈" },
  { href: "/map", label: "Live Map", icon: "◉" },
  { href: "/guards", label: "Guards", icon: "⚑" },
  { href: "/shifts", label: "Shifts", icon: "⏱" },
  { href: "/incidents", label: "Incidents", icon: "⚠" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`flex flex-col bg-bg-surface border-r border-bg-elevated transition-all duration-300 ${
        collapsed ? "w-16" : "w-56"
      }`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-bg-elevated">
        {collapsed ? (
          <span className="text-accent text-xl font-extrabold mx-auto">G</span>
        ) : (
          <div className="flex items-center justify-between w-full">
            <span className="font-display text-lg font-extrabold text-text-primary tracking-tight">
              Guard<span className="text-accent">Track</span>
            </span>
            <button
              onClick={onToggle}
              className="w-7 h-7 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted hover:text-text-primary transition-colors text-xs"
            >
              ◁
            </button>
          </div>
        )}
      </div>

      {/* Collapsed toggle */}
      {collapsed && (
        <button
          onClick={onToggle}
          className="h-10 flex items-center justify-center border-b border-bg-elevated text-text-muted hover:text-text-primary transition-colors text-xs"
        >
          ▷
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-button transition-colors ${
                collapsed ? "justify-center px-2 py-3" : "px-3 py-2.5"
              } ${
                isActive
                  ? "bg-accent/10 text-accent"
                  : "text-text-muted hover:text-text-primary hover:bg-bg-elevated/50"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <span className={`text-base ${isActive ? "text-accent" : ""}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className="text-sm font-semibold">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-bg-elevated">
        {collapsed ? (
          <div className="w-8 h-8 rounded-full bg-bg-elevated mx-auto" />
        ) : (
          <button
            onClick={async () => {
              const { db } = await import("@/lib/instant");
              await db.auth.signOut();
              window.location.href = "/login";
            }}
            className="w-full text-left text-xs text-text-muted hover:text-status-emergency transition-colors"
          >
            Sign Out
          </button>
        )}
      </div>
    </aside>
  );
}
