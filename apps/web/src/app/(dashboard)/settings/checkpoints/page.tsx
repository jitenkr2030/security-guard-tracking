"use client";

import { useState } from "react";
import { useCheckpoints } from "@/hooks/useCheckpoints";
import { db } from "@/lib/instant";
import { formatCoordinates } from "@shared/utils/geo";
import { formatTimestamp } from "@shared/utils/time";
import Link from "next/link";

export default function CheckpointsSettingsPage() {
  const { checkpoints, isLoading } = useCheckpoints();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    site: "",
    zone: "",
    lat: "",
    lng: "",
    radius: "15",
  });
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.site || !form.zone || !form.lat || !form.lng) return;

    setSaving(true);
    try {
      const id = crypto.randomUUID();
      await db.tx.checkpoints[id].update({
        name: form.name,
        site: form.site,
        zone: form.zone,
        lat: parseFloat(form.lat),
        lng: parseFloat(form.lng),
        radius: parseInt(form.radius) || 15,
        active: true,
        createdAt: Date.now(),
      });
      setForm({ name: "", site: "", zone: "", lat: "", lng: "", radius: "15" });
      setShowCreate(false);
    } catch (err) {
      console.error("Failed to create checkpoint:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      await db.tx.checkpoints[id].update({ active: !currentActive });
    } catch (err) {
      console.error("Failed to toggle checkpoint:", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this checkpoint? This cannot be undone.")) return;
    try {
      await db.tx.checkpoints[id].delete();
    } catch (err) {
      console.error("Failed to delete checkpoint:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back */}
      <Link
        href="/settings"
        className="inline-flex items-center gap-1 text-accent hover:text-accent-hover text-sm font-bold transition-colors"
      >
        ← Back to Settings
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-text-primary tracking-tight">
            Checkpoints
          </h1>
          <p className="text-text-muted text-sm mt-1">
            {checkpoints.length} total · {checkpoints.filter((c) => c.active).length} active
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="bg-accent hover:bg-accent-hover text-bg font-bold px-4 py-2 rounded-button text-sm transition-colors"
        >
          {showCreate ? "Cancel" : "+ New Checkpoint"}
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-bg-surface border border-accent/30 rounded-card p-6 animate-slide-up"
        >
          <h2 className="font-display font-bold text-text-primary mb-4">
            New Checkpoint
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <InputField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Main Entrance" />
            <InputField label="Site" value={form.site} onChange={(v) => setForm({ ...form, site: v })} placeholder="HQ Building" />
            <InputField label="Zone" value={form.zone} onChange={(v) => setForm({ ...form, zone: v })} placeholder="Zone A" />
            <InputField label="Latitude" value={form.lat} onChange={(v) => setForm({ ...form, lat: v })} placeholder="37.7749" />
            <InputField label="Longitude" value={form.lng} onChange={(v) => setForm({ ...form, lng: v })} placeholder="-122.4194" />
            <InputField label="Radius (m)" value={form.radius} onChange={(v) => setForm({ ...form, radius: v })} placeholder="15" />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-accent hover:bg-accent-hover text-bg font-bold px-6 py-2.5 rounded-button text-sm transition-colors disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Checkpoint"}
          </button>
        </form>
      )}

      {/* Table */}
      <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-bg-elevated">
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Name</th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Site</th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Zone</th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Coordinates</th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Radius</th>
              <th className="text-left px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Status</th>
              <th className="text-right px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-bg-elevated">
            {checkpoints.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-text-muted text-sm">
                  No checkpoints configured
                </td>
              </tr>
            ) : (
              checkpoints.map((cp) => (
                <tr key={cp.id} className="hover:bg-bg-elevated/30 transition-colors">
                  <td className="px-5 py-3 text-sm font-semibold text-text-primary">{cp.name}</td>
                  <td className="px-5 py-3 text-sm text-text-secondary">{cp.site}</td>
                  <td className="px-5 py-3 text-sm text-text-muted">{cp.zone}</td>
                  <td className="px-5 py-3 text-sm text-text-muted font-mono">
                    {formatCoordinates(cp.lat, cp.lng)}
                  </td>
                  <td className="px-5 py-3 text-sm text-text-muted">{cp.radius}m</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => handleToggleActive(cp.id, cp.active)}
                      className={`px-2 py-0.5 rounded-badge text-xs font-bold border ${
                        cp.active
                          ? "border-status-active text-status-active"
                          : "border-text-muted text-text-muted"
                      }`}
                    >
                      {cp.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(cp.id)}
                      className="text-xs text-status-emergency hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-bg border border-bg-elevated rounded-button px-3 py-2 text-sm text-text-primary placeholder:text-text-disabled focus:outline-none focus:border-accent transition-colors"
        required
      />
    </div>
  );
}
