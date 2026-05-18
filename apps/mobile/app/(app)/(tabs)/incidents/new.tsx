import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { db } from "@/lib/instant";
import { useMyShift } from "@/hooks/useMyShift";
import { useLocationTracker } from "@/hooks/useLocationTracker";
import IncidentTypePicker from "@/components/incidents/IncidentTypePicker";
import SeverityPicker from "@/components/incidents/SeverityPicker";
import PhotoCapture from "@/components/incidents/PhotoCapture";
import type { IncidentType, IncidentSeverity } from "@shared/types/incident";

export default function NewIncidentScreen() {
  const router = useRouter();
  const { currentGuard, shift } = useMyShift();
  const { location } = useLocationTracker(shift?.id);

  const [type, setType] = useState<IncidentType>("other");
  const [severity, setSeverity] = useState<IncidentSeverity>("low");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert("Missing Title", "Please enter a title for the incident.");
      return;
    }

    if (!currentGuard || !shift) {
      Alert.alert("Error", "Unable to identify current guard or shift.");
      return;
    }

    if (!location) {
      Alert.alert(
        "No Location",
        "Cannot determine your current location. Please wait for GPS signal."
      );
      return;
    }

    setSubmitting(true);
    try {
      const incidentId = crypto.randomUUID();
      await db.tx.incidents[incidentId].update({
        guardId: currentGuard.id,
        shiftId: shift.id,
        type,
        severity,
        title: title.trim(),
        description: description.trim() || undefined,
        lat: location.lat,
        lng: location.lng,
        photoUrls: photoUrls.length > 0 ? photoUrls : undefined,
        status: "open",
        createdAt: Date.now(),
      });

      // Link to guard
      await db.tx.incidents[incidentId].link({
        guard: currentGuard.id,
      });

      // Link to shift
      await db.tx.incidents[incidentId].link({
        shift: shift.id,
      });

      Alert.alert("Reported", "Incident has been reported successfully.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert(
        "Submission Failed",
        err?.message || "Could not submit incident. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Report Incident</Text>
      </View>

      {/* Incident Type */}
      <View style={styles.section}>
        <Text style={styles.label}>Incident Type</Text>
        <IncidentTypePicker selected={type} onSelect={setType} />
      </View>

      {/* Severity */}
      <View style={styles.section}>
        <Text style={styles.label}>Severity</Text>
        <SeverityPicker selected={severity} onSelect={setSeverity} />
      </View>

      {/* Title */}
      <View style={styles.section}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Brief description of the incident"
          placeholderTextColor="#555"
          value={title}
          onChangeText={setTitle}
          maxLength={200}
        />
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.label}>Description (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Provide additional details..."
          placeholderTextColor="#555"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={5}
          maxLength={2000}
          textAlignVertical="top"
        />
      </View>

      {/* Photos */}
      <View style={styles.section}>
        <Text style={styles.label}>Photos (optional)</Text>
        <PhotoCapture photos={photoUrls} onChange={setPhotoUrls} maxPhotos={5} />
      </View>

      {/* Location Info */}
      <View style={styles.locationInfo}>
        <Text style={styles.locationLabel}>Location</Text>
        <Text style={styles.locationValue}>
          {location
            ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
            : "Acquiring GPS..."}
        </Text>
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#0d0d0d" />
        ) : (
          <Text style={styles.submitText}>Submit Incident Report</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 120,
  },
  header: {
    marginBottom: 28,
  },
  backBtn: {
    marginBottom: 12,
  },
  backText: {
    color: "#e8c547",
    fontSize: 15,
    fontWeight: "600",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f0ece4",
    letterSpacing: -0.5,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#2a2a2a",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: "#f0ece4",
  },
  textArea: {
    minHeight: 120,
    paddingTop: 14,
  },
  locationInfo: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    marginBottom: 28,
  },
  locationLabel: {
    color: "#7a7570",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  locationValue: {
    color: "#f0ece4",
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "monospace",
  },
  submitBtn: {
    backgroundColor: "#e8c547",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: "#0d0d0d",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
