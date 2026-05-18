"use client";

import { useGuards } from "@/hooks/useGuards";
import { useActiveShifts } from "@/hooks/useActiveShifts";
import { useIncidents } from "@/hooks/useIncidents";
import { usePresence } from "@/hooks/usePresence";
import GuardStatusBadge from "@/components/guards/GuardStatusBadge";
import IncidentSeverityBadge from "@/components/incidents/IncidentSeverityBadge";
import StatusDot from "@/components/shared/StatusDot";
import { timeAgo, formatTimestamp } from "@shared/utils/time";

export default function OverviewPage() {
  const { guards, isLoading: guardsLoading } = useGuards();
  const { activeShifts, shiftSummary } = useActiveShifts();
  const { incidents, incidentSummary, isLoading: incidentsLoading } = useIncidents();
  const { onlineCount } = usePresence();

  const isLoading = guardsLoading || incidentsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
          Overview
        </h1>
        <p className="text-text-muted text-sm mt-1">
          Real-time status of all operations
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Guards Online */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Guards Online
            </span>
            <StatusDot status="active" />
          </div>
          <p className="text-3xl font-extrabold text-accent">
            {onlineCount}
          </p>
          <p className="text-text-muted text-xs mt-1">
            of {guards.length} total
          </p>
        </div>

        {/* Active Shifts */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Active Shifts
            </span>
            <StatusDot status="active" />
          </div>
          <p className="text-3xl font-extrabold text-status-active">
            {shiftSummary.active}
          </p>
          <p className="text-text-muted text-xs mt-1">
            {shiftSummary.scheduled} scheduled
          </p>
        </div>

        {/* Open Incidents */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Open Incidents
            </span>
            <StatusDot status={incidentSummary.open > 0 ? "idle" : "active"} />
          </div>
          <p className="text-3xl font-extrabold text-status-idle">
            {incidentSummary.open}
          </p>
          <p className="text-text-muted text-xs mt-1">
            {incidentSummary.critical} critical
          </p>
        </div>

        {/* Today&apos;s Incidents */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider">
              Today
            </span>
            <StatusDot status="active" />
          </div>
          <p className="text-3xl font-extrabold text-text-primary">
            {incidentSummary.todayCount}
          </p>
          <p className="text-text-muted text-xs mt-1">
            incidents reported
          </p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Guards */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
          <div className="px-5 py-4 border-b border-bg-elevated">
            <h2 className="font-display font-bold text-text-primary">
              Active Guards
            </h2>
          </div>
          <div className="divide-y divide-bg-elevated max-h-96 overflow-y-auto">
            {guards.filter((g) => g.status === "active" || g.status === "emergency").length === 0 ? (
              <div className="px-5 py-8 text-center text-text-muted text-sm">
                No active guards
              </div>
            ) : (
              guards
                .filter((g) => g.status === "active" || g.status === "emergency")
                .map((guard) => (
                  <div
                    key={guard.id}
                    className="px-5 py-3 flex items-center justify-between hover:bg-bg-elevated/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-bg-elevated flex items-center justify-center text-xs font-bold text-accent">
                        {guard.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-text-primary">
                          {guard.name}
                        </p>
                        <p className="text-xs text-text-muted">
                          #{guard.badgeNumber} · {guard.zone || "Unassigned"}
                        </p>
                      </div>
                    </div>
                    <GuardStatusBadge status={guard.status} />
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
          <div className="px-5 py-4 border-b border-bg-elevated flex items-center justify-between">
            <h2 className="font-display font-bold text-text-primary">
              Recent Incidents
            </h2>
            <span className="text-xs text-text-muted">
              {incidents.length} total
            </span>
          </div>
          <div className="divide-y divide-bg-elevated max-h-96 overflow-y-auto">
            {incidents.length === 0 ? (
              <div className="px-5 py-8 text-center text-text-muted text-sm">
                No incidents reported
              </div>
            ) : (
              incidents.slice(0, 10).map((incident) => (
                <div
                  key={incident.id}
                  className="px-5 py-3 hover:bg-bg-elevated/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-semibold text-text-primary truncate max-w-[70%]">
                      {incident.title}
                    </p>
                    <IncidentSeverityBadge severity={incident.severity} />
                  </div>
                  <div className="flex items-center gap-2 text-xs text-text-muted">
                    <span className="uppercase">{incident.type}</span>
                    <span>·</span>
                    <span>{timeAgo(incident.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
