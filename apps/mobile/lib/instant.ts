import { init } from "@instantdb/react-native";

/**
 * InstantDB client initialization for the mobile app.
 * The app ID is loaded from the EXPO_PUBLIC_INSTANT_APP_ID
 * environment variable so it is embedded at build time.
 */

export const id = process.env.EXPO_PUBLIC_INSTANT_APP_ID || "";

if (!id) {
  console.warn(
    "[GuardTrack] Missing EXPO_PUBLIC_INSTANT_APP_ID. " +
    "Set it in your .env file."
  );
}

export const db = init({ appId: id });
