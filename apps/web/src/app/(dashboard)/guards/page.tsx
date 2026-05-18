"use client";

import { useState } from "react";
import { useGuards } from "@/hooks/useGuards";
import GuardList from "@/components/guards/GuardList";
import GuardStatusBadge from "@/components/guards/GuardStatusBadge";
import type { GuardStatus } from "@shared/types/guard";

type FilterStatus = "all" | GuardStatus;

export default function GuardsPage() {
  const { guards, isLoading } = useGuards();
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [search, setSearch] = useState("");

  const filtered = guards
    .filter((g) => filter === "all" || g.status === filter)
    .filter(
      (g) =>
        search === "" ||
        g.name.toLowerCase().includes(search.toLowerCase()) ||
        g.badgeNumber.includes(search) ||
        (g.zone && g.zone.toLowerCase().includes(search.toLowerCase()))
    );

  const statusCounts = {
    all: guards.length,
    active: guards.filter((g) => g.status === "active").length,
    idle: guards.filter((g) => g.status === "idle").length,
    offline: guards.filter((g) => g.status === "offline").length,
    emergency: guards.filter((g) => g.status === "emergency").length,
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
            Guards
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {guards.length} registered guards
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-disabled text-sm">
            🔍
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, badge, or zone..."
            className="w-full bg-bg-surface border border-bg-elevated rounded-button pl-9 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent transition-colors"
          />
        </div>

        {/* Status Filter Pills */}
        {(["all", "active", "idle", "offline", "emergency"] as FilterStatus[]).map(
          (status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-badge text-xs font-bold border transition-colors ${
                filter === status
                  ? "bg-bg-elevated border-accent text-accent"
                  : "bg-bg-surface border-bg-elevated text-text-muted hover:text-text-secondary"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              <span className="ml-1 opacity-60">{statusCounts[status]}</span>
            </button>
          )
        )}
      </div>

      {/* Table */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-bg-elevated">
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Guard
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Badge
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Zone
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Role
              </th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Status
              </th>
              <th className="text-right px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">
                Last Ping
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-bg-elevated">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-text-muted text-sm">
                  No guards found
                </td>
              </tr>
            ) : (
              filtered.map((guard) => (
                <tr
                  key={guard.id}
                  className="hover:bg-bg-elevated/30 transition-colors cursor-pointer"
                  onClick={() => (window.location.href = `/guards/${guard.id}`)}
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-xs font-bold text-accent">
                        {guard.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                      </div>
                      <span className="text-sm font-semibold text-text-primary">
                        {guard.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm text-text-secondary font-mono">
                    {guard.badgeNumber}
                  </td>
                  <td className="px-5 py-3 text-sm text-text-muted">
                    {guard.zone || "—"}
                  </td>
                  <td className="px-5 py-3 text-sm text-text-muted capitalize">
                    {guard.role}
                  </td>
                  <td className="px-5 py-3">
                    <GuardStatusBadge status={guard.status} />
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-text-muted font-mono">
                    {guard.lastPingAt ? `${Math.round((Date.now() - guard.lastPingAt) / 1000)}s ago` : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
