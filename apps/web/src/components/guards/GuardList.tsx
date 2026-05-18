import type { Guard } from "@shared/types/guard";
import GuardCard from "./GuardCard";

interface GuardListProps {
  guards: (Guard & { lastPingAt?: number })[];
  onSelectGuard?: (guardId: string) => void;
}

/**
 * Vertical list of guard cards with staggered animation.
 */
export default function GuardList({ guards, onSelectGuard }: GuardListProps) {
  if (guards.length === 0) {
    return (
      <div className="p-12 text-center">
        <p className="text-text-muted">No guards found</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {guards.map((guard, i) => (
        <div
          key={guard.id}
          className="animate-fade-in"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <GuardCard
            guard={guard}
            onClick={() => onSelectGuard?.(guard.id)}
          />
        </div>
      ))}
    </div>
  );
}
