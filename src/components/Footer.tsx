import { ADDRESS, T, type Lang } from "../i18n";
import { ClockIcon, PinIcon, ToothIcon } from "./Icons";

export default function Footer({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <footer className="border-t hairline bg-[#fbfbf9] py-16">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-sky-200 bg-white text-sky-600">
              <ToothIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="font-display text-xl font-semibold text-slate-800">
                {lang === "ar" ? "عيادة د. عمار خوجة" : "Cabinet Dentaire Dr Ammarkhodja"}
              </div>
              <div className="text-[11px] text-slate-400">
                {lang === "ar" ? "Cabinet Dentaire Dr Ammarkhodja" : "عيادة د. عمار خوجة لطب الأسنان"}
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-eyebrow text-slate-400">
            <PinIcon className="h-4 w-4 text-rose-400" /> {t.footer.address}
          </div>
          <address className="not-italic leading-relaxed text-slate-600">
            {lang === "ar" ? ADDRESS.streetAr : ADDRESS.street}
            <br />
            {lang === "ar" ? ADDRESS.cityAr : ADDRESS.city}
          </address>
          <a href={ADDRESS.maps} target="_blank" rel="noreferrer" className="mt-3 inline-block border-b border-rose-300 pb-0.5 text-sm text-sky-700 transition hover:text-rose-500">
            {t.footer.directions}
          </a>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2 text-[11px] uppercase tracking-eyebrow text-slate-400">
            <ClockIcon className="h-4 w-4 text-rose-400" /> {t.footer.hours}
          </div>
          <p className="text-slate-600">
            {t.clinicSec.days} · <span dir="ltr" className="tabular-nums">08:30 – 17:00</span>
          </p>
          <p className="mt-1 text-rose-500">
            {t.clinicSec.closedDay} · {t.clinicSec.closed}
          </p>
        </div>
      </div>

      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-center justify-between gap-3 border-t hairline px-5 pt-6 text-xs text-slate-400 sm:flex-row sm:px-8">
        <span>
          © {new Date().getFullYear()} Dr Ammarkhodja. {t.footer.rights}
        </span>
        <a href="?admin=1" className="transition hover:text-sky-600">
          {t.footer.admin}
        </a>
      </div>
    </footer>
  );
}
