import { SERVICES, T, type Lang } from "../i18n";
import { ArrowIcon } from "./Icons";

export default function Services({ lang }: { lang: Lang }) {
  const t = T[lang].servicesSec;
  return (
    <section id="services" className="border-t hairline bg-white/60 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-4 text-[11px] uppercase tracking-eyebrow text-sky-700">
              <span className="h-px w-10 bg-rose-300" />
              {t.eyebrow}
            </div>
            <h2 className="mt-6 font-display text-4xl font-medium leading-tight text-slate-900 sm:text-5xl">{t.title}</h2>
            <p className="mt-5 max-w-sm font-light leading-relaxed text-slate-500">{t.text}</p>
          </div>

          <ul className="lg:col-span-8">
            {SERVICES.map((s, i) => (
              <li key={s.id}>
                <a
                  href="#booking"
                  className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 border-b hairline py-7 transition first:border-t sm:grid-cols-[4.5rem_1fr_auto] sm:py-8"
                >
                  <span className="font-display text-2xl italic text-rose-300 transition group-hover:text-rose-500 sm:text-3xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-display text-2xl font-medium text-slate-800 transition group-hover:text-sky-700 sm:text-[1.7rem]">
                      {lang === "ar" ? s.ar : s.fr}
                    </span>
                    <span className="mt-1.5 block max-w-xl text-sm font-light leading-relaxed text-slate-500">
                      {lang === "ar" ? s.descAr : s.descFr}
                    </span>
                  </span>
                  <ArrowIcon className="h-5 w-5 text-slate-300 transition group-hover:text-sky-600 ltr:group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
