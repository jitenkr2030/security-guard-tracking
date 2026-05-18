import * as ExpoLocation from "expo-location";
import { LOCATION_PING_INTERVAL_MS } from "@shared/constants";

export interface LocationConfig {
  accuracy: ExpoLocation.LocationAccuracy;
  timeInterval: number;
  distanceInterval: number;
  deferredUpdatesInterval: number;
}

/**
 * Default tracking configuration optimised for security patrol.
 * High accuracy, updates every LOCATION_PING_INTERVAL_MS or every 5 meters.
 */
export const TRACKING_CONFIG: LocationConfig = {
  accuracy: ExpoLocation.LocationAccuracy.High,
  timeInterval: LOCATION_PING_INTERVAL_MS,
  distanceInterval: 5,
  deferredUpdatesInterval: LOCATION_PING_INTERVAL_MS,
};

/**
 * Request foreground location permissions.
 * Returns true if granted.
 */
export async function requestForegroundPermission(): Promise<boolean> {
  const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
  return status === "granted";
}

/**
 * Request background location permissions.
 * Must be called AFTER foreground permission is granted.
 * Returns true if granted.
 */
export async function requestBackgroundPermission(): Promise<boolean> {
  const { status } = await ExpoLocation.requestBackgroundPermissionsAsync();
  return status === "granted";
}

/**
 * Get the device's last known position (fast, low battery).
 */
export async function getLastKnownPosition(): Promise<ExpoLocation.LocationObject | null> {
  try {
    return await ExpoLocation.getLastKnownPositionAsync();
  } catch {
    return null;
  }
}

/**
 * Get a fresh GPS fix (slower, higher accuracy).
 */
export async function getCurrentPosition(): Promise<ExpoLocation.LocationObject> {
  return ExpoLocation.getCurrentPositionAsync({
    accuracy: ExpoLocation.LocationAccuracy.High,
  });
}

/**
 * Start a background location task that continues even when the app is minimised.
 * Requires background permission and a foreground service on Android.
 */
export async function startBackgroundTracking(): Promise<boolean> {
  const hasPermission = await requestBackgroundPermission();
  if (!hasPermission) return false;

  const isTaskDefined = await ExpoLocation.hasStartedLocationUpdatesAsync(
    "backgroundLocationTask"
  );

  if (!isTaskDefined) {
    try {
      await ExpoLocation.startLocationUpdatesAsync("backgroundLocationTask", {
        accuracy: ExpoLocation.LocationAccuracy.High,
        timeInterval: TRACKING_CONFIG.timeInterval,
        distanceInterval: TRACKING_CONFIG.distanceInterval,
        deferredUpdatesInterval: TRACKING_CONFIG.deferredUpdatesInterval,
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: "GuardTrack",
          notificationBody: "Tracking your patrol location",
          notificationColor: "#e8c547",
        },
      });
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Stop the background location task.
 */
export async function stopBackgroundTracking(): Promise<void> {
  const isTaskDefined = await ExpoLocation.hasStartedLocationUpdatesAsync(
    "backgroundLocationTask"
  );
  if (isTaskDefined) {
    await ExpoLocation.stopLocationUpdatesAsync("backgroundLocationTask");
  }
}
