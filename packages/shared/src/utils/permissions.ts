import type { GuardRole } from "../types/guard";

/**
 * Check if a user has the guard role.
 */
export function isGuard(role: GuardRole): boolean {
  return role === "guard";
}

/**
 * Check if a user has the supervisor role.
 */
export function isSupervisor(role: GuardRole): boolean {
  return role === "supervisor";
}

/**
 * Check if a user has the admin role.
 */
export function isAdmin(role: GuardRole): boolean {
  return role === "admin";
}

/**
 * Can this role view all guards on a site?
 */
export function canViewAllGuards(role: GuardRole): boolean {
  return role === "supervisor" || role === "admin";
}

/**
 * Can this role manage checkpoint definitions?
 */
export function canManageCheckpoints(role: GuardRole): boolean {
  return role === "admin";
}

/**
 * Can this role create and assign shifts?
 */
export function canManageShifts(role: GuardRole): boolean {
  return role === "supervisor" || role === "admin";
}

/**
 * Can this role resolve incidents?
 */
export function canResolveIncidents(role: GuardRole): boolean {
  return role === "supervisor" || role === "admin";
}

/**
 * Can this role manage guard profiles?
 */
export function canManageGuards(role: GuardRole): boolean {
  return role === "admin";
}

/**
 * Check if the actor is allowed to act on behalf of the target guard.
 * Guards can only act on their own data; supervisors/admins can act on anyone.
 */
export function canActOnGuard(
  actorRole: GuardRole,
  actorId: string,
  targetGuardId: string
): boolean {
  if (actorRole === "supervisor" || actorRole === "admin") return true;
  return actorId === targetGuardId;
}
