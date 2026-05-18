// ---------- Incident ----------
export const INCIDENT_TYPES = [
  "trespassing",
  "medical",
  "fire",
  "equipment",
  "suspicious",
  "other",
] as const;

export const INCIDENT_SEVERITIES = ["low", "medium", "high", "critical"] as const;

export const INCIDENT_STATUSES = [
  "open",
  "investigating",
  "resolved",
  "dismissed",
] as const;

export const INCIDENT_TYPE_LABELS: Record<string, string> = {
  trespassing: "Trespassing",
  medical: "Medical Emergency",
  fire: "Fire / Smoke",
  equipment: "Equipment Failure",
  suspicious: "Suspicious Activity",
  other: "Other",
};

export const INCIDENT_SEVERITY_COLORS: Record<string, string> = {
  low: "#22c55e",
  medium: "#f59e0b",
  high: "#f97316",
  critical: "#ef4444",
};

// ---------- Guard ----------
export const GUARD_ROLES = ["guard", "supervisor", "admin"] as const;

export const GUARD_STATUSES = ["active", "idle", "offline", "emergency"] as const;

export const GUARD_STATUS_COLORS: Record<string, string> = {
  active: "#22c55e",
  idle: "#f59e0b",
  offline: "#6b7280",
  emergency: "#ef4444",
};

// ---------- Shift ----------
export const SHIFT_STATUSES = ["scheduled", "active", "completed", "missed"] as const;

export const SHIFT_STATUS_COLORS: Record<string, string> = {
  scheduled: "#3b82f6",
  active: "#22c55e",
  completed: "#6b7280",
  missed: "#ef4444",
};

// ---------- System ----------
export const CHECKPOINT_RADIUS_METERS = 15;
export const LOCATION_PING_INTERVAL_MS = 8000;   // 8 seconds
export const GEOFENCE_CHECK_INTERVAL_MS = 5000;   // 5 seconds
export const MAX_OFFLINE_QUEUE_SIZE = 500;
export const SOS_COOLDOWN_MS = 10000;             // prevent accidental double-tap
