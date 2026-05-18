/**
 * Format a duration in milliseconds to a human-readable string.
 * e.g. 3720000 -> "1h 2m"
 */
export function formatDuration(ms: number): string {
  if (ms < 0) return "0m";

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Format a Unix timestamp to a localized date-time string.
 */
export function formatTimestamp(
  timestamp: number,
  options?: { dateOnly?: boolean; timeOnly?: boolean }
): string {
  const date = new Date(timestamp);

  if (options?.dateOnly) {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  if (options?.timeOnly) {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Return a relative time string like "3m ago", "2h ago".
 */
export function timeAgo(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Check if a given timestamp is within a scheduled window.
 * @param timestamp - The check-in time
 * @param scheduledTime - The expected time
 * @param windowMinutes - Allowed window in minutes
 */
export function isWithinWindow(
  timestamp: number,
  scheduledTime: number,
  windowMinutes: number
): boolean {
  const windowMs = windowMinutes * 60 * 1000;
  return Math.abs(timestamp - scheduledTime) <= windowMs;
}
