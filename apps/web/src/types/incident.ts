import type {
  Incident,
  IncidentType,
  IncidentSeverity,
  IncidentStatus,
} from "@shared/types/incident";

export type { Incident, IncidentType, IncidentSeverity, IncidentStatus };

/**
 * Incident enriched with guard info.
 * Used on the incident feed and detail pages.
 */
export interface IncidentWithGuard extends Incident {
  guardName?: string;
  guardBadgeNumber?: string;
  guardZone?: string;
}

/**
 * Incident summary for the overview dashboard.
 */
export interface IncidentSummary {
  total: number;
  open: number;
  investigating: number;
  resolved: number;
  critical: number;
  high: number;
  todayCount: number;
}

/**
 * Filters for the incident feed.
 */
export interface IncidentFilters {
  status?: IncidentStatus | "all";
  severity?: IncidentSeverity | "all";
  type?: IncidentType | "all";
  guardId?: string;
  dateFrom?: number;
  dateTo?: number;
}
