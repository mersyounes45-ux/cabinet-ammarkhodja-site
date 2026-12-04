import { T, type Lang } from "../i18n";
import heroImg from "../assets/hero-smile.jpg";
import { ArrowIcon, ClockIcon } from "./Icons";

export default function Hero({ lang }: { lang: Lang }) {
  const t = T[lang].hero;
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute -top-32 start-[-10%] h-[520px] w-[520px] rounded-full bg-sky-100/70 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-120px] end-[-8%] h-[420px] w-[420px] rounded-full bg-rose-100/70 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-14 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:pb-32 lg:pt-24">
        <div className="lg:col-span-7">
          <div className="rise flex items-center gap-4 text-[11px] uppercase tracking-eyebrow text-sky-700">
            <span className="h-px w-10 bg-rose-300" />
            {t.eyebrow}
          </div>

          <h1 className="rise rise-2 mt-8 font-display text-[3.4rem] font-medium leading-[1.02] text-slate-900 sm:text-7xl lg:text-[5.6rem]">
            {t.title1}
            <br />
            <span className="italic text-sky-600">{t.title2}</span>
          </h1>

          <p className="rise rise-3 mt-8 max-w-lg text-lg font-light leading-relaxed text-slate-500">{t.text}</p>

          <div className="rise rise-4 mt-12 flex flex-wrap items-center gap-6">
            <a
              href="#booking"
              className="group inline-flex items-center gap-3 rounded-full bg-sky-600 py-3.5 pe-4 ps-8 text-sm font-medium text-white shadow-xl shadow-sky-200 transition hover:bg-sky-700"
            >
              {t.cta}
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 transition group-hover:bg-white/25">
                <ArrowIcon className="h-4 w-4 rtl:-scale-x-100" />
              </span>
            </a>
            <a href="#services" className="border-b border-rose-300 pb-1 text-sm text-slate-600 transition hover:border-rose-500 hover:text-rose-500">
              {t.cta2}
            </a>
          </div>
        </div>

        <div className="rise rise-2 relative mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none">
          <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-t-[999px] rounded-b-[2.5rem] border border-sky-300/60 rtl:-translate-x-4" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2.5rem] bg-rose-50 shadow-[0_40px_90px_-45px_rgba(2,132,199,0.55)]">
            <img
              src={heroImg}
              alt={lang === "ar" ? "ابتسامة طبيعية مشرقة" : "Sourire naturel et lumineux"}
              className="h-full w-full object-cover object-[50%_60%]"
              loading="eager"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-sky-900/10 to-transparent" />
          </div>

          <div className="glass absolute -bottom-6 start-[-6%] flex items-center gap-4 rounded-2xl px-5 py-4 shadow-xl shadow-slate-200/60 sm:start-[-12%]">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-rose-50 text-rose-500">
              <ClockIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-medium text-slate-800">{t.badgeTitle}</div>
              <div dir="ltr" className="text-xs tabular-nums text-slate-500 rtl:text-right">
                {t.badgeText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
