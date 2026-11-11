/** Parse persisted JSON without throwing on malformed or unavailable values. */
export function parseStoredJson<T>(raw: string | null, fallback: T): T {
 if (raw === null) return fallback;
 try { return JSON.parse(raw) as T; } catch { return fallback; }
}
