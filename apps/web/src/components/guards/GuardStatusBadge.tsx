import { GUARD_STATUS_COLORS } from "@shared/constants";

interface GuardStatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

/**
 * Colour-coded status badge for guards.
 */
export default function GuardStatusBadge({
  status,
  size = "sm",
}: GuardStatusBadgeProps) {
  const color = GUARD_STATUS_COLORS[status] || "#7a7570";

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
        className={`rounded-full ${size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2"} ${
          status === "emergency" ? "animate-pulse-dot" : ""
        }`}
        style={{ backgroundColor: color }}
      />
      {status}
    </span>
  );
}
