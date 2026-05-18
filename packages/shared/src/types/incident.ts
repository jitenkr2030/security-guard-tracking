export type IncidentType =
  | "trespassing"
  | "medical"
  | "fire"
  | "equipment"
  | "suspicious"
  | "other";

export type IncidentSeverity = "low" | "medium" | "high" | "critical";

export type IncidentStatus = "open" | "investigating" | "resolved" | "dismissed";

export interface Incident {
  id: string;
  guardId: string;
  shiftId: string;
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  description?: string;
  lat: number;
  lng: number;
  photoUrls?: string[];
  status: IncidentStatus;
  resolvedBy?: string;
  resolvedAt?: number;
  resolutionNotes?: string;
  createdAt: number;
}

/**
 * Payload for creating a new incident.
 */
export interface CreateIncidentPayload {
  guardId: string;
  shiftId: string;
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  description?: string;
  lat: number;
  lng: number;
  photoUrls?: string[];
}

/**
 * Payload for resolving an existing incident.
 */
export interface ResolveIncidentPayload {
  status: "investigating" | "resolved" | "dismissed";
  resolvedBy: string;
  resolutionNotes?: string;
}
