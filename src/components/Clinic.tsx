import { T, type Lang } from "../i18n";
import clinicImg from "../assets/clinic-calm.jpg";
import { CheckIcon } from "./Icons";

export default function Clinic({ lang }: { lang: Lang }) {
  const t = T[lang].clinicSec;
  return (
    <section id="clinic" className="py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-12">
        <div className="relative mx-auto w-full max-w-md lg:col-span-5 lg:max-w-none">
          <div aria-hidden className="absolute -start-5 -top-5 h-full w-full rounded-[2rem] bg-rose-100/60" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white bg-sky-50 shadow-[0_40px_90px_-50px_rgba(2,132,199,0.5)]">
            <img
              src={clinicImg}
              alt={lang === "ar" ? "فضاء العيادة الهادئ" : "Espace clinique calme et lumineux"}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

        <div className="lg:col-span-7 lg:ps-10">
          <div className="flex items-center gap-4 text-[11px] uppercase tracking-eyebrow text-sky-700">
            <span className="h-px w-10 bg-rose-300" />
            {t.eyebrow}
          </div>
          <h2 className="mt-6 max-w-xl font-display text-4xl font-medium leading-tight text-slate-900 sm:text-5xl">{t.title}</h2>
          <p className="mt-6 max-w-xl font-light leading-relaxed text-slate-500">{t.text}</p>

          <ul className="mt-8 space-y-3">
            {t.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-slate-700">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <div className="glass mt-12 max-w-xl rounded-2xl p-6 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.4)]">
            <div className="mb-4 text-[11px] uppercase tracking-eyebrow text-slate-400">{t.hoursTitle}</div>
            <div className="flex items-center justify-between border-b hairline pb-4">
              <span className="font-display text-xl text-slate-800">{t.days}</span>
              <span dir="ltr" className="tabular-nums text-sky-700">
                {t.open}
              </span>
            </div>
            <div className="flex items-center justify-between pt-4">
              <span className="font-display text-xl text-slate-800">{t.closedDay}</span>
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-500 ring-1 ring-rose-200">{t.closed}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
