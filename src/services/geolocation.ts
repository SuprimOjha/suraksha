export type LocationPermissionState = "granted" | "prompt" | "denied" | "unsupported";
export type BrowserLocationFix = { latitude: number; longitude: number; accuracyM: number; recordedAt: string };

export async function getLocationPermissionState(): Promise<LocationPermissionState> {
  if (!("geolocation" in navigator)) return "unsupported";
  if (!navigator.permissions?.query) return "prompt";
  try {
    const result = await navigator.permissions.query({ name: "geolocation" as PermissionName });
    return result.state;
  } catch { return "prompt"; }
}

export function requestOneTimeLocation(timeoutMs = 10000): Promise<BrowserLocationFix> {
  if (!navigator.geolocation) return Promise.reject(new Error("This browser does not support location."));
  return new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(
    position => resolve({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracyM: position.coords.accuracy,
      recordedAt: new Date(position.timestamp).toISOString(),
    }),
    error => reject(new Error(error.code === error.PERMISSION_DENIED ? "Location permission was denied." : error.code === error.TIMEOUT ? "Location request timed out." : "Location is unavailable.")),
    { enableHighAccuracy: true, maximumAge: 0, timeout: timeoutMs },
  ));
}
