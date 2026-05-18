"use client";

import { use, useState } from "react";
import { useIncidentById } from "@/hooks/useIncidentById";
import IncidentSeverityBadge from "@/components/incidents/IncidentSeverityBadge";
import IncidentResolveForm from "@/components/incidents/IncidentResolveForm";
import { formatTimestamp, timeAgo } from "@shared/utils/time";
import { formatCoordinates } from "@shared/utils/geo";
import { INCIDENT_TYPE_LABELS } from "@shared/constants";
import Link from "next/link";

export default function IncidentDetailPage({
  params,
}: {
  params: Promise<{ incidentId: string }>;
}) {
  const { incidentId } = use(params);
  const { incident, guard, isLoading } = useIncidentById(incidentId);
  const [showResolveForm, setShowResolveForm] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-text-muted text-lg">Incident not found</p>
        <Link
          href="/incidents"
          className="text-accent hover:text-accent-hover text-sm font-bold"
        >
          ← Back to Incidents
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Back */}
      <Link
        href="/incidents"
        className="inline-flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-bold transition-colors"
      >
        ← Back to Incidents
      </Link>

      {/* Header */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight mb-2">
              {incident.title}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <IncidentSeverityBadge severity={incident.severity} />
              <span className="px-2 py-0.5 rounded-badge text-xs font-bold text-text-muted bg-bg-elevated border border-bg-elevated uppercase">
                {INCIDENT_TYPE_LABELS[incident.type] || incident.type}
              </span>
              <span
                className={`px-2 py-0.5 rounded-badge text-xs font-bold uppercase border ${
                  incident.status === "open"
                    ? "border-status-idle text-status-idle"
                    : incident.status === "investigating"
                    ? "border-status-info text-status-info"
                    : incident.status === "resolved"
                    ? "border-status-active text-status-active"
                    : "border-text-muted text-text-muted"
                }`}
              >
                {incident.status}
              </span>
            </div>
          </div>

          {/* Resolve Button */}
          {(incident.status === "open" || incident.status === "investigating") && (
            <button
              onClick={() => setShowResolveForm(!showResolveForm)}
              className="bg-accent hover:bg-accent-hover text-bg font-bold px-4 py-2 rounded-button text-sm transition-colors"
            >
              Resolve
            </button>
          )}
        </div>

        {/* Description */}
        {incident.description && (
          <div className="mb-6">
            <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">
              Description
            </p>
            <p className="text-text-primary text-sm leading-relaxed">
              {incident.description}
            </p>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Detail label="Reported By" value={guard?.name || "Unknown"} sub={`#${guard?.badgeNumber || "—"}`} />
          <Detail label="Time" value={formatTimestamp(incident.createdAt)} sub={timeAgo(incident.createdAt)} />
          <Detail label="Location" value={formatCoordinates(incident.lat, incident.lng)} />
          <Detail label="Shift" value={incident.shiftId?.slice(0, 8) + "..." || "—"} />
        </div>
      </div>

      {/* Resolve Form */}
      {showResolveForm && (
        <div className="animate-slide-up">
          <IncidentResolveForm
            incidentId={incident.id}
            currentStatus={incident.status}
            onResolved={() => setShowResolveForm(false)}
          />
        </div>
      )}

      {/* Resolution Info */}
      {incident.status === "resolved" && incident.resolvedBy && (
        <div className="bg-bg-surface border border-status-active/30 rounded-card p-6">
          <h2 className="font-display font-bold text-status-active mb-3">
            Resolved
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Detail label="Resolved By" value={incident.resolvedBy} />
            {incident.resolvedAt && (
              <Detail label="Resolved At" value={formatTimestamp(incident.resolvedAt)} />
            )}
          </div>
          {incident.resolutionNotes && (
            <div className="mt-4">
              <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">
                Notes
              </p>
              <p className="text-sm text-text-primary">{incident.resolutionNotes}</p>
            </div>
          )}
        </div>
      )}

      {/* Photos */}
      {incident.photoUrls && incident.photoUrls.length > 0 && (
        <div className="bg-bg-surface border border-bg-elevated rounded-card p-6">
          <h2 className="font-display font-bold text-text-primary mb-4">
            Attachments ({incident.photoUrls.length})
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {incident.photoUrls.map((url, i) => (
              <div
                key={i}
                className="aspect-square bg-bg-elevated rounded-card flex items-center justify-center border border-bg-elevated"
              >
                <span className="text-text-disabled text-sm">Photo {i + 1}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div>
      <p className="text-xs text-text-muted uppercase tracking-wider mb-0.5">
        {label}
      </p>
      <p className="text-sm font-semibold text-text-primary">{value}</p>
      {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
    </div>
  );
}
