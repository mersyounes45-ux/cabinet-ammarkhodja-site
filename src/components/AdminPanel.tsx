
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
import { ToothIcon, TrashIcon } from "./Icons";

const statusStyle: Record<Status, string> = {
  "En attente": "bg-amber-100 text-amber-800 ring-amber-200",
  Confirmé: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  Terminé: "bg-sky-100 text-sky-800 ring-sky-200",
  Annulé: "bg-rose-100 text-rose-800 ring-rose-200",
};

export default function AdminPanel({
  lang,
  onToggle,
}: {
  lang: Lang;
  onToggle: () => void;
}) {
  const t = T[lang].admin;
  const [items, setItems] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [dateFilter, setDateFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [savingPriority, setSavingPriority] = useState<string | number | null>(null);
  const [priorityDrafts, setPriorityDrafts] = useState<Record<string, string>>({});

  const flash = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await listAppointments());
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setLoading(false);
    }
  }, [t.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    return items
      .filter(
        (a) =>
          (filter === "all" || a.status === filter) &&
          (!dateFilter || a.appointment_date === dateFilter) &&
          (!q ||
            a.full_name?.toLowerCase().includes(q) ||
            a.phone?.includes(q))
      )
      .sort((a, b) => {
        const dateCompare = (a.appointment_date ?? "").localeCompare(
          b.appointment_date ?? ""
        );
        if (dateCompare !== 0) return dateCompare;

        const aFollow = a.patient_type === "follow_up";
        const bFollow = b.patient_type === "follow_up";

        if (aFollow !== bFollow) return aFollow ? -1 : 1;

        if (aFollow && bFollow) {
          const rankA = a.follow_up_rank ?? Number.MAX_SAFE_INTEGER;
          const rankB = b.follow_up_rank ?? Number.MAX_SAFE_INTEGER;
          if (rankA !== rankB) return rankA - rankB;
        }

        return (a.time_slot ?? "").localeCompare(b.time_slot ?? "");
      });
  }, [items, query, filter, dateFilter]);

  const changeStatus = async (a: Appointment, status: Status) => {
    const previous = items;
    setItems((list) =>
      list.map((x) => (x.id === a.id ? { ...x, status } : x))
    );
    try {
      await updateStatus(a.id, status);
      flash(t.updated);
    } catch (err) {
      setItems(previous);
      setError(err instanceof Error ? err.message : t.loadError);
    }
  };

  const changePatientType = async (
    a: Appointment,
    patientType: PatientType
  ) => {
    const previous = items;
    const rank =
      patientType === "follow_up"
        ? a.follow_up_rank && a.follow_up_rank > 0
          ? a.follow_up_rank
          : 1
        : null;

    setItems((list) =>
      list.map((x) =>
        x.id === a.id
          ? { ...x, patient_type: patientType, follow_up_rank: rank }
          : x
      )
    );

    try {
      await updatePatientType(a.id, patientType, rank);
      flash("تم تحديث نوع الموعد");
    } catch (err) {
      setItems(previous);
      setError(err instanceof Error ? err.message : t.loadError);
    }
  };

  const savePriority = async (a: Appointment) => {
    const rank = Number(priorityDrafts[String(a.id)]);

    if (!Number.isInteger(rank) || rank < 1) {
      setError("رقم الأولوية يجب أن يكون عددًا صحيحًا يبدأ من 1.");
      return;
    }

    const previous = items;
    setSavingPriority(a.id);
    setError("");

    setItems((list) =>
      list.map((x) =>
        x.id === a.id ? { ...x, follow_up_rank: rank } : x
      )
    );

    try {
      await updatePatientType(a.id, "follow_up", rank);
      setPriorityDrafts((drafts) => {
        const next = { ...drafts };
        delete next[String(a.id)];
        return next;
      });
      flash("تم حفظ أولوية المتابعة");
    } catch (err) {
      setItems(previous);
      setError(err instanceof Error ? err.message : t.loadError);
    } finally {
      setSavingPriority(null);
    }
  };

  const remove = async (a: Appointment) => {
    if (!window.confirm(t.confirmDelete)) return;
    try {
      await deleteAppointment(a.id);
      setItems((list) => list.filter((x) => x.id !== a.id));
      flash(t.deleted);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.loadError);
    }
  };

  const stats = [
    { label: t.total, value: items.length },
    {
      label: t.pending,
      value: items.filter((a) => a.status === "En attente").length,
    },
    {
      label: t.confirmed,
      value: items.filter((a) => a.status === "Confirmé").length,
    },
  ];

  const fmtDate = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${T[lang].months[m - 1] ?? ""} ${y}`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-sky-200 bg-sky-50 text-sky-600">
              <ToothIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold text-slate-800">
              {t.title}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onToggle}
              className="rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-600 hover:border-rose-300 hover:text-rose-500"
            >
              {T[lang].switchTo}
            </button>
            <a
              href={window.location.pathname}
              className="text-sm text-sky-700 hover:text-rose-500"
            >
              {t.back}
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-8">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((s, index) => (
            <div
              key={s.label}
              className={cn(
                "rounded-xl border p-4 shadow-sm",
                index === 0 && "border-sky-200 bg-sky-50",
                index === 1 && "border-amber-200 bg-amber-50",
                index === 2 && "border-emerald-200 bg-emerald-50"
              )}
            >
              <div className="text-[11px] font-medium text-slate-500">
                {s.label}
              </div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-800">
                {s.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-end gap-3">
          <input
            className="field max-w-xs flex-1"
            placeholder={t.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">{t.filterDate}</label>
            <input
              type="date"
              className="field w-auto"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(["all", ...STATUSES] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs transition",
                  filter === s
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"
                )}
              >
                {s === "all" ? t.all : t.statusLabels[s]}
              </button>
            ))}
          </div>

          <div className="ms-auto flex gap-2">
            <button
              onClick={() => void load()}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:border-sky-300"
            >
              {t.refresh}
            </button>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="rounded-full bg-slate-900 px-5 py-2 text-sm text-white hover:bg-sky-600"
            >
              {showForm ? "×" : "+"} {t.add}
            </button>
          </div>
        </div>

        {showForm && (
          <div className="mt-6 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-display text-xl font-semibold text-slate-800">
              {t.createdTitle}
            </h2>
            <BookingForm
              lang={lang}
              admin
              onCreated={() => {
                setShowForm(false);
                flash(t.saved);
                void load();
              }}
            />
          </div>
        )}

        {!isConfigured && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {T[lang].booking.errors.config}
          </div>
        )}

        {error && isConfigured && (
          <div
            role="alert"
            className="mt-5 break-all rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600"
          >
            {error}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
              {t.loading}
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
              {t.empty}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((a, index) => (
                <article
                  key={a.id}
                  className={cn(
                    "overflow-hidden rounded-xl border shadow-sm transition hover:shadow-md",
                    a.patient_type === "follow_up"
                      ? "border-amber-200 bg-amber-50/60"
                      : index % 2 === 0
                        ? "border-sky-200 bg-sky-50/50"
                        : "border-violet-200 bg-violet-50/50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/80 px-4 py-3">
                    <span className="text-xs font-semibold text-slate-500">
                      {a.patient_type === "follow_up"
                        ? "موعد متابعة"
                        : "موعد عادي"}
                    </span>

                    {a.patient_type === "follow_up" ? (
                      <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-bold text-amber-900">
                        أولوية {a.follow_up_rank ?? "—"}
                      </span>
                    ) : a.online_request_number != null ? (
                      <div className="flex items-center gap-2 rounded-lg border border-sky-200 bg-white px-3 py-1">
                        <span className="text-xs font-semibold text-sky-700">
                          رقم الانتظار
                        </span>
                        <span className="text-2xl font-extrabold leading-none tabular-nums text-sky-800">
                          {a.online_request_number}
                        </span>
                      </div>
                    ) : (
                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs text-slate-500">
                        لم يخصص رقم بعد
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="mb-3">
                      <h3 className="text-base font-bold text-slate-800">
                        {a.full_name}
                      </h3>
                      <div
                        dir="ltr"
                        className={cn(
                          "mt-1 text-sm font-medium tabular-nums text-slate-500",
                          lang === "ar" && "text-right"
                        )}
                      >
                        {a.phone}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg border border-white bg-white/80 p-2">
                        <div className="text-[10px] font-medium text-slate-400">
                          الخدمة
                        </div>
                        <div className="mt-1 text-xs font-semibold text-slate-700">
                          {a.service}
                        </div>
                      </div>

                      <div className="rounded-lg border border-white bg-white/80 p-2">
                        <div className="text-[10px] font-medium text-slate-400">
                          التاريخ
                        </div>
                        <div className="mt-1 text-xs font-semibold text-slate-700">
                          {a.appointment_date
                            ? fmtDate(a.appointment_date)
                            : "—"}
                        </div>
                      </div>

                      <div className="rounded-lg border border-white bg-white/80 p-2">
                        <div className="text-[10px] font-medium text-slate-400">
                          التوقيت
                        </div>
                        <div
                          dir="ltr"
                          className="mt-1 text-xs font-semibold tabular-nums text-slate-700"
                        >
                          {a.time_slot || "—"}
                        </div>
                      </div>

                      <div className="rounded-lg border border-white bg-white/80 p-2">
                        <div className="text-[10px] font-medium text-slate-400">
                          الحالة
                        </div>
                        <div className="mt-1">
                          <span
                            className={cn(
                              "inline-block rounded-full px-2 py-1 text-[10px] font-bold ring-1",
                              statusStyle[a.status] ??
                                "bg-slate-100 text-slate-600 ring-slate-200"
                            )}
                          >
                            {t.statusLabels[a.status]}
                          </span>
                        </div>
                      </div>
                    </div>

                    {a.notes && (
                      <div className="mt-2 rounded-lg border border-white bg-white/80 p-2">
                        <div className="text-[10px] font-medium text-slate-400">
                          ملاحظات
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          {a.notes}
                        </div>
                      </div>
                    )}

                    <div className="mt-3 border-t border-white/90 pt-3">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                        تغيير نوع الموعد
                      </label>
                      <select
                        value={a.patient_type ?? "normal"}
                        onChange={(e) =>
                          void changePatientType(
                            a,
                            e.target.value as PatientType
                          )
                        }
                        className="field w-full py-2 text-xs"
                      >
                        <option value="normal">مريض عادي</option>
                        <option value="follow_up">متابعة</option>
                      </select>

                      {a.patient_type === "follow_up" && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            dir="ltr"
                            aria-label="ترتيب أولوية المتابعة"
                            className="field w-20 py-2 text-xs"
                            value={
                              priorityDrafts[String(a.id)] ??
                              String(a.follow_up_rank ?? 1)
                            }
                            onChange={(e) =>
                              setPriorityDrafts((drafts) => ({
                                ...drafts,
                                [String(a.id)]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            disabled={savingPriority === a.id}
                            onClick={() => void savePriority(a)}
                            className="rounded-full bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                          >
                            {savingPriority === a.id
                              ? "..."
                              : "حفظ الأولوية"}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <select
                        value={a.status}
                        onChange={(e) =>
                          void changeStatus(a, e.target.value as Status)
                        }
                        className={cn(
                          "max-w-[75%] cursor-pointer rounded-full px-3 py-2 text-xs font-semibold ring-1 outline-none",
                          statusStyle[a.status] ??
                            "bg-slate-100 text-slate-600 ring-slate-200"
                        )}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {t.statusLabels[s]}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => void remove(a)}
                        aria-label={t.delete}
                        title={t.delete}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200 transition hover:bg-rose-100 hover:text-rose-600"
                      >
                        <TrashIcon className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 start-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm text-white shadow-xl rtl:translate-x-1/2">
          {toast}
        </div>
      )}
    </div>
  );
}
