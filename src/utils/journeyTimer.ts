/** Pure journey countdown helpers; expiry is local UI state, not dispatch. */
export const JOURNEY_DURATION_SECONDS = 15 * 60;
export function nextJourneySeconds(current: number): number {
 if (!Number.isFinite(current) || current < 0) throw new RangeError('seconds must be finite and non-negative');
 return Math.max(0, Math.floor(current) - 1);
}
export function formatJourneyTime(seconds: number): string {
 if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('seconds must be finite and non-negative');
 const value=Math.floor(seconds);
 return `${String(Math.floor(value/60)).padStart(2,'0')}:${String(value%60).padStart(2,'0')}`;
}
