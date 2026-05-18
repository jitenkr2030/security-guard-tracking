import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

interface PhotoCaptureProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  maxPhotos?: number;
}

/**
 * Photo capture widget for incident reports.
 * Shows a grid of captured photos with an "Add" button
 * that opens the device camera.
 */
export default function PhotoCapture({
  photos,
  onChange,
  maxPhotos = 5,
}: PhotoCaptureProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useState<any>(null);

  const canAdd = photos.length < maxPhotos;

  const handleAddPress = async () => {
    if (!canAdd) {
      Alert.alert("Limit Reached", `Maximum ${maxPhotos} photos allowed.`);
      return;
    }

    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert(
          "Camera Permission",
          "Camera access is needed to capture incident photos."
        );
        return;
      }
    }

    setShowCamera(true);
  };

  const handleCapture = async () => {
    if (capturing) return;
    setCapturing(true);

    try {
      // In production, use cameraRef.current.takePictureAsync()
      // For now, simulate with a placeholder URI
      const mockUri = `photo_${Date.now()}.jpg`;
      onChange([...photos, mockUri]);
      setShowCamera(false);
    } catch (err) {
      Alert.alert("Capture Failed", "Could not take photo. Try again.");
    } finally {
      setCapturing(false);
    }
  };

  const handleRemove = (index: number) => {
    Alert.alert("Remove Photo", "Remove this photo from the report?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          const updated = photos.filter((_, i) => i !== index);
          onChange(updated);
        },
      },
    ]);
  };

  // Camera view
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing="back" ref={cameraRef[0]}>
          <View style={styles.cameraOverlay}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setShowCamera(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.shutterBtn}
              onPress={handleCapture}
              disabled={capturing}
            >
              {capturing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.shutterInner} />
              )}
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  // Photo grid
  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {photos.map((uri, index) => (
          <TouchableOpacity
            key={index}
            style={styles.thumbnail}
            onPress={() => handleRemove(index)}
            onLongPress={() => handleRemove(index)}
          >
            <View style={styles.thumbnailInner}>
              <Text style={styles.thumbnailText}>📷</Text>
              <Text style={styles.thumbnailIndex}>{index + 1}</Text>
            </View>
            <View style={styles.removeOverlay}>
              <Text style={styles.removeIcon}>✕</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Add Button */}
        {canAdd && (
          <TouchableOpacity style={styles.addBtn} onPress={handleAddPress}>
            <Text style={styles.addIcon}>+</Text>
            <Text style={styles.addLabel}>Add</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.counter}>
        {photos.length}/{maxPhotos} photos
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
  },
  thumbnailInner: {
    width: "100%",
    height: "100%",
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#2a2a2a",
    borderRadius: 10,
  },
  thumbnailText: {
    fontSize: 24,
  },
  thumbnailIndex: {
    fontSize: 10,
    color: "#555",
    marginTop: 2,
  },
  removeOverlay: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(239, 68, 68, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  removeIcon: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  addBtn: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#2a2a2a",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111",
  },
  addIcon: {
    color: "#e8c547",
    fontSize: 28,
    fontWeight: "300",
  },
  addLabel: {
    color: "#555",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
  },
  counter: {
    fontSize: 11,
    color: "#444",
    marginTop: 8,
  },
  cameraContainer: {
    height: 300,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 24,
  },
  cancelBtn: {
    position: "absolute",
    top: 16,
    left: 16,
  },
  cancelText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  shutterBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  shutterInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
  },
});
