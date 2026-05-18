import { View, Text, StyleSheet, type ViewStyle } from "react-native";

interface BadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  size?: "sm" | "md";
  dot?: boolean;
  style?: ViewStyle;
}

/**
 * Small inline badge for status indicators, counts, and labels.
 */
export default function Badge({
  label,
  color = "#f0ece4",
  backgroundColor = "#2a2a2a",
  size = "sm",
  dot = false,
  style,
}: BadgeProps) {
  return (
    <View
      style={[
        styles.base,
        size === "sm" ? styles.sm : styles.md,
        { backgroundColor, borderColor: `${color}30` },
        style,
      ]}
    >
      {dot && (
        <View style={[styles.dot, { backgroundColor: color }]} />
      )}
      <Text
        style={[
          styles.text,
          size === "sm" ? styles.textSm : styles.textMd,
          { color },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
  },
  sm: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  md: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  text: {
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  textSm: {
    fontSize: 10,
  },
  textMd: {
    fontSize: 12,
  },
});
