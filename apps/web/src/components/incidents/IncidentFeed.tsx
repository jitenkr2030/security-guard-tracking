"use client";

import { useState } from "react";
import type { Incident } from "@shared/types/incident";
import IncidentCard from "./IncidentCard";
import IncidentResolveForm from "./IncidentResolveForm";

interface IncidentFeedProps {
  incidents: (Incident & { guardName?: string })[];
}

/**
 * Scrollable incident feed with expandable resolve form.
 * Used on the incidents list page and the overview dashboard.
 */
export default function IncidentFeed({ incidents }: IncidentFeedProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (incidents.length === 0) {
    return (
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-12 text-center">
        <p className="text-3xl mb-3">📋</p>
        <p className="text-text-muted font-semibold">No incidents to display</p>
        <p className="text-text-disabled text-sm mt-1">
          Adjust filters or check back later
        </p>
      </div>
    );
  }

  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden divide-y divide-bg-elevated">
      {incidents.map((incident) => (
        <div key={incident.id}>
          <IncidentCard
            incident={incident}
            onClick={() =>
              setExpandedId(expandedId === incident.id ? null : incident.id)
            }
          />
          {/* Inline Resolve Form */}
          {expandedId === incident.id &&
            (incident.status === "open" || incident.status === "investigating") && (
              <div className="px-5 pb-4 animate-slide-up">
                <IncidentResolveForm
                  incidentId={incident.id}
                  currentStatus={incident.status}
                  onResolved={() => setExpandedId(null)}
                />
              </div>
            )}
        </div>
      ))}
    </div>
  );
}
