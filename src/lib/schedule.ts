export const FRIDAY = 5;

export const pad = (n: number) => String(n).padStart(2, "0");

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Parse YYYY-MM-DD as a LOCAL date (avoids UTC off-by-one). */
export function fromISO(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export const todayISO = () => toISO(new Date());

export const isFriday = (iso: string) => fromISO(iso)?.getDay() === FRIDAY;

export const isPast = (iso: string) => iso < todayISO();

/** Normalise Arabic-Indic / Persian digits to ASCII and keep digits only. */
export function digitsOnly(value: string, max = 10): string {
  const ascii = value
    .replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
  return ascii.replace(/\D/g, "").slice(0, max);
}

export type DateCheck = "ok" | "empty" | "invalid" | "past" | "friday";

export function checkDate(iso: string): DateCheck {
  if (!iso) return "empty";
  if (!fromISO(iso)) return "invalid";
  if (isPast(iso)) return "past";
  if (isFriday(iso)) return "friday";
  return "ok";
}

/** Has this slot already ended for today? Morning ends 12:00, afternoon 17:00. */
export function slotElapsed(iso: string, slot: string, now = new Date()): boolean {
  if (iso !== toISO(now)) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (slot.startsWith("08:30")) return minutes >= 12 * 60;
  return minutes >= 17 * 60;
}
