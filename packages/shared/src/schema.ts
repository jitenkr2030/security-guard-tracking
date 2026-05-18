/**
 * Shared type mapping for InstantDB schema.
 * These mirror the entities defined in the root instant.schema.ts
 * and provide a typed reference for both web and mobile apps.
 */

export type InstantEntityMap = {
  guards: {
    id: string;
    name: string;
    badgeNumber: string;
    email: string;
    phone?: string;
    licenseNumber?: string;
    role: "guard" | "supervisor" | "admin";
    site?: string;
    zone?: string;
    status: "active" | "idle" | "offline" | "emergency";
    avatarUrl?: string;
    createdAt: number;
  };
  shifts: {
    id: string;
    guardId: string;
    site: string;
    zone: string;
    startTime: number;
    endTime?: number;
    status: "scheduled" | "active" | "completed" | "missed";
    createdAt: number;
  };
  locationPings: {
    id: string;
    guardId: string;
    shiftId: string;
    lat: number;
    lng: number;
    accuracy?: number;
    speed?: number;
    heading?: number;
    timestamp: number;
  };
  checkpoints: {
    id: string;
    name: string;
    site: string;
    zone: string;
    lat: number;
    lng: number;
    radius: number;
    scheduleWindow?: number;
    active: boolean;
    createdAt: number;
  };
  checkpointVerifications: {
    id: string;
    checkpointId: string;
    guardId: string;
    shiftId: string;
    verifiedAt: number;
    method: "auto-geofence" | "manual-scan" | "nfc";
    lat: number;
    lng: number;
  };
  incidents: {
    id: string;
    guardId: string;
    shiftId: string;
    type: "trespassing" | "medical" | "fire" | "equipment" | "suspicious" | "other";
    severity: "low" | "medium" | "high" | "critical";
    title: string;
    description?: string;
    lat: number;
    lng: number;
    photoUrls?: string[];
    status: "open" | "investigating" | "resolved" | "dismissed";
    resolvedBy?: string;
    resolvedAt?: number;
    resolutionNotes?: string;
    createdAt: number;
  };
};

export type EntityName = keyof InstantEntityMap;
