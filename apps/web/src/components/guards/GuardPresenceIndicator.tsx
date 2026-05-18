import { useEffect, useState } from "react";

interface GuardPresenceIndicatorProps {
  guardId: string;
  isOnline: boolean;
  lastSeen?: number;
}

/**
 * Shows a live connection indicator for a guard.
 * Pulses green when online, turns grey when offline.
 * Shows "last seen" text when offline.
 */
export default function GuardPresenceIndicator({
  guardId,
  isOnline,
  lastSeen,
}: GuardPresenceIndicatorProps) {
  const [lastSeenText, setLastSeenText] = useState<string>("");

  useEffect(() => {
    if (!lastSeen || isOnline) return;

    const update = () => {
      const diff = Date.now() - lastSeen;
      const seconds = Math.floor(diff / 1000);
      if (seconds < 60) setLastSeenText(`${seconds}s ago`);
      else if (seconds < 3600) setLastSeenText(`${Math.floor(seconds / 60)}m ago`);
      else setLastSeenText(`${Math.floor(seconds / 3600)}h ago`);
    };

    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [lastSeen, isOnline]);

  if (isOnline) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-active opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-status-active" />
        </span>
        <span className="text-[10px] font-bold text-status-active uppercase tracking-wider">
          Online
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-full bg-text-disabled" />
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
        {lastSeenText ? `Last seen ${lastSeenText}` : "Offline"}
      </span>
    </div>
  );
}
