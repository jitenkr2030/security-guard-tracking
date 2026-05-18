export interface Checkpoint {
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
}

export type VerificationMethod = "auto-geofence" | "manual-scan" | "nfc";

export interface CheckpointVerification {
  id: string;
  checkpointId: string;
  guardId: string;
  shiftId: string;
  verifiedAt: number;
  method: VerificationMethod;
  lat: number;
  lng: number;
}

export interface CheckpointWithStatus extends Checkpoint {
  verified: boolean;
  verifiedAt?: number;
  verificationMethod?: VerificationMethod;
  missed: boolean;
}
