import type { Status } from "../i18n";

const URL_ = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const isConfigured = Boolean(URL_ && KEY);

export interface AppointmentInput {
  full_name: string;
  phone: string;
  service: string;
  appointment_date: string;
  time_slot: string;
  notes: string;
  status: Status;
}

export interface Appointment extends AppointmentInput {
  id: number | string;
  created_at?: string;
}

const endpoint = `${URL_}/rest/v1/appointments`;

const headers = (extra: Record<string, string> = {}) => ({
  apikey: KEY,
  Authorization: `Bearer ${KEY}`,
  "Content-Type": "application/json",
  ...extra,
});

async function ensureOk(res: Response) {
  if (!res.ok) {
    let detail = "";
    try {
      detail = await res.text();
    } catch {
      /* ignore */
    }
    throw new Error(`HTTP ${res.status} ${detail}`);
  }
}

export async function createAppointment(input: AppointmentInput): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");
  const res = await fetch(endpoint, {
    method: "POST",
    headers: headers({ Prefer: "return=minimal" }),
    body: JSON.stringify(input),
  });
  await ensureOk(res);
}

export async function listAppointments(): Promise<Appointment[]> {
  if (!isConfigured) throw new Error("CONFIG");
  const res = await fetch(`${endpoint}?select=*&order=appointment_date.asc&order=time_slot.asc`, {
    headers: headers(),
  });
  await ensureOk(res);
  return res.json();
}

export async function updateStatus(id: Appointment["id"], status: Status): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");
  const res = await fetch(`${endpoint}?id=eq.${encodeURIComponent(String(id))}`, {
    method: "PATCH",
    headers: headers({ Prefer: "return=minimal" }),
    body: JSON.stringify({ status }),
  });
  await ensureOk(res);
}

export async function deleteAppointment(id: Appointment["id"]): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");
  const res = await fetch(`${endpoint}?id=eq.${encodeURIComponent(String(id))}`, {
    method: "DELETE",
    headers: headers({ Prefer: "return=minimal" }),
  });
  await ensureOk(res);
}
