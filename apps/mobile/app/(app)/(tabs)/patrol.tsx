import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from "react-native";
import MapView, { Marker, Circle, Polyline } from "react-native-maps";
import { useMyShift } from "@/hooks/useMyShift";
import { useMyCheckpoints } from "@/hooks/useMyCheckpoints";
import { useLocationTracker } from "@/hooks/useLocationTracker";
import { useGeofence } from "@/hooks/useGeofence";
import { useSOS } from "@/hooks/useSOS";
import { formatDuration } from "@shared/utils/time";
import CheckpointCard from "@/components/patrol/CheckpointCard";
import PatrolTimer from "@/components/patrol/PatrolTimer";

const { width } = Dimensions.get("window");

export default function PatrolScreen() {
  const { currentGuard, shift } = useMyShift();
  const { checkpoints, completedIds, verifyCheckpoint } = useMyCheckpoints(shift?.id);
  const { location, trail, isTracking, startTracking, stopTracking } = useLocationTracker(shift?.id);
  const { triggerSOS, sosActive, sosCooldown } = useSOS(currentGuard?.id, shift?.id);
  const mapRef = useRef<MapView>(null);
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<string | null>(null);

  // Auto-verify checkpoints when guard enters geofence
  useGeofence({
    location,
    checkpoints,
    completedIds,
    onEnter: (checkpointId) => {
      verifyCheckpoint(checkpointId, "auto-geofence", location);
    },
  });

  // Center map on guard location
  useEffect(() => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        300
      );
    }
  }, [location?.lat, location?.lng]);

  const handleCenterOnMe = () => {
    if (location && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: location.lat,
          longitude: location.lng,
          latitudeDelta: 0.003,
          longitudeDelta: 0.003,
        },
        300
      );
    }
  };

  const handleSOS = () => {
    Alert.alert(
      "Emergency SOS",
      "This will send an emergency alert to all supervisors. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "SEND SOS",
          style: "destructive",
          onPress: triggerSOS,
        },
      ]
    );
  };

  const completedCount = checkpoints.filter((cp) =>
    completedIds.has(cp.id)
  ).length;

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={{
          latitude: location?.lat || 37.7749,
          longitude: location?.lng || -122.4194,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={false}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        mapStyle={darkMapStyle}
      >
        {/* Guard Marker */}
        {location && (
          <Marker
            coordinate={{ latitude: location.lat, longitude: location.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.guardMarker}>
              <View style={styles.guardDot} />
            </View>
          </Marker>
        )}

        {/* Trail Polyline */}
        {trail.length > 1 && (
          <Polyline
            coordinates={trail.map((p) => ({
              latitude: p.lat,
              longitude: p.lng,
            }))}
            strokeColor="#e8c547"
            strokeWidth={3}
            lineDashPattern={[0]}
          />
        )}

        {/* Checkpoints */}
        {checkpoints.map((cp) => {
          const isCompleted = completedIds.has(cp.id);
          return (
            <View key={cp.id}>
              <Marker
                coordinate={{ latitude: cp.lat, longitude: cp.lng }}
                onPress={() => setSelectedCheckpoint(cp.id)}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View
                  style={[
                    styles.checkpointMarker,
                    isCompleted && styles.checkpointCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.checkpointIcon,
                      isCompleted && styles.checkpointIconDone,
                    ]}
                  >
                    {isCompleted ? "✓" : "📍"}
                  </Text>
                </View>
              </Marker>
              <Circle
                center={{ latitude: cp.lat, longitude: cp.lng }}
                radius={cp.radius}
                fillColor={
                  isCompleted
                    ? "rgba(34, 197, 94, 0.1)"
                    : "rgba(232, 197, 71, 0.1)"
                }
                strokeColor={
                  isCompleted
                    ? "rgba(34, 197, 94, 0.4)"
                    : "rgba(232, 197, 71, 0.3)"
                }
                strokeWidth={1}
              />
            </View>
          );
        })}
      </MapView>

      {/* Floating Controls */}
      <View style={styles.overlay}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <PatrolTimer startTime={shift?.startTime} isTracking={isTracking} />
          <View style={styles.progressBadge}>
            <Text style={styles.progressText}>
              {completedCount}/{checkpoints.length}
            </Text>
          </View>
        </View>

        {/* Center-on-me Button */}
        <TouchableOpacity style={styles.recenterBtn} onPress={handleCenterOnMe}>
          <Text style={styles.recenterIcon}>◎</Text>
        </TouchableOpacity>

        {/* Bottom Controls */}
        <View style={styles.bottomBar}>
          {/* Tracking Toggle */}
          <TouchableOpacity
            style={[
              styles.trackBtn,
              isTracking ? styles.trackBtnActive : styles.trackBtnInactive,
            ]}
            onPress={isTracking ? stopTracking : startTracking}
          >
            <Text style={styles.trackBtnText}>
              {isTracking ? "■ Stop Tracking" : "▶ Start Patrol"}
            </Text>
          </TouchableOpacity>

          {/* SOS Button */}
          <TouchableOpacity
            style={[
              styles.sosBtn,
              sosActive && styles.sosBtnActive,
              sosCooldown && styles.sosBtnCooldown,
            ]}
            onPress={handleSOS}
            disabled={sosCooldown}
          >
            <Text style={styles.sosBtnText}>
              {sosActive ? "SOS SENT" : "SOS"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    pointerEvents: "box-none",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 56,
    paddingHorizontal: 20,
  },
  progressBadge: {
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  progressText: {
    color: "#e8c547",
    fontSize: 14,
    fontWeight: "700",
  },
  recenterBtn: {
    position: "absolute",
    right: 20,
    bottom: 180,
    backgroundColor: "#1a1a1a",
    borderRadius: 24,
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  recenterIcon: {
    color: "#e8c547",
    fontSize: 22,
  },
  bottomBar: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  trackBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  trackBtnActive: {
    backgroundColor: "#ef4444",
  },
  trackBtnInactive: {
    backgroundColor: "#22c55e",
  },
  trackBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  sosBtn: {
    backgroundColor: "#7f1d1d",
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 28,
    alignItems: "center",
  },
  sosBtnActive: {
    backgroundColor: "#ef4444",
  },
  sosBtnCooldown: {
    backgroundColor: "#3f1010",
    opacity: 0.5,
  },
  sosBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2,
  },
  guardMarker: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(232, 197, 71, 0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  guardDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#e8c547",
    borderWidth: 2,
    borderColor: "#0d0d0d",
  },
  checkpointMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#e8c547",
  },
  checkpointCompleted: {
    borderColor: "#22c55e",
    backgroundColor: "#0a1a0a",
  },
  checkpointIcon: {
    fontSize: 14,
  },
  checkpointIconDone: {
    color: "#22c55e",
    fontWeight: "700",
  },
});
