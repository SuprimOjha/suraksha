const PHONE_ALLOWED = /^[+0-9().\\s-]+$/;

/** Basic input hygiene only; this does not verify that a number exists or can receive messages. */
export function isValidPhoneInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || !PHONE_ALLOWED.test(trimmed)) return false;
  const digits = trimmed.replace(/\\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}
