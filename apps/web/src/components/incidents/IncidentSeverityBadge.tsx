import { INCIDENT_SEVERITY_COLORS } from "@shared/constants";

interface IncidentSeverityBadgeProps {
  severity: string;
  size?: "sm" | "md";
}

/**
 * Colour-coded severity badge for incidents.
 */
export default function IncidentSeverityBadge({
  severity,
  size = "sm",
}: IncidentSeverityBadgeProps) {
  const color = INCIDENT_SEVERITY_COLORS[severity] || "#7a7570";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-badge border font-bold uppercase tracking-wider ${
        size === "sm"
          ? "px-2 py-0.5 text-[10px]"
          : "px-3 py-1 text-xs"
      }`}
      style={{
        color,
        borderColor: `${color}40`,
        backgroundColor: `${color}10`,
      }}
    >
      <span
        className={`rounded-full ${size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"}`}
        style={{ backgroundColor: color }}
      />
      {severity}
    </span>
  );
}
