import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import type { IncidentSeverity } from "@shared/types/incident";
import { INCIDENT_SEVERITIES, INCIDENT_SEVERITY_COLORS } from "@shared/constants";

interface SeverityPickerProps {
  selected: IncidentSeverity;
  onSelect: (severity: IncidentSeverity) => void;
}

const SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

/**
 * Row of severity level options with color-coded indicators.
 */
export default function SeverityPicker({
  selected,
  onSelect,
}: SeverityPickerProps) {
  return (
    <View style={styles.row}>
      {INCIDENT_SEVERITIES.map((severity) => {
        const isSelected = selected === severity;
        const color = INCIDENT_SEVERITY_COLORS[severity];

        return (
          <TouchableOpacity
            key={severity}
            style={[
              styles.option,
              isSelected && {
                borderColor: color,
                backgroundColor: `${color}15`,
              },
            ]}
            onPress={() => onSelect(severity)}
            activeOpacity={0.7}
          >
            <View style={[styles.dot, { backgroundColor: color }]} />
            <Text
              style={[
                styles.label,
                isSelected && { color },
              ]}
            >
              {SEVERITY_LABELS[severity]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
  },
  option: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7a7570",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
