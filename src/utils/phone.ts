/** Normalize a user-entered phone number for display/storage. Not a verification step. */
export function normalizePhoneInput(value: string): string {
  const trimmed = value.trim();
  if (!/^[+0-9().\\s-]+$/.test(trimmed)) throw new Error("Phone number contains unsupported characters.");
  const digits = trimmed.replace(/\\D/g, "");
  if (digits.length < 7 || digits.length > 15) throw new Error("Phone number must contain 7 to 15 digits.");
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}
