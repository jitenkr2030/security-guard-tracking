import { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";

interface PatrolTimerProps {
  startTime: number | undefined;
  isTracking: boolean;
}

/**
 * Displays a live elapsed-time counter since the shift started.
 * Updates every second when tracking is active.
 */
export default function PatrolTimer({ startTime, isTracking }: PatrolTimerProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startTime || !isTracking) {
      setElapsed(0);
      return;
    }

    const update = () => {
      setElapsed(Date.now() - startTime);
    };

    update();
    const interval = setInterval(update, 1000);

    return () => clearInterval(interval);
  }, [startTime, isTracking]);

  const hours = Math.floor(elapsed / 3600000);
  const minutes = Math.floor((elapsed % 3600000) / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);

  const formatted =
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>ELAPSED</Text>
      <Text style={styles.time}>{isTracking ? formatted : "—"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
  },
  label: {
    fontSize: 9,
    fontWeight: "700",
    color: "#7a7570",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  time: {
    fontSize: 22,
    fontWeight: "900",
    color: "#e8c547",
    fontVariant: ["tabular-nums"],
    letterSpacing: 1,
  },
});
