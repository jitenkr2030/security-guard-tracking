"use client";

import { useState } from "react";
import { db } from "@/lib/instant";
import type { IncidentStatus } from "@shared/types/incident";

interface IncidentResolveFormProps {
  incidentId: string;
  currentStatus: IncidentStatus;
  onResolved?: () => void;
}

/**
 * Form for supervisors/admins to update an incident's status
 * and add resolution notes.
 */
export default function IncidentResolveForm({
  incidentId,
  currentStatus,
  onResolved,
}: IncidentResolveFormProps) {
  const [status, setStatus] = useState<IncidentStatus>(
    currentStatus === "open" ? "investigating" : "resolved"
  );
  const [notes, setNotes] = useState("");
  const [resolvedBy, setResolvedBy] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedBy.trim()) {
      setError("Please enter your name or ID.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const update: Record<string, any> = {
        status,
        resolvedBy: resolvedBy.trim(),
      };

      if (status === "resolved" || status === "dismissed") {
        update.resolvedAt = Date.now();
        if (notes.trim()) {
          update.resolutionNotes = notes.trim();
        }
      }

      await db.tx.incidents[incidentId].update(update);
      onResolved?.();
    } catch (err: any) {
      setError(err?.message || "Failed to update incident.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
        Update Incident
      </h3>

      {error && (
        <div className="px-3 py-2 rounded-lg bg-red-950/40 border border-red-900/50">
          <p className="text-red-400 text-xs">{error}</p>
        </div>
      )}

      {/* Status */}
      <div>
        <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">
          New Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as IncidentStatus)}
          className="w-full bg-bg border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent"
        >
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {/* Resolved By */}
      <div>
        <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">
          Your Name / ID
        </label>
        <input
          type="text"
          value={resolvedBy}
          onChange={(e) => setResolvedBy(e.target.value)}
          placeholder="Supervisor name or badge number"
          className="w-full bg-bg border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent"
          required
        />
      </div>

      {/* Notes */}
      {(status === "resolved" || status === "dismissed") && (
        <div>
          <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">
            Resolution Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Describe the resolution or reason for dismissal..."
            rows={3}
            className="w-full bg-bg border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent resize-none"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-accent hover:bg-accent-hover text-bg font-bold px-4 py-2 rounded-button text-sm transition-colors disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update Status"}
        </button>
        <button
          type="button"
          onClick={onResolved}
          className="text-text-muted hover:text-text-primary text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
