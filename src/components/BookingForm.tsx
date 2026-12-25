
import { useMemo, useState, type FormEvent } from "react";
import { SERVICES, SLOTS, STATUSES, T, type Lang, type Status } from "../i18n";
import {
  createAppointment,
  isConfigured,
  type PatientType,
} from "../lib/supabase";
import { checkDate, digitsOnly, fromISO, slotElapsed } from "../lib/schedule";
import { cn } from "../utils/cn";
import Calendar from "./Calendar";
import { CheckIcon, SunIcon, SunsetIcon } from "./Icons";

interface Props {
  lang: Lang;
  admin?: boolean;
  onCreated?: () => void;
}

type Errors = Partial<
  Record<
    | "full_name"
    | "phone"
    | "service"
    | "appointment_date"
    | "time_slot"
    | "form",
    string
  >
>;

const empty = {
  full_name: "",
  phone: "",
  service: "",
  appointment_date: "",
  time_slot: "",
  notes: "",
};

export default function BookingForm({
  lang,
  admin = false,
  onCreated,
}: Props) {
  const t = T[lang];
  const e = t.booking.errors;

  const isArabic = lang === "ar";

  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>("En attente");
  const [patientType, setPatientType] = useState<PatientType>("normal");
  const [followUpRank, setFollowUpRank] = useState("1");
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [dateNotice, setDateNotice] = useState("");

  const set = <K extends keyof typeof empty>(k: K, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined, form: undefined }));
  };

  const dateLabel = useMemo(() => {
    const d = fromISO(form.appointment_date);
    if (!d) return "";
    return `${d.getDate()} ${t.months[d.getMonth()]} ${d.getFullYear()}`;
  }, [form.appointment_date, t.months]);

  const serviceLabels: Record<string, string> = {
    Consultation: isArabic ? "فحص واستشارة" : "Consultation",
    Détartrage: isArabic ? "إزالة الجير" : "Détartrage",
    "Soins dentaires": isArabic ? "علاج الأسنان" : "Soins dentaires",
    Extraction: isArabic ? "خلع الأسنان" : "Extraction",
    Autre: isArabic ? "أخرى" : "Autre",
  };

  const slotLabels: Record<string, string> = {
    Matin: isArabic ? "صباحًا" : "Matin",
    "Après-midi": isArabic ? "مساءً" : "Après-midi",
  };

  const dateMessage = (c: ReturnType<typeof checkDate>) => {
    if (c === "friday") return e.friday;
    if (c === "past") return e.past;
    if (c === "empty" || c === "invalid") return e.date;
    return "";
  };

  const handleBlocked = (reason: "friday" | "past") => {
    if (reason === "friday") {
      setForm((f) => ({ ...f, appointment_date: "", time_slot: "" }));
      setDateNotice(e.friday);
    } else {
      setDateNotice(e.past);
    }
  };

  const validate = (): Errors => {
    const er: Errors = {};

    if (form.full_name.trim().length < 3) er.full_name = e.name;
    if (!/^\d{10}$/.test(form.phone)) er.phone = e.phone;
    if (!form.service) er.service = e.service;

    const c = checkDate(form.appointment_date);
    if (c !== "ok") er.appointment_date = dateMessage(c);

    if (!form.time_slot) er.time_slot = e.slot;
    else if (c === "ok" && slotElapsed(form.appointment_date, form.time_slot)) {
      er.time_slot = e.slotPassed;
    }

    return er;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();

    const er = validate();
    const c = checkDate(form.appointment_date);

    if (c === "friday" || c === "past") {
      setForm((f) => ({ ...f, appointment_date: "", time_slot: "" }));
    }

    if (
      admin &&
      patientType === "follow_up" &&
      (!Number.isInteger(Number(followUpRank)) || Number(followUpRank) < 1)
    ) {
      er.form = isArabic
        ? "أدخل رقم أولوية صحيحًا يبدأ من 1."
        : "Veuillez saisir un numéro de priorité valide à partir de 1.";
    }

    setErrors(er);
    if (Object.keys(er).length) return;

    setSending(true);

    try {
      await createAppointment({
        full_name: form.full_name.trim(),
        phone: form.phone,
        service: form.service,
        appointment_date: form.appointment_date,
        time_slot: form.time_slot,
        notes: form.notes.trim(),
        status: admin ? status : "En attente",
        booking_source: admin ? "receptionist" : "online",
        patient_type: admin ? patientType : "normal",
        follow_up_rank:
          admin && patientType === "follow_up"
            ? Number(followUpRank)
            : null,
      });

      setForm(empty);
      setDateNotice("");
      setStatus("En attente");
      setPatientType("normal");
      setFollowUpRank("1");

      if (admin) onCreated?.();
      else setDone(true);
    } catch (err) {
      const isConfig = err instanceof Error && err.message === "CONFIG";
      setErrors({ form: isConfig ? e.config : e.network });
    } finally {
      setSending(false);
    }
  };

  if (done && !admin) {
    return (
      <div className="glass rounded-3xl p-10 text-center shadow-[0_30px_80px_-40px_rgba(14,165,233,0.35)] sm:p-14">
        <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-200">
          <CheckIcon className="h-6 w-6" />
        </div>
        <h3 className="font-display text-3xl text-slate-800">
          {t.booking.successTitle}
        </h3>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
          {t.booking.successText}
        </p>
        <button
          onClick={() => setDone(false)}
          className="mt-8 rounded-full border border-slate-300 px-6 py-2.5 text-sm text-slate-700 transition hover:border-sky-400 hover:text-sky-700"
        >
          {t.booking.another}
        </button>
      </div>
    );
  }

  const labelCls =
    "mb-1 block text-[11px] font-medium uppercase tracking-widest-ui text-slate-500";
  const errCls = "mt-1.5 text-xs text-rose-500";

  const slotMeta: Record<string, { label: string; Icon: typeof SunIcon }> = {
    Matin: { label: t.booking.morning, Icon: SunIcon },
    "Après-midi": { label: t.booking.afternoon, Icon: SunsetIcon },
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      dir={isArabic ? "rtl" : "ltr"}
      className={cn(
        "space-y-8 rounded-3xl p-6 sm:p-10",
        admin
          ? "border hairline bg-white"
          : "glass shadow-[0_30px_80px_-40px_rgba(14,165,233,0.35)]"
      )}
    >
      <div className="grid gap-8 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="full_name" className={labelCls}>
            {t.booking.fullName}
          </label>
          <input
            id="full_name"
            name="full_name"
            autoComplete="name"
            className="field"
            placeholder={t.booking.fullNamePh}
            value={form.full_name}
            onChange={(ev) => set("full_name", ev.target.value)}
          />
          {errors.full_name && <p className={errCls}>{errors.full_name}</p>}
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="phone" className={labelCls}>
              {t.booking.phone}
            </label>
            <span
              className={cn(
                "text-[11px] tabular-nums transition-colors",
                form.phone.length === 10 ? "text-sky-600" : "text-slate-400"
              )}
              aria-live="polite"
            >
              {form.phone.length}/10 {t.booking.digits}
            </span>
          </div>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            dir="ltr"
            className="field tabular-nums tracking-wider"
            placeholder={t.booking.phonePh}
            value={form.phone}
            onChange={(ev) => set("phone", digitsOnly(ev.target.value))}
          />
          <div className="mt-2 h-px w-full overflow-hidden bg-slate-100">
            <div
              className={cn(
                "h-full transition-all duration-300",
                form.phone.length === 10 ? "bg-sky-500" : "bg-rose-300"
              )}
              style={{ width: `${form.phone.length * 10}%` }}
            />
          </div>
          {errors.phone && <p className={errCls}>{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="service" className={labelCls}>
            {t.booking.service}
          </label>
          <select
            id="service"
            name="service"
            className={cn("field cursor-pointer", !form.service && "text-slate-400")}
            value={form.service}
            onChange={(ev) => set("service", ev.target.value)}
          >
            <option value="">{t.booking.servicePh}</option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {serviceLabels[s] ?? s}
              </option>
            ))}
          </select>
          {errors.service && <p className={errCls}>{errors.service}</p>}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className={labelCls}>{t.booking.date}</span>
          <span className="text-xs text-sky-700">
            {dateLabel || t.booking.datePh}
          </span>
        </div>
        <Calendar
          lang={lang}
          value={form.appointment_date}
          onSelect={(iso) => {
            set("appointment_date", iso);
            setDateNotice("");
            if (form.time_slot && slotElapsed(iso, form.time_slot)) {
              set("time_slot", "");
            }
          }}
          onBlocked={handleBlocked}
        />
        {dateNotice && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm text-rose-600"
          >
            {dateNotice}
          </div>
        )}
        {errors.appointment_date && !dateNotice && (
          <p className={errCls}>{errors.appointment_date}</p>
        )}
        <input
          type="hidden"
          name="appointment_date"
          value={form.appointment_date}
        />
      </div>

      <div>
        <span className={labelCls}>{t.booking.slot}</span>
        <div
          className="mt-2 grid gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label={t.booking.slot}
        >
          {SLOTS.map((s) => {
            const { label, Icon } = slotMeta[s];
            const elapsed = slotElapsed(form.appointment_date, s);
            const active = form.time_slot === s;

            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={elapsed}
                onClick={() => set("time_slot", s)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-start transition",
                  active
                    ? "border-sky-500 bg-sky-50/70 shadow-sm shadow-sky-100"
                    : "hairline bg-white/60 hover:border-sky-300",
                  elapsed && "cursor-not-allowed opacity-40 hover:border-slate-200"
                )}
              >
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full",
                    active
                      ? "bg-sky-600 text-white"
                      : "bg-rose-50 text-rose-400"
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    {label}
                  </span>
                  <span
                    dir="ltr"
                    className="block text-xs tabular-nums text-slate-500"
                  >
                    {slotLabels[s] ?? s}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {errors.time_slot && <p className={errCls}>{errors.time_slot}</p>}
      </div>

      <div>
        <label htmlFor="notes" className={labelCls}>
          {t.booking.notes}
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          className="field resize-none"
          placeholder={t.booking.notesPh}
          value={form.notes}
          onChange={(ev) => set("notes", ev.target.value)}
        />
      </div>

      {admin && (
        <>
          <div>
            <label className={labelCls}>
              {isArabic ? "نوع الموعد" : "Type de rendez-vous"}
            </label>
            <select
              className="field cursor-pointer"
              value={patientType}
              onChange={(ev) =>
                setPatientType(ev.target.value as PatientType)
              }
            >
              <option value="normal">
                {isArabic ? "مريض عادي" : "Nouveau patient"}
              </option>
              <option value="follow_up">
                {isArabic ? "متابعة" : "Patient de suivi"}
              </option>
            </select>
          </div>

          {patientType === "follow_up" && (
            <div>
              <label htmlFor="follow_up_rank" className={labelCls}>
                {isArabic ? "ترتيب أولوية المتابعة" : "Priorité du suivi"}
              </label>
              <input
                id="follow_up_rank"
                type="number"
                min="1"
                step="1"
                className="field"
                dir="ltr"
                value={followUpRank}
                onChange={(ev) => setFollowUpRank(ev.target.value)}
              />
              <p className="mt-1 text-xs text-slate-500">
                {isArabic
                  ? "المريض ذو الرقم 1 له الأولوية الأولى، ثم 2، ثم 3..."
                  : "Le patient numéro 1 est prioritaire, puis le 2, puis le 3..."}
              </p>
            </div>
          )}

          <div>
            <span className={labelCls}>{t.admin.colStatus}</span>
            <select
              className="field cursor-pointer"
              value={status}
              onChange={(ev) => setStatus(ev.target.value as Status)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t.admin.statusLabels[s]}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      {errors.form && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-600"
        >
          {errors.form}
        </div>
      )}

      {!isConfigured && !admin && import.meta.env.DEV && (
        <p className="text-xs text-amber-600">{e.config}</p>
      )}

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={sending}
          className="w-full rounded-full bg-sky-600 px-8 py-3.5 text-sm font-medium tracking-wide text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 disabled:opacity-60 sm:w-auto"
        >
          {sending
            ? t.booking.sending
            : admin
              ? t.admin.add
              : t.booking.submit}
        </button>
        {!admin && (
          <span className="text-[11px] text-slate-400">
            {t.booking.statusNote}
          </span>
        )}
      </div>
    </form>
  );
}
