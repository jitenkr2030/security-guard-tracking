import type { Checkpoint } from "@shared/types/checkpoint";
import type { CheckpointVerification } from "@shared/types/checkpoint";
import { formatTimestamp } from "@shared/utils/time";

interface PatrolProgressProps {
  checkpoints: Checkpoint[];
  verifications: CheckpointVerification[];
}

/**
 * Visual patrol progress showing each checkpoint's verification status.
 * Completed checkpoints are green, missed are red, pending are grey.
 */
export default function PatrolProgress({
  checkpoints,
  verifications,
}: PatrolProgressProps) {
  if (checkpoints.length === 0) {
    return (
      <div className="bg-bg-surface border border-bg-elevated rounded-card p-6 text-center">
        <p className="text-text-muted text-sm">No checkpoints assigned to this shift</p>
      </div>
    );
  }

  // Build verification map
  const verifiedMap = new Map<string, CheckpointVerification>();
  verifications.forEach((v) => verifiedMap.set(v.checkpointId, v));

  const completed = checkpoints.filter((cp) => verifiedMap.has(cp.id)).length;
  const percent = Math.round((completed / checkpoints.length) * 100);

  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-bg-elevated">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display font-bold text-text-primary">
            Patrol Progress
          </h2>
          <span className="text-sm font-bold text-accent">
            {completed}/{checkpoints.length}
          </span>
        </div>
        {/* Progress Bar */}
        <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${percent}%`,
              backgroundColor:
                percent === 100 ? "#22c55e" : percent >= 50 ? "#e8c547" : "#f59e0b",
            }}
          />
        </div>
        <p className="text-xs text-text-muted mt-1">{percent}% complete</p>
      </div>

      {/* Checkpoints */}
      <div className="divide-y divide-bg-elevated">
        {checkpoints.map((cp) => {
          const verification = verifiedMap.get(cp.id);
          const isVerified = !!verification;

          return (
            <div
              key={cp.id}
              className="px-5 py-3 flex items-center gap-3"
            >
              {/* Status Icon */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isVerified
                    ? "bg-status-active/15 text-status-active border-2 border-status-active"
                    : "bg-bg-elevated text-text-muted border-2 border-bg-elevated"
                }`}
              >
                {isVerified ? "✓" : "○"}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    isVerified ? "text-text-primary" : "text-text-muted"
                  }`}
                >
                  {cp.name}
                </p>
                <p className="text-xs text-text-disabled">
                  {cp.zone} · {cp.radius}m radius
                </p>
              </div>

              {/* Verification Info */}
              {isVerified && verification && (
                <div className="text-right shrink-0">
                  <p className="text-xs text-status-active font-bold">
                    Verified
                  </p>
                  <p className="text-[10px] text-text-muted font-mono">
                    {formatTimestamp(verification.verifiedAt, { timeOnly: true })}
                  </p>
                  <p className="text-[10px] text-text-disabled">
                    {verification.method}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
