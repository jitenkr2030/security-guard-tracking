export type GuardRole = "guard" | "supervisor" | "admin";

export type GuardStatus = "active" | "idle" | "offline" | "emergency";

export interface Guard {
  id: string;
  name: string;
  badgeNumber: string;
  email: string;
  phone?: string;
  licenseNumber?: string;
  role: GuardRole;
  site?: string;
  zone?: string;
  status: GuardStatus;
  avatarUrl?: string;
  createdAt: number;
}

export interface GuardSummary {
  id: string;
  name: string;
  badgeNumber: string;
  status: GuardStatus;
  zone?: string;
  lastLat?: number;
  lastLng?: number;
  lastPingAt?: number;
}
