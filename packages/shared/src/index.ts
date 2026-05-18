// Types
export type { Guard, GuardRole, GuardStatus } from "./types/guard";
export type { Shift, ShiftStatus } from "./types/shift";
export type { LocationPing } from "./types/location";
export type { Checkpoint, CheckpointVerification } from "./types/checkpoint";
export type { Incident, IncidentType, IncidentSeverity, IncidentStatus } from "./types/incident";

// Constants
export {
  INCIDENT_TYPES,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  GUARD_ROLES,
  GUARD_STATUSES,
  SHIFT_STATUSES,
  CHECKPOINT_RADIUS_METERS,
  LOCATION_PING_INTERVAL_MS,
  GEOFENCE_CHECK_INTERVAL_MS,
} from "./constants";

// Validators
export {
  createGuardSchema,
  createShiftSchema,
  createLocationPingSchema,
  createCheckpointSchema,
  createCheckpointVerificationSchema,
  createIncidentSchema,
  resolveIncidentSchema,
} from "./validators";

// Utilities
export { formatDuration, formatTimestamp, timeAgo, isWithinWindow } from "./utils/time";
export { haversineDistance, isInsideGeofence, bearing, formatCoordinates } from "./utils/geo";
export { isGuard, isSupervisor, isAdmin, canViewAllGuards, canManageCheckpoints } from "./utils/permissions";
