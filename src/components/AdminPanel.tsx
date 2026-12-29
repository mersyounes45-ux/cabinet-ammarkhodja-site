
import { useCallback, useEffect, useMemo, useState } from "react";
import { STATUSES, T, type Lang, type Status } from "../i18n";
import {
  deleteAppointment,
  isConfigured,
  listAppointments,
  updateStatus,
  updatePatientType,
  type Appointment,
  type PatientType,
} from "../lib/supabase";
import { cn } from "../utils/cn";
import BookingForm from "./BookingForm";

type Props = {
  lang: Lang;
};

export default function AdminPanel({ lang }: Props) {
  const t = T[lang].admin;
  const ar = lang === "ar";

  const labels = {
    daysTitle: ar ? "المواعيد حسب اليوم" : "Rendez-vous par jour",
    allDays: ar ? "كل الأيام" : "Tous les jours",
    normal: ar ? "موعد عادي" : "Rendez-vous normal",
    followUp: ar ? "موعد متابعة" : "Rendez-vous de contrôle",
    normalPatients: ar ? "المواعيد العادية" : "Rendez-vous normaux",
    followUps: ar ? "مواعيد المتابعة" : "Rendez-vous de suivi",
    normalPatient: ar ? "مريض عادي" : "Nouveau patient",
    followUpPatient: ar ? "مريض متابعة" : "Patient de suivi",
    changeType: ar ? "نوع الموعد" : "Type de rendez-vous",
    serviceLabels: {
      Consultation: ar ? "فحص واستشارة" : "Consultation",
      Détartrage: ar ? "إزالة الجير" : "Détartrage",
      "Soins dentaires": ar ? "علاج الأسنان" : "Soins dentaires",
      Extraction: ar ? "خلع الأسنان" : "Extraction",
      Autre: ar ? "أخرى" : "Autre",
    } as Record<string, string>,
    timeLabels: {
      Matin: ar ? "صباحًا" : "Matin",
      "Après-midi": ar ? "مساءً" : "Après-midi",
    } as Record<string, string>,
  };

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [priorityValues, setPriorityValues] = useState<Record<number, string>>({});
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (!isConfigured()) throw new Error("Supabase is not configured");
      const data = await listAppointments();
      setAppointments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setLoading(false);
    }
  }, [t.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const dates = useMemo(
    () => [...new Set(
      appointments
        .map((a) => a.appointment_date)
        .filter((date): date is string => Boolean(date))
    )].sort(),
    [appointments]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchesDate = selectedDate === "all" || a.appointment_date === selectedDate;
      const matchesSearch =
        !term ||
        (a.full_name ?? "").toLowerCase().includes(term) ||
        (a.phone ?? "").includes(term);
      return matchesDate && matchesSearch;
    });
  }, [appointments, selectedDate, search]);

  const normalPatients = filtered.filter((a) => a.patient_type !== "follow_up");
  const followUps = filtered.filter((a) => a.patient_type === "follow_up");

  const changeStatus = async (id: number, status: Status) => {
    setSavingId(id);
    setMessage("");
    setError("");
    try {
      await updateStatus(id, status);
      setAppointments((old) =>
        old.map((a) => (a.id === id ? { ...a, status } : a))
      );
      setMessage(t.updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setSavingId(null);
    }
  };

  const changeType = async (id: number, patient_type: PatientType) => {
    setSavingId(id);
    setMessage("");
    setError("");
    try {
      await updatePatientType(
        id,
        patient_type,
        patient_type === "follow_up"
          ? (appointments.find((a) => a.id === id)?.follow_up_rank ?? null)
          : null
      );
      await load();
      setMessage(t.typeUpdated);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setSavingId(null);
    }
  };

  const savePriority = async (id: number) => {
    const rank = Number(priorityValues[id]);
    if (!Number.isInteger(rank) || rank < 1) {
      setError(t.priorityError);
      return;
    }
    setSavingId(id);
    setError("");
    try {
      await updatePatientType(id, "follow_up", rank);
      await load();
      setMessage(t.prioritySaved);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setSavingId(null);
    }
  };

  const removeAppointment = async (id: number) => {
    if (!window.confirm(t.confirmDelete)) return;
    setSavingId(id);
    setError("");
    try {
      await deleteAppointment(id);
      setAppointments((old) => old.filter((a) => a.id !== id));
      setMessage(t.deleted);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setSavingId(null);
    }
  };

  const renderPatient = (a: Appointment) => {
    const isFollowUp = a.patient_type === "follow_up";
    const rank = isFollowUp ? a.follow_up_rank : a.online_request_number;

    return (
      <article
        key={a.id}
        className={cn(
          "rounded-xl border p-3 shadow-sm",
          isFollowUp ? "border-red-300 bg-red-50" : "border-sky-200 bg-sky-50"
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold",
              isFollowUp ? "bg-red-600 text-white" : "bg-sky-600 text-white"
            )}
          >
            {rank ?? "—"}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-bold text-slate-900">{a.full_name}</h3>
              <span
                className={cn(
                  "rounded-full px-2 py-1 text-xs font-semibold",
                  isFollowUp ? "bg-red-200 text-red-800" : "bg-sky-200 text-sky-800"
                )}
              >
                {isFollowUp ? labels.followUp : labels.normal}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600" dir="ltr">{a.phone}</p>
          </div>

          <button
            type="button"
            onClick={() => void removeAppointment(a.id)}
            disabled={savingId === a.id}
            className="rounded-lg p-2 text-red-600 hover:bg-red-100"
            title={t.delete}
          >
            ✕
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg bg-white/80 p-2">
            <p className="text-xs text-slate-500">{t.serviceLabel}</p>
            <p className="font-semibold text-slate-800">
              {labels.serviceLabels[a.service ?? ""] || a.service || "—"}
            </p>
          </div>

          <div className="rounded-lg bg-white/80 p-2">
            <p className="text-xs text-slate-500">{t.dateLabel}</p>
            <p className="font-semibold text-slate-800">{a.appointment_date || "—"}</p>
          </div>

          <div className="rounded-lg bg-white/80 p-2">
            <p className="text-xs text-slate-500">{t.timeLabel}</p>
            <p className="font-semibold text-slate-800">
              {labels.timeLabels[a.time_slot ?? ""] || a.time_slot || "—"}
            </p>
          </div>

          <div className="rounded-lg bg-white/80 p-2">
            <p className="text-xs text-slate-500">{t.statusLabel}</p>
            <select
              value={a.status}
              disabled={savingId === a.id}
              onChange={(e) => void changeStatus(a.id, e.target.value as Status)}
              className="mt-1 w-full rounded-md border border-slate-200 bg-white p-1 text-sm"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{t.statusLabels[status]}</option>
              ))}
            </select>
          </div>
        </div>

        {a.notes && (
          <div className="mt-2 rounded-lg bg-white/80 p-2 text-sm">
            <span className="font-semibold">{t.notesLabel}: </span>
            {a.notes}
          </div>
        )}

        <div className="mt-3 border-t border-slate-200 pt-3">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            {labels.changeType}
          </label>
          <select
            value={isFollowUp ? "follow_up" : "normal"}
            disabled={savingId === a.id}
            onChange={(e) => void changeType(a.id, e.target.value as PatientType)}
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
          >
            <option value="normal">{labels.normalPatient}</option>
            <option value="follow_up">{labels.followUpPatient}</option>
          </select>

          {isFollowUp && (
            <div className="mt-2 flex gap-2">
              <input
                type="number"
                min="1"
                value={priorityValues[a.id] ?? String(a.follow_up_rank ?? "")}
                onChange={(e) =>
                  setPriorityValues((old) => ({ ...old, [a.id]: e.target.value }))
                }
                placeholder={t.priority}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-2 text-sm"
              />
              <button
                type="button"
                onClick={() => void savePriority(a.id)}
                disabled={savingId === a.id}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {t.savePriority}
              </button>
            </div>
          )}
        </div>
      </article>
    );
  };

  return (
    <main
      dir={ar ? "rtl" : "ltr"}
      className="min-h-screen bg-slate-50 px-3 py-5 sm:px-6"
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t.title}</h1>
            <p className="text-sm text-slate-500">{t.daysHint}</p>
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold"
          >
            {t.refresh}
          </button>
        </header>

        <section className="mb-4 rounded-xl border border-slate-200 bg-white p-3">
          <h2 className="mb-2 font-bold text-slate-800">{labels.daysTitle}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setSelectedDate("all")}
              className={cn(
                "shrink-0 rounded-lg px-3 py-2 text-sm font-semibold",
                selectedDate === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"
              )}
            >
              {labels.allDays}
            </button>
            {dates.map((date) => (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-2 text-sm font-semibold",
                  selectedDate === date ? "bg-sky-600 text-white" : "bg-sky-50 text-sky-800"
                )}
              >
                {date}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-800 p-3 text-white">
            <p className="text-xs opacity-80">{t.total}</p>
            <p className="text-2xl font-bold">{filtered.length}</p>
          </div>
          <div className="rounded-xl bg-sky-600 p-3 text-white">
            <p className="text-xs opacity-90">{labels.normalPatients}</p>
            <p className="text-2xl font-bold">{normalPatients.length}</p>
          </div>
          <div className="rounded-xl bg-red-600 p-3 text-white">
            <p className="text-xs opacity-90">{labels.followUps}</p>
            <p className="text-2xl font-bold">{followUps.length}</p>
          </div>
          <div className="rounded-xl bg-amber-500 p-3 text-white">
            <p className="text-xs opacity-90">{t.pending}</p>
            <p className="text-2xl font-bold">
              {filtered.filter((a) => a.status === "En attente").length}
            </p>
          </div>
        </section>

        <section className="mb-4 flex flex-wrap gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2"
          />
          <button
            type="button"
            onClick={() => setShowForm((value) => !value)}
            className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white"
          >
            {t.add}
          </button>
        </section>

        {showForm && (
          <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
            <BookingForm
              lang={lang}
              admin
              onCreated={() => {
                setShowForm(false);
                void load();
              }}
            />
          </section>
        )}

        {message && (
          <p className="mb-3 rounded-lg bg-emerald-100 p-3 text-sm text-emerald-800">{message}</p>
        )}
        {error && (
          <p className="mb-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">{error}</p>
        )}

        {loading ? (
          <p className="py-10 text-center text-slate-500">{t.loading}</p>
        ) : filtered.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-center text-slate-500">{t.empty}</p>
        ) : (
          <div className="space-y-5">
            {followUps.length > 0 && (
              <section>
                <h2 className="mb-3 font-bold text-red-800">
                  {labels.followUps} ({followUps.length})
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[...followUps]
                    .sort((a, b) => (a.follow_up_rank ?? 9999) - (b.follow_up_rank ?? 9999))
                    .map(renderPatient)}
                </div>
              </section>
            )}

            {normalPatients.length > 0 && (
              <section>
                <h2 className="mb-3 font-bold text-sky-800">
                  {labels.normalPatients} ({normalPatients.length})
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[...normalPatients]
                    .sort((a, b) => (a.online_request_number ?? 9999) - (b.online_request_number ?? 9999))
                    .map(renderPatient)}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
```
