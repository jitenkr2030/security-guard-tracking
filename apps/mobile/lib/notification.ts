/**
 * Push notification configuration for GuardTrack.
 *
 * Uses Expo Notifications for local and push alerts.
 * Critical events (SOS, high-severity incidents) trigger
 * immediate local notifications on the supervisor's device.
 */

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  priority?: "default" | "normal" | "high";
  sound?: boolean;
}

/**
 * Notification channel IDs for Android.
 */
export const CHANNELS = {
  SOS: "guardtrack-sos",
  INCIDENT: "guardtrack-incidents",
  SHIFT: "guardtrack-shifts",
  GENERAL: "guardtrack-general",
} as const;

/**
 * Build a notification for an SOS alert.
 */
export function buildSOSNotification(guardName: string, zone?: string): NotificationPayload {
  return {
    title: "🆘 EMERGENCY SOS",
    body: `${guardName} has triggered an emergency alert${zone ? ` in ${zone}` : ""}. Immediate response required.`,
    priority: "high",
    sound: true,
    data: { type: "sos" },
  };
}

/**
 * Build a notification for a new high-severity incident.
 */
export function buildIncidentNotification(
  guardName: string,
  incidentTitle: string,
  severity: string
): NotificationPayload {
  const prefix =
    severity === "critical" ? "🔴" : severity === "high" ? "🟠" : "🟡";
  return {
    title: `${prefix} New Incident`,
    body: `${guardName}: ${incidentTitle}`,
    priority: severity === "critical" || severity === "high" ? "high" : "normal",
    sound: severity === "critical" || severity === "high",
    data: { type: "incident", severity },
  };
}

/**
 * Build a notification for a missed checkpoint.
 */
export function buildMissedCheckpointNotification(
  guardName: string,
  checkpointName: string
): NotificationPayload {
  return {
    title: "Missed Checkpoint",
    body: `${guardName} missed checkpoint: ${checkpointName}`,
    priority: "normal",
    sound: false,
    data: { type: "missed-checkpoint" },
  };
}

/**
 * Build a notification for shift start/end.
 */
export function buildShiftNotification(
  action: "started" | "ended",
  zone: string
): NotificationPayload {
  return {
    title: `Shift ${action === "started" ? "Started" : "Ended"}`,
    body: `Your shift in ${zone} has ${action}.`,
    priority: "default",
    sound: false,
    data: { type: "shift", action },
  };
}
