
import type { Status } from "../i18n";
import { getValidAccessToken } from "./auth";

const URL_ = (import.meta.env.VITE_SUPABASE_URL ?? "").replace(/\/+$/, "");
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

export const isConfigured = Boolean(URL_ && KEY);

export type BookingSource = "online" | "receptionist";
export type PatientType = "normal" | "follow_up";

export interface AppointmentInput {
  full_name: string;
  phone: string;
  service: string;
  appointment_date: string;
  time_slot: string;
  notes: string;
  status: Status;
  booking_source: BookingSource;
  patient_type: PatientType;
  follow_up_rank?: number | null;
}

export interface Appointment extends AppointmentInput {
  id: number | string;
  created_at?: string;
  online_request_number?: number | null;
  online_request_date?: string | null;
}

const endpoint = `${URL_}/rest/v1/appointments`;

function publicHeaders(extra: Record<string, string> = {}) {
  return {
    apikey: KEY,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function adminHeaders(extra: Record<string, string> = {}) {
  const token = await getValidAccessToken();
  if (!token) throw new Error("يجب تسجيل الدخول أولاً");

  return {
    ...publicHeaders(extra),
    Authorization: `Bearer ${token}`,
  };
}

async function ensureOk(res: Response) {
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${detail}`);
  }
}

export async function createAppointment(
  input: AppointmentInput
): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      ...publicHeaders({ Prefer: "return=minimal" }),
      Authorization: `Bearer ${KEY}`,
    },
    body: JSON.stringify(input),
  });

  await ensureOk(res);
}

export async function listAppointments(): Promise<Appointment[]> {
  if (!isConfigured) throw new Error("CONFIG");

  const token = await getValidAccessToken();
  if (!token) throw new Error("يجب تسجيل الدخول أولاً");

  const res = await fetch(
    `${endpoint}?select=*&order=appointment_date.asc&order=time_slot.asc`,
    {
      headers: {
        ...publicHeaders(),
        Authorization: `Bearer ${token}`,
      },
    }
  );

  await ensureOk(res);
  return res.json();
}

export async function updateStatus(
  id: Appointment["id"],
  status: Status
): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");

  const res = await fetch(
    `${endpoint}?id=eq.${encodeURIComponent(String(id))}`,
    {
      method: "PATCH",
      headers: await adminHeaders({ Prefer: "return=minimal" }),
      body: JSON.stringify({ status }),
    }
  );

  await ensureOk(res);
}

export async function updatePatientType(
  id: Appointment["id"],
  patientType: PatientType,
  rank: number | null
): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");

  const res = await fetch(
    `${endpoint}?id=eq.${encodeURIComponent(String(id))}`,
    {
      method: "PATCH",
      headers: await adminHeaders({ Prefer: "return=minimal" }),
      body: JSON.stringify({
        patient_type: patientType,
        follow_up_rank: patientType === "follow_up" ? rank : null,
      }),
    }
  );

  await ensureOk(res);
}

export async function deleteAppointment(
  id: Appointment["id"]
): Promise<void> {
  if (!isConfigured) throw new Error("CONFIG");

  const res = await fetch(
    `${endpoint}?id=eq.${encodeURIComponent(String(id))}`,
    {
      method: "DELETE",
      headers: await adminHeaders({ Prefer: "return=minimal" }),
    }
  );

  await ensureOk(res);
}

export interface TrackedAppointment {
  appointment_status: string;
  appointment_time: string;
  online_request_number: number | null;
  queue_position: number | null;
}

export async function trackAppointment(
  phone: string,
  date: string
): Promise<TrackedAppointment[]> {
  if (!isConfigured) throw new Error("CONFIG");

  const res = await fetch(`${URL_}/rest/v1/rpc/track_appointment_v2`, {
    method: "POST",
    headers: {
      ...publicHeaders(),
      Authorization: `Bearer ${KEY}`,
    },
    body: JSON.stringify({
      p_phone: phone,
      p_date: date,
    }),
  });

  await ensureOk(res);
  return res.json();
}
