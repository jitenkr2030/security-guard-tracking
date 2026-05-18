import type { Incident } from "@shared/types/incident";
import IncidentSeverityBadge from "./IncidentSeverityBadge";
import { INCIDENT_TYPE_LABELS } from "@shared/constants";
import { timeAgo, formatTimestamp } from "@shared/utils/time";

interface IncidentCardProps {
  incident: Incident & { guardName?: string };
  onClick?: () => void;
}

/**
 * Incident card used in feeds, lists, and detail panels.
 * Shows severity bar, title, type, guard name, and time.
 */
export default function IncidentCard({ incident, onClick }: IncidentCardProps) {
  const severityColors: Record<string, string> = {
    low: "#22c55e",
    medium: "#f59e0b",
    high: "#f97316",
    critical: "#ef4444",
  };
  const color = severityColors[incident.severity] || "#7a7570";
  const typeLabel = INCIDENT_TYPE_LABELS[incident.type] || incident.type;

  return (
    <div
      className="flex items-stretch cursor-pointer hover:bg-bg-elevated/30 transition-colors"
      onClick={onClick}
    >
      {/* Severity Bar */}
      <div
        className="w-1 shrink-0"
        style={{ backgroundColor: color }}
      />

      {/* Content */}
      <div className="flex-1 px-4 py-3 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-semibold text-text-primary truncate">
            {incident.title}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-1.5 py-0.5 bg-bg-elevated rounded">
            {typeLabel}
          </span>
          <IncidentSeverityBadge severity={incident.severity} />
          {incident.guardName && (
            <span className="text-[10px] text-text-disabled">
              by {incident.guardName}
            </span>
          )}
        </div>
      </div>

      {/* Time & Status */}
      <div className="flex flex-col items-end justify-between py-3 pl-3 shrink-0">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider ${
            incident.status === "open"
              ? "text-status-idle"
              : incident.status === "investigating"
              ? "text-status-info"
              : incident.status === "resolved"
              ? "text-status-active"
              : "text-text-muted"
          }`}
        >
          {incident.status}
        </span>
        <span className="text-[10px] text-text-disabled">
          {timeAgo(incident.createdAt)}
        </span>
      </div>
    </div>
  );
}
