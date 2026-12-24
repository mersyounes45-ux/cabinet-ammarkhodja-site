
import { useState, type FormEvent } from "react";
import { T, type Lang, type Status } from "../i18n";
import { digitsOnly } from "../lib/schedule";
import { trackAppointment, type TrackedAppointment } from "../lib/supabase";

export default function AppointmentTracker({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [results, setResults] = useState<TrackedAppointment[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(ev: FormEvent) {
    ev.preventDefault();
    setError("");
    setResults([]);
    setSearched(false);

    if (!/^\d{10}$/.test(phone) || !date) {
      setError(ar
        ? "أدخل رقم الهاتف وتاريخ الحجز بشكل صحيح."
        : "Veuillez saisir un numéro de téléphone et une date valides.");
      return;
    }

    setLoading(true);
    try {
      const data = await trackAppointment(phone, date);
      setResults(data);
      setSearched(true);
    } catch {
      setError(ar
        ? "تعذر البحث. حاول مرة أخرى."
        : "Recherche impossible. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  const statusLabel = (value: string) => {
    const labels = T[lang].admin.statusLabels;
    return labels[value as Status] ?? value;
  };

  const statusColor = (value: string) => {
    const normalized = value.toLowerCase();

    if (
      normalized.includes("annul") ||
      normalized.includes("cancel") ||
      normalized.includes("ملغ")
    ) {
      return "border-rose-200 bg-rose-50 text-rose-700";
    }

    if (
      normalized.includes("confirm") ||
      normalized.includes("accept") ||
      normalized.includes("مقبول")
    ) {
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    }

    return "border-amber-200 bg-amber-50 text-amber-700";
  };

  return (
    <section className="mt-8 rounded-3xl border hairline bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-sky-700">
          {ar ? "خدمة متابعة المواعيد" : "Suivi des rendez-vous"}
        </p>

        <h3 className="mt-2 text-2xl font-semibold text-slate-800">
          {ar ? "متابعة موعدي" : "Suivre mon rendez-vous"}
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          {ar
            ? "أدخل رقم الهاتف وتاريخ الحجز لمعرفة حالة موعدك ورقمك في الانتظار."
            : "Saisissez votre téléphone et la date pour consulter votre rendez-vous et votre position dans la file."}
        </p>
      </div>

      <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm text-slate-600">
            {ar ? "رقم الهاتف" : "Numéro de téléphone"}
          </label>
          <input
            type="tel"
            inputMode="numeric"
            dir="ltr"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(digitsOnly(e.target.value))}
            placeholder="0XXXXXXXXX"
            className="field w-full"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm text-slate-600">
            {ar ? "يوم الحجز" : "Date du rendez-vous"}
          </label>
          <input
            type="date"
            dir="ltr"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field w-full"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-sky-600 px-6 py-3 font-medium text-white transition hover:bg-sky-700 disabled:opacity-60 sm:w-auto"
          >
            {loading
              ? (ar ? "جارٍ البحث..." : "Recherche...")
              : (ar ? "متابعة موعدي" : "Consulter mon rendez-vous")}
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      {searched && results.length === 0 && (
        <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
          {ar
            ? "لم نعثر على موعد بهذه البيانات."
            : "Aucun rendez-vous trouvé avec ces informations."}
        </p>
      )}

      {results.map((item, index) => (
        <div
          key={`${item.appointment_time}-${index}`}
          className="mt-5 rounded-2xl border border-slate-200 p-4"
        >
          <p className="text-sm text-slate-500">
            {ar ? "حالة الموعد" : "État du rendez-vous"}
          </p>

          <div className={`mt-2 inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${statusColor(item.appointment_status)}`}>
            {statusLabel(item.appointment_status)}
          </div>

          {item.online_request_number != null && (
            <div className="mt-4 rounded-xl bg-sky-50 p-4">
              <p className="text-sm text-sky-700">
                {ar ? "رقم حجزك الإلكتروني" : "Votre numéro de réservation"}
              </p>
              <p className="mt-1 text-3xl font-bold text-sky-800" dir="ltr">
                {item.online_request_number}
              </p>
            </div>
          )}

          {item.queue_position != null && (
            <div className="mt-3 rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">
                {ar ? "ترتيبك في قائمة الانتظار" : "Votre position dans la file"}
              </p>
              <p className="mt-1 text-3xl font-bold text-emerald-800" dir="ltr">
                {item.queue_position}
              </p>
            </div>
          )}

          <p className="mt-3 text-sm text-slate-600" dir="ltr">
            {ar ? "التوقيت: " : "Horaire : "}
            {item.appointment_time}
          </p>
        </div>
      ))}
    </section>
  );
}
