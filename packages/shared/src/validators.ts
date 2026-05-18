import { z } from "zod";

// ---------- Guard ----------
export const createGuardSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  badgeNumber: z.string().min(1, "Badge number is required").max(20),
  email: z.string().email("Invalid email address"),
  phone: z.string().max(20).optional(),
  licenseNumber: z.string().max(50).optional(),
  role: z.enum(["guard", "supervisor", "admin"]),
  site: z.string().max(100).optional(),
  zone: z.string().max(100).optional(),
});

// ---------- Shift ----------
export const createShiftSchema = z.object({
  guardId: z.string().min(1),
  site: z.string().min(1, "Site is required"),
  zone: z.string().min(1, "Zone is required"),
  startTime: z.number().positive(),
  endTime: z.number().positive().optional(),
  status: z.enum(["scheduled", "active", "completed", "missed"]).default("scheduled"),
});

// ---------- Location Ping ----------
export const createLocationPingSchema = z.object({
  guardId: z.string().min(1),
  shiftId: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracy: z.number().positive().optional(),
  speed: z.number().min(0).optional(),
  heading: z.number().min(0).max(360).optional(),
  timestamp: z.number().positive(),
});

// ---------- Checkpoint ----------
export const createCheckpointSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  site: z.string().min(1, "Site is required"),
  zone: z.string().min(1, "Zone is required"),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius: z.number().min(5).max(500).default(15),
  scheduleWindow: z.number().min(1).max(480).optional(),
  active: z.boolean().default(true),
});

// ---------- Checkpoint Verification ----------
export const createCheckpointVerificationSchema = z.object({
  checkpointId: z.string().min(1),
  guardId: z.string().min(1),
  shiftId: z.string().min(1),
  method: z.enum(["auto-geofence", "manual-scan", "nfc"]),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  verifiedAt: z.number().positive(),
});

// ---------- Incident ----------
export const createIncidentSchema = z.object({
  guardId: z.string().min(1),
  shiftId: z.string().min(1),
  type: z.enum(["trespassing", "medical", "fire", "equipment", "suspicious", "other"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  photoUrls: z.array(z.string().url()).max(5).optional(),
});

export const resolveIncidentSchema = z.object({
  status: z.enum(["investigating", "resolved", "dismissed"]),
  resolvedBy: z.string().min(1),
  resolutionNotes: z.string().max(2000).optional(),
});
