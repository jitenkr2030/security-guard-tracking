import { GUARD_STATUS_COLORS } from "@shared/constants";

interface StatusDotProps {
  status: string;
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
}

/**
 * Small colour-coded status indicator dot.
 * Optionally animated with a pulse for live/online states.
 */
export default function StatusDot({
  status,
  size = "sm",
  pulse = false,
}: StatusDotProps) {
  const color = GUARD_STATUS_COLORS[status] || "#7a7570";
  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-2.5 h-2.5",
    lg: "w-3 h-3",
  };

  const shouldPulse = pulse || status === "emergency" || status === "active";

  return (
    <span className="relative inline-flex">
      {shouldPulse && (
        <span
          className={`animate-ping absolute inline-flex rounded-full opacity-75 ${sizeClasses[size]}`}
          style={{ backgroundColor: color }}
        />
      )}
      <span
        className={`relative inline-flex rounded-full ${sizeClasses[size]}`}
        style={{ backgroundColor: color }}
      />
    </span>
  );
}
