import type { BrowserLocationFix } from './geolocation';
/** Reject impossible or unusably inaccurate browser location fixes before display. */
export function isUsableLocationFix(fix: BrowserLocationFix, nowMs = Date.now(), maxAgeMs = 120_000, maxAccuracyM = 10_000): boolean {
 const values=[fix.latitude,fix.longitude,fix.accuracyM,Date.parse(fix.recordedAt)];
 if (!values.every(Number.isFinite)) return false;
 const [lat,lon,accuracy,recorded]=values;
 if (lat < -90 || lat > 90 || lon < -180 || lon > 180 || accuracy <= 0 || accuracy > maxAccuracyM) return false;
 const age=nowMs-recorded;
 return age >= -30_000 && age <= maxAgeMs;
}
