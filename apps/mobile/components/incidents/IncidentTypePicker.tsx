import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { IncidentType } from "@shared/types/incident";
import { INCIDENT_TYPES, INCIDENT_TYPE_LABELS } from "@shared/constants";

interface IncidentTypePickerProps {
  selected: IncidentType;
  onSelect: (type: IncidentType) => void;
}

const TYPE_ICONS: Record<IncidentType, string> = {
  trespassing: "🚨",
  medical: "🏥",
  fire: "🔥",
  equipment: "⚙️",
  suspicious: "👁️",
  other: "📋",
};

/**
 * Horizontal scrollable grid of incident type options.
 * Each option shows an icon and label.
 */
export default function IncidentTypePicker({
  selected,
  onSelect,
}: IncidentTypePickerProps) {
  return (
    <View style={styles.grid}>
      {INCIDENT_TYPES.map((type) => {
        const isSelected = selected === type;
        return (
          <TouchableOpacity
            key={type}
            style={[styles.chip, isSelected && styles.chipSelected]}
            onPress={() => onSelect(type)}
            activeOpacity={0.7}
          >
            <Text style={styles.icon}>{TYPE_ICONS[type]}</Text>
            <Text
              style={[styles.label, isSelected && styles.labelSelected]}
            >
              {INCIDENT_TYPE_LABELS[type] || type}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  chipSelected: {
    backgroundColor: "#2a2a2a",
    borderColor: "#e8c547",
  },
  icon: {
    fontSize: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7a7570",
  },
  labelSelected: {
    color: "#f0ece4",
  },
});
