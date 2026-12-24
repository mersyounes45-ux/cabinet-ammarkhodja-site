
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
  "En attente": "bg-amber-50 text-amber-700 ring-amber-200",
  Confirmé: "bg-sky-50 text-sky-700 ring-sky-200",
  Terminé: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Annulé: "bg-rose-50 text-rose-600 ring-rose-200",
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
        // أولًا: ترتيب جميع المواعيد حسب التاريخ
        const dateCompare = (a.appointment_date ?? "").localeCompare(
          b.appointment_date ?? ""
        );

        if (dateCompare !== 0) return dateCompare;

        // ثانيًا: المتابعة لها الأولوية داخل اليوم نفسه
        const aFollow = a.patient_type === "follow_up";
        const bFollow = b.patient_type === "follow_up";

        if (aFollow !== bFollow) return aFollow ? -1 : 1;

        // ثالثًا: ترتيب مرضى المتابعة حسب الأولوية اليدوية
        if (aFollow && bFollow) {
          const rankA = a.follow_up_rank ?? Number.MAX_SAFE_INTEGER;
          const rankB = b.follow_up_rank ?? Number.MAX_SAFE_INTEGER;

          if (rankA !== rankB) return rankA - rankB;
        }

        // أخيرًا: ترتيب حسب التوقيت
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
          ? {
              ...x,
              patient_type: patientType,
              follow_up_rank: rank,
            }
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
    const draft = priorityDrafts[String(a.id)];
    const rank = Number(draft);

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
    <div className="min-h-screen bg-[#fbfbf9]">
      <header className="sticky top-0 z-30 border-b hairline bg-[#fbfbf9]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-sky-200 bg-white text-sky-600">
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

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border hairline bg-white p-5"
            >
              <div className="text-[11px] uppercase tracking-widest-ui text-slate-400">
                {s.label}
              </div>
              <div className="mt-2 font-display text-4xl text-slate-800">
                {s.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-end gap-4">
          <input
            className="field max-w-xs flex-1"
            placeholder={t.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">{t.filterDate}</label>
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
                  "rounded-full border px-3.5 py-1.5 text-xs transition",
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
          <div className="mt-8">
            <h2 className="mb-4 font-display text-2xl text-slate-800">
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
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            {T[lang].booking.errors.config}
          </div>
        )}

        {error && isConfigured && (
          <div
            role="alert"
            className="mt-6 break-all rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600"
          >
            {error}
          </div>
        )}

        <div className="mt-8 overflow-hidden rounded-2xl border hairline bg-white">
          <div className="hidden grid-cols-[1.4fr_1.2fr_1.1fr_1fr_auto] gap-4 border-b hairline bg-slate-50/60 px-6 py-3 text-[11px] uppercase tracking-widest-ui text-slate-400 md:grid">
            <span>{t.colPatient}</span>
            <span>{t.colService}</span>
            <span>{t.colWhen}</span>
            <span>{t.colStatus}</span>
            <span className="w-8" />
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">
              {t.loading}
            </div>
          ) : visible.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-400">
              {t.empty}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {visible.map((a) => (
                <li
                  key={a.id}
                  className="grid items-center gap-3 px-6 py-5 md:grid-cols-[1.4fr_1.2fr_1.1fr_1fr_auto] md:gap-4"
                >
                  <div>
                    <div className="font-medium text-slate-800">
                      {a.full_name}
                    </div>
                    <div
                      dir="ltr"
                      className={cn(
                        "text-sm tabular-nums text-slate-500",
                        lang === "ar" && "text-right"
                      )}
                    >
                      {a.phone}
                    </div>
                    {a.notes && (
                      <div className="mt-1 text-xs text-slate-400">
                        {a.notes}
                      </div>
                    )}

                    <div className="mt-3">
                      <label className="mb-1 block text-[11px] text-slate-400">
                        نوع الموعد
                      </label>
                      <select
                        value={a.patient_type ?? "normal"}
                        onChange={(e) =>
                          void changePatientType(
                            a,
                            e.target.value as PatientType
                          )
                        }
                        className="field py-2 text-xs"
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
                            className="rounded-full bg-sky-600 px-3 py-2 text-xs text-white hover:bg-sky-700 disabled:opacity-50"
                          >
                            {savingPriority === a.id ? "..." : "حفظ الأولوية"}
                          </button>
                        </div>
                      )}
                    </div>

                    {a.patient_type !== "follow_up" &&
                      a.online_request_number != null && (
                        <div className="mt-2 text-xs font-medium text-sky-700">
                          رقم الانتظار: {a.online_request_number}
                        </div>
                      )}
                  </div>

                  <div className="text-sm text-slate-600">{a.service}</div>

                  <div className="text-sm">
                    <div className="text-slate-700">
                      {a.appointment_date
                        ? fmtDate(a.appointment_date)
                        : "—"}
                    </div>
                    <div
                      dir="ltr"
                      className={cn(
                        "text-xs tabular-nums text-slate-400",
                        lang === "ar" && "text-right"
                      )}
                    >
                      {a.time_slot}
                    </div>
                  </div>

                  <div>
                    <select
                      value={a.status}
                      onChange={(e) =>
                        void changeStatus(a, e.target.value as Status)
                      }
                      className={cn(
                        "cursor-pointer rounded-full px-3 py-1.5 text-xs ring-1 outline-none",
                        statusStyle[a.status] ??
                          "bg-slate-50 text-slate-600 ring-slate-200"
                      )}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {t.statusLabels[s]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => void remove(a)}
                    aria-label={t.delete}
                    title={t.delete}
                    className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                  >
                    <TrashIcon className="h-4.5 w-4.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 start-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm text-white shadow-xl rtl:translate-x-1/2">
          {toast}
        </div>
      )}
    </div>
  );
}
