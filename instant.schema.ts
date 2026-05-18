import { i } from "@instantdb/core";

const _schema = i.schema({
  entities: {
    guards: i.entity({
      name: i.string(),
      badgeNumber: i.string(),
      email: i.string(),
      phone: i.string().optional(),
      licenseNumber: i.string().optional(),
      role: i.string(),
      site: i.string().optional(),
      zone: i.string().optional(),
      status: i.string(),
      avatarUrl: i.string().optional(),
      createdAt: i.number(),
    }),
    shifts: i.entity({
      guardId: i.string(),
      site: i.string(),
      zone: i.string(),
      startTime: i.number(),
      endTime: i.number().optional(),
      status: i.string(),
      createdAt: i.number(),
    }),
    locationPings: i.entity({
      guardId: i.string(),
      shiftId: i.string(),
      lat: i.number(),
      lng: i.number(),
      accuracy: i.number().optional(),
      speed: i.number().optional(),
      heading: i.number().optional(),
      timestamp: i.number(),
    }),
    checkpoints: i.entity({
      name: i.string(),
      site: i.string(),
      zone: i.string(),
      lat: i.number(),
      lng: i.number(),
      radius: i.number(),
      scheduleWindow: i.number().optional(),
      active: i.boolean(),
      createdAt: i.number(),
    }),
    checkpointVerifications: i.entity({
      checkpointId: i.string(),
      guardId: i.string(),
      shiftId: i.string(),
      verifiedAt: i.number(),
      method: i.string(),
      lat: i.number(),
      lng: i.number(),
    }),
    incidents: i.entity({
      guardId: i.string(),
      shiftId: i.string(),
      type: i.string(),
      severity: i.string(),
      title: i.string(),
      description: i.string().optional(),
      lat: i.number(),
      lng: i.number(),
      photoUrls: i.json().optional(),
      status: i.string(),
      resolvedBy: i.string().optional(),
      resolvedAt: i.number().optional(),
      resolutionNotes: i.string().optional(),
      createdAt: i.number(),
    }),
  },
  links: {
    shiftOwner: {
      forward: { on: "shifts", has: "many", label: "guardShifts" },
      reverse: { on: "guards", has: "many", label: "assignedShifts" },
    },
    pingOwner: {
      forward: { on: "locationPings", has: "many", label: "guardPings" },
      reverse: { on: "guards", has: "many", label: "ownedPings" },
    },
    pingShift: {
      forward: { on: "locationPings", has: "many", label: "shiftPings" },
      reverse: { on: "shifts", has: "many", label: "trackedPings" },
    },
    incidentOwner: {
      forward: { on: "incidents", has: "many", label: "guardIncidents" },
      reverse: { on: "guards", has: "many", label: "reportedIncidents" },
    },
    incidentShift: {
      forward: { on: "incidents", has: "many", label: "shiftIncidents" },
      reverse: { on: "shifts", has: "many", label: "shiftIncidentRecords" },
    },
    verificationCheckpoint: {
      forward: { on: "checkpointVerifications", has: "many", label: "checkpointVerifications" },
      reverse: { on: "checkpoints", has: "many", label: "verifiedAtCheckpoint" },
    },
    verificationGuard: {
      forward: { on: "checkpointVerifications", has: "many", label: "guardVerifications" },
      reverse: { on: "guards", has: "many", label: "guardVerificationRecords" },
    },
    verificationShift: {
      forward: { on: "checkpointVerifications", has: "many", label: "shiftVerifications" },
      reverse: { on: "shifts", has: "many", label: "shiftVerificationRecords" },
    },
  },
  rooms: {},
});

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;
