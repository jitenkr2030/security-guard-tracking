import { init } from "@instantdb/react";

/**
 * InstantDB client initialization for the web dashboard.
 * The app ID is loaded from the NEXT_PUBLIC_INSTANT_APP_ID
 * environment variable so it is embedded at build time.
 */

const appId = process.env.NEXT_PUBLIC_INSTANT_APP_ID || "";

if (!appId) {
  console.warn(
    "[GuardTrack Web] Missing NEXT_PUBLIC_INSTANT_APP_ID. " +
    "Set it in your .env file."
  );
}

export const db = init({ appId });
export { appId };
