import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { init } from "@instantdb/react-native";
import { id } from "@/lib/instant";

// Initialize InstantDB once at app root
const db = init({ appId: id });

export default function RootLayout() {
  useEffect(() => {
    // Any global initialization logic
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#0d0d0d" },
          animation: "fade",
        }}
      />
    </>
  );
}
