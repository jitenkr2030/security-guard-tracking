import { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { db } from "@/lib/instant";
import { useMyShift } from "@/hooks/useMyShift";
import { useLocationTracker } from "@/hooks/useLocationTracker";
import { isInsideGeofence } from "@shared/utils/geo";
import { formatTimestamp } from "@shared/utils/time";

export default function VerifyCheckpointScreen() {
  const router = useRouter();
  const { checkpointId } = useLocalSearchParams<{ checkpointId: string }>();
  const { currentGuard, shift } = useMyShift();
  const { location } = useLocationTracker(shift?.id);

  const [checkpoint, setCheckpoint] = useState<any>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "verifying" | "success" | "out-of-range" | "error">("loading");
  const [distance, setDistance] = useState<number | null>(null);

  // Load checkpoint data
  useEffect(() => {
    if (!checkpointId) return;

    const unsubscribe = db.subscribeQuery(
      { checkpoints: { $: { where: { id: checkpointId } } } },
      (resp) => {
        if (resp.data?.checkpoints?.length) {
          setCheckpoint(resp.data.checkpoints[0]);
          setStatus("ready");
        } else {
          setStatus("error");
        }
      }
    );

    return () => unsubscribe();
  }, [checkpointId]);

  // Calculate distance when location updates
  useEffect(() => {
    if (!location || !checkpoint) return;

    const dist = Math.sqrt(
      Math.pow((location.lat - checkpoint.lat) * 111320, 2) +
      Math.pow(
        (location.lng - checkpoint.lng) *
          111320 *
          Math.cos((location.lat * Math.PI) / 180),
        2
      )
    );
    setDistance(Math.round(dist));

    if (dist <= checkpoint.radius) {
      setStatus("ready");
    } else {
      setStatus("out-of-range");
    }
  }, [location?.lat, location?.lng, checkpoint]);

  const handleVerify = async () => {
    if (!currentGuard || !shift || !checkpoint || !location) return;

    const isInside = isInsideGeofence(
      location.lat,
      location.lng,
      checkpoint.lat,
      checkpoint.lng,
      checkpoint.radius
    );

    if (!isInside) {
      setStatus("out-of-range");
      return;
    }

    setStatus("verifying");
    try {
      const verificationId = crypto.randomUUID();
      await db.tx.checkpointVerifications[verificationId].update({
        checkpointId: checkpoint.id,
        guardId: currentGuard.id,
        shiftId: shift.id,
        verifiedAt: Date.now(),
        method: "manual-scan",
        lat: location.lat,
        lng: location.lng,
      });

      await db.tx.checkpointVerifications[verificationId].link({
        checkpoint: checkpoint.id,
        guard: currentGuard.id,
        shift: shift.id,
      });

      setStatus("success");
    } catch (err) {
      setStatus("error");
    }
  };

  if (status === "loading") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#e8c547" />
        <Text style={styles.loadingText}>Loading checkpoint...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
      </View>

      {/* Checkpoint Info */}
      {checkpoint && (
        <View style={styles.card}>
          <Text style={styles.checkpointName}>{checkpoint.name}</Text>
          <Text style={styles.checkpointZone}>
            {checkpoint.site} — {checkpoint.zone}
          </Text>
          <Text style={styles.coordinates}>
            {checkpoint.lat.toFixed(5)}, {checkpoint.lng.toFixed(5)}
          </Text>
        </View>
      )}

      {/* Distance Indicator */}
      <View style={styles.distanceCard}>
        <Text style={styles.distanceLabel}>Distance</Text>
        <Text
          style={[
            styles.distanceValue,
            distance !== null && distance <= (checkpoint?.radius || 15)
              ? styles.distanceGood
              : styles.distanceFar,
          ]}
        >
          {distance !== null ? `${distance}m` : "—"}
        </Text>
        <Text style={styles.radiusLabel}>
          Required: within {checkpoint?.radius || 15}m
        </Text>
      </View>

      {/* Status Message */}
      {status === "out-of-range" && (
        <View style={[styles.statusBox, styles.statusWarning]}>
          <Text style={styles.statusTitle}>Out of Range</Text>
          <Text style={styles.statusText}>
            Move closer to the checkpoint to verify your check-in.
          </Text>
        </View>
      )}

      {status === "success" && (
        <View style={[styles.statusBox, styles.statusSuccess]}>
          <Text style={[styles.statusTitle, { color: "#22c55e" }]}>
            Check-in Verified
          </Text>
          <Text style={styles.statusText}>
            {formatTimestamp(Date.now())}
          </Text>
        </View>
      )}

      {status === "error" && (
        <View style={[styles.statusBox, styles.statusError]}>
          <Text style={[styles.statusTitle, { color: "#ef4444" }]}>
            Verification Failed
          </Text>
          <Text style={styles.statusText}>
            Something went wrong. Please try again.
          </Text>
        </View>
      )}

      {/* Verify Button */}
      <View style={styles.bottom}>
        <TouchableOpacity
          style={[
            styles.verifyBtn,
            (status === "out-of-range" || status === "verifying") &&
              styles.verifyBtnDisabled,
            status === "success" && styles.verifyBtnSuccess,
          ]}
          onPress={handleVerify}
          disabled={status === "out-of-range" || status === "verifying" || status === "success"}
        >
          {status === "verifying" ? (
            <ActivityIndicator color="#0d0d0d" />
          ) : status === "success" ? (
            <Text style={styles.verifyText}>✓ Verified</Text>
          ) : (
            <Text style={styles.verifyText}>Verify Check-in</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
    padding: 20,
    paddingTop: 60,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0d0d0d",
  },
  loadingText: {
    color: "#7a7570",
    marginTop: 12,
    fontSize: 14,
  },
  header: {
    marginBottom: 24,
  },
  backText: {
    color: "#e8c547",
    fontSize: 15,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    marginBottom: 16,
  },
  checkpointName: {
    color: "#f0ece4",
    fontSize: 22,
    fontWeight: "800",
  },
  checkpointZone: {
    color: "#7a7570",
    fontSize: 14,
    marginTop: 4,
  },
  coordinates: {
    color: "#555",
    fontSize: 12,
    fontFamily: "monospace",
    marginTop: 8,
  },
  distanceCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    alignItems: "center",
    marginBottom: 16,
  },
  distanceLabel: {
    color: "#7a7570",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  distanceValue: {
    fontSize: 48,
    fontWeight: "900",
    marginTop: 4,
  },
  distanceGood: {
    color: "#22c55e",
  },
  distanceFar: {
    color: "#f59e0b",
  },
  radiusLabel: {
    color: "#555",
    fontSize: 12,
    marginTop: 4,
  },
  statusBox: {
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  statusWarning: {
    backgroundColor: "#2a2010",
    borderColor: "#5a4020",
  },
  statusSuccess: {
    backgroundColor: "#0a2a0a",
    borderColor: "#1a5a1a",
  },
  statusError: {
    backgroundColor: "#2a0a0a",
    borderColor: "#5a1a1a",
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f59e0b",
    marginBottom: 4,
  },
  statusText: {
    color: "#7a7570",
    fontSize: 14,
  },
  bottom: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 40,
  },
  verifyBtn: {
    backgroundColor: "#e8c547",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  verifyBtnDisabled: {
    backgroundColor: "#2a2a2a",
    opacity: 0.6,
  },
  verifyBtnSuccess: {
    backgroundColor: "#22c55e",
  },
  verifyText: {
    color: "#0d0d0d",
    fontSize: 17,
    fontWeight: "800",
  },
});
