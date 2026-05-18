import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";

interface SyncIndicatorProps {
  pendingCount?: number;
}

/**
 * Shows a small animated indicator when there are pending
 * transactions waiting to sync to the server.
 * Appears in the corner of the screen with a spinning icon.
 */
export default function SyncIndicator({ pendingCount = 0 }: SyncIndicatorProps) {
  const spinAnim = useState(new Animated.Value(0))[0];
  const fadeAnim = useState(new Animated.Value(0))[0];
  const isVisible = pendingCount > 0;

  useEffect(() => {
    if (isVisible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();

      const spin = Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spin.start();

      return () => spin.stop();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
      spinAnim.setValue(0);
    }
  }, [isVisible]);

  const rotation = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Animated.Text
        style={[styles.spinner, { transform: [{ rotate: rotation }] }]}
      >
        ↻
      </Animated.Text>
      <Text style={styles.count}>{pendingCount} pending</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#2a2010",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#4a3520",
  },
  spinner: {
    color: "#e8c547",
    fontSize: 14,
  },
  count: {
    color: "#e8c547",
    fontSize: 11,
    fontWeight: "700",
  },
});
