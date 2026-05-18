"use client";

import { useState } from "react";
import { useIncidents } from "@/hooks/useIncidents";
import IncidentFeed from "@/components/incidents/IncidentFeed";
import IncidentSeverityBadge from "@/components/incidents/IncidentSeverityBadge";
import type { IncidentStatus, IncidentSeverity, IncidentType } from "@shared/types/incident";
import { INCIDENT_TYPE_LABELS } from "@shared/constants";

export default function IncidentsPage() {
  const { incidents, incidentSummary, isLoading } = useIncidents();
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | "all">("all");
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | "all">("all");
  const [typeFilter, setTypeFilter] = useState<IncidentType | "all">("all");

  const filtered = incidents
    .filter((i) => statusFilter === "all" || i.status === statusFilter)
    .filter((i) => severityFilter === "all" || i.severity === severityFilter)
    .filter((i) => typeFilter === "all" || i.type === typeFilter);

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
            Incidents
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {incidentSummary.open} open · {incidentSummary.critical} critical
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <SummaryCard label="Total" value={incidentSummary.total} color="text-text-primary" />
        <SummaryCard label="Open" value={incidentSummary.open} color="text-status-idle" />
        <SummaryCard label="Investigating" value={incidentSummary.investigating} color="text-status-info" />
        <SummaryCard label="Resolved" value={incidentSummary.resolved} color="text-status-active" />
        <SummaryCard label="Critical" value={incidentSummary.critical} color="text-status-emergency" />
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Status */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | "all")}
          className="bg-bg-surface border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>

        {/* Severity */}
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as IncidentSeverity | "all")}
          className="bg-bg-surface border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        {/* Type */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as IncidentType | "all")}
          className="bg-bg-surface border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent"
        >
          <option value="all">All Types</option>
          {Object.entries(INCIDENT_TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        {/* Count */}
        <span className="text-xs text-text-muted ml-auto">
          Showing {filtered.length} of {incidents.length}
        </span>
      </div>

      {/* Feed */}
      <IncidentFeed incidents={filtered} />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card p-4 text-center">
      <p className={`text-2xl font-extrabold ${color}`}>{value}</p>
      <p className="text-xs text-text-muted uppercase tracking-wider mt-1">{label}</p>
    </div>
  );
}
