"use client";

import { db } from "@/lib/instant";
import { usePresence } from "@/hooks/usePresence";
import { useIncidents } from "@/hooks/useIncidents";

export default function Topbar() {
  const { onlineCount } = usePresence();
  const { incidentSummary } = useIncidents();
  const { user } = db.useAuth();

  const email = user?.email || "";
  const initials = email
    ? email.slice(0, 2).toUpperCase()
    : "??";

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-bg-elevated bg-bg-surface/80 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-status-active animate-pulse-dot" />
          <span className="text-xs font-bold text-text-muted">
            {onlineCount} guard{onlineCount !== 1 ? "s" : ""} online
          </span>
        </div>

        <div className="w-px h-4 bg-bg-elevated" />

        {incidentSummary.open > 0 && (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-status-idle" />
            <span className="text-xs font-bold text-status-idle">
              {incidentSummary.open} open incident{incidentSummary.open !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {incidentSummary.critical > 0 && (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-status-emergency animate-pulse-dot" />
            <span className="text-xs font-bold text-status-emergency">
              {incidentSummary.critical} critical
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs text-text-muted hidden md:block">
          {email}
        </span>
        <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-xs font-bold text-accent">
          {initials}
        </div>
      </div>
    </header>
  );
}
