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
import type { IncidentType, IncidentSeverity } from "@shared/types/incident";
import IncidentTypePicker from "./IncidentTypePicker";
import SeverityPicker from "./SeverityPicker";
import PhotoCapture from "./PhotoCapture";

interface IncidentFormProps {
  guardId: string;
  shiftId: string;
  location: { lat: number; lng: number } | null;
  onSubmit: (data: {
    type: IncidentType;
    severity: IncidentSeverity;
    title: string;
    description?: string;
    photoUrls?: string[];
  }) => Promise<void>;
}

/**
 * Reusable incident form used in the new-incident screen.
 * Handles validation, type/severity selection, description, and photos.
 */
export default function IncidentForm({
  guardId,
  shiftId,
  location,
  onSubmit,
}: IncidentFormProps) {
  const [type, setType] = useState<IncidentType>("other");
  const [severity, setSeverity] = useState<IncidentSeverity>("low");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = title.trim().length > 0 && location !== null && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) {
      if (!title.trim()) {
        Alert.alert("Missing Title", "Please enter a title for the incident.");
      } else if (!location) {
        Alert.alert("No Location", "Waiting for GPS signal. Please try again.");
      }
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        severity,
        title: title.trim(),
        description: description.trim() || undefined,
        photoUrls: photoUrls.length > 0 ? photoUrls : undefined,
      });

      // Reset form on success
      setTitle("");
      setDescription("");
      setPhotoUrls([]);
      setType("other");
      setSeverity("low");
    } catch (err: any) {
      Alert.alert("Error", err?.message || "Failed to submit incident.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Type */}
      <View style={styles.section}>
        <Text style={styles.label}>INCIDENT TYPE</Text>
        <IncidentTypePicker selected={type} onSelect={setType} />
      </View>

      {/* Severity */}
      <View style={styles.section}>
        <Text style={styles.label}>SEVERITY</Text>
        <SeverityPicker selected={severity} onSelect={setSeverity} />
      </View>

      {/* Title */}
      <View style={styles.section}>
        <Text style={styles.label}>TITLE</Text>
        <TextInput
          style={styles.input}
          placeholder="Brief description of the incident"
          placeholderTextColor="#444"
          value={title}
          onChangeText={setTitle}
          maxLength={200}
          returnKeyType="next"
        />
        <Text style={styles.charCount}>{title.length}/200</Text>
      </View>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.label}>DESCRIPTION (OPTIONAL)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Additional details, witness info, etc."
          placeholderTextColor="#444"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={5}
          maxLength={2000}
          textAlignVertical="top"
        />
        <Text style={styles.charCount}>{description.length}/2000</Text>
      </View>

      {/* Photos */}
      <View style={styles.section}>
        <Text style={styles.label}>PHOTOS (OPTIONAL)</Text>
        <PhotoCapture photos={photoUrls} onChange={setPhotoUrls} maxPhotos={5} />
      </View>

      {/* Location Status */}
      <View style={styles.locationRow}>
        <View
          style={[
            styles.locationDot,
            { backgroundColor: location ? "#22c55e" : "#f59e0b" },
          ]}
        />
        <Text style={styles.locationText}>
          {location
            ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
            : "Acquiring GPS signal..."}
        </Text>
      </View>

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={!canSubmit}
      >
        {submitting ? (
          <ActivityIndicator color="#0d0d0d" />
        ) : (
          <Text style={styles.submitText}>Submit Report</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  section: {
    marginBottom: 22,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    color: "#7a7570",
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
  charCount: {
    fontSize: 11,
    color: "#444",
    textAlign: "right",
    marginTop: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  locationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  locationText: {
    color: "#7a7570",
    fontSize: 12,
    fontFamily: "monospace",
  },
  submitBtn: {
    backgroundColor: "#e8c547",
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: "center",
  },
  submitBtnDisabled: {
    backgroundColor: "#2a2a2a",
    opacity: 0.6,
  },
  submitText: {
    color: "#0d0d0d",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
