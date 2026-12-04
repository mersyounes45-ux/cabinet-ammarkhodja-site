
import { T, type Lang } from "../i18n";
import BookingForm from "./BookingForm";
import AppointmentTracker from "./AppointmentTracker";

export default function Booking({ lang }: { lang: Lang }) {
  const t = T[lang].booking;

  return (
    <section
      id="booking"
      className="relative overflow-hidden border-t hairline bg-gradient-to-b from-sky-50/60 via-white to-rose-50/40 py-24 sm:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -end-40 top-20 h-96 w-96 rounded-full bg-sky-100/60 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-eyebrow text-sky-700">
              <span className="h-px w-10 bg-rose-300" />
              {t.eyebrow}
            </div>

            <h2 className="mt-6 font-display text-4xl font-medium leading-tight text-slate-900 sm:text-5xl">
              {t.title}
            </h2>

            <p className="mt-5 max-w-sm font-light leading-relaxed text-slate-500">
              {t.text}
            </p>

            <dl className="mt-10 space-y-4 border-t hairline pt-6 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-400">
                  {T[lang].clinicSec.days}
                </dt>
                <dd dir="ltr" className="tabular-nums text-slate-700">
                  08:30 – 17:00
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-400">
                  {T[lang].clinicSec.closedDay}
                </dt>
                <dd className="text-rose-500">
                  {T[lang].clinicSec.closed}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          {/* نموذج حجز موعد جديد */}
          <BookingForm lang={lang} />

          {/* متابعة حالة الموعد */}
          <AppointmentTracker lang={lang} />
        </div>
      </div>
    </section>
  );
}
