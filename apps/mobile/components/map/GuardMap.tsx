import { useRef, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline, Circle } from "react-native-maps";
import type { Checkpoint } from "@shared/types/checkpoint";
import type { TrailPoint } from "@shared/types/location";

interface GuardMapProps {
  location: { lat: number; lng: number } | null;
  trail: TrailPoint[];
  checkpoints: Checkpoint[];
  completedIds: Set<string>;
  followGuard?: boolean;
}

const darkMapStyle = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#304a7d" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#0e1626" }],
  },
];

export default function GuardMap({
  location,
  trail,
  checkpoints,
  completedIds,
  followGuard = true,
}: GuardMapProps) {
  const mapRef = useRef<MapView>(null);

  // Auto-center on guard when location updates
  useEffect(() => {
    if (!location || !followGuard || !mapRef.current) return;

    mapRef.current.animateToRegion(
      {
        latitude: location.lat,
        longitude: location.lng,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      },
      500
    );
  }, [location?.lat, location?.lng, followGuard]);

  const initialRegion = location
    ? {
        latitude: location.lat,
        longitude: location.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }
    : {
        latitude: 37.7749,
        longitude: -122.4194,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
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

        {/* Trail */}
        {trail.length > 1 && (
          <Polyline
            coordinates={trail.map((p) => ({
              latitude: p.lat,
              longitude: p.lng,
            }))}
            strokeColor="#e8c547"
            strokeWidth={3}
          />
        )}

        {/* Checkpoints */}
        {checkpoints.map((cp) => {
          const isCompleted = completedIds.has(cp.id);
          return (
            <View key={cp.id}>
              <Marker
                coordinate={{ latitude: cp.lat, longitude: cp.lng }}
                anchor={{ x: 0.5, y: 0.5 }}
              >
                <View
                  style={[
                    styles.checkpointMarker,
                    isCompleted && styles.checkpointCompleted,
                  ]}
                >
                  <View
                    style={[
                      styles.checkpointInner,
                      isCompleted && styles.checkpointInnerDone,
                    ]}
                  />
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
  },
  map: {
    width: "100%",
    height: "100%",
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
    width: 28,
    height: 28,
    borderRadius: 14,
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
  checkpointInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#e8c547",
  },
  checkpointInnerDone: {
    backgroundColor: "#22c55e",
  },
});
