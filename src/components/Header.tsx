import { T, type Lang } from "../i18n";
import { ToothIcon } from "./Icons";

interface Props {
  lang: Lang;
  onToggle: () => void;
}

export default function Header({ lang, onToggle }: Props) {
  const t = T[lang];
  const links = [
    { href: "#clinic", label: t.nav.about },
    { href: "#services", label: t.nav.services },
    { href: "#booking", label: t.nav.booking },
  ];

  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[#fbfbf9]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-sky-200 bg-white text-sky-600">
            <ToothIcon className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-xl font-semibold text-slate-800">{t.brandName}</span>
            <span className="block text-[10px] uppercase tracking-eyebrow text-slate-400">{t.brandSub}</span>
          </span>
        </a>

        <nav className="hidden items-center gap-10 text-sm text-slate-600 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="transition hover:text-sky-600">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 transition hover:border-rose-300 hover:text-rose-500"
            aria-label="Language / اللغة"
          >
            {t.switchTo}
          </button>
          <a
            href="#booking"
            className="hidden rounded-full bg-slate-900 px-5 py-2.5 text-sm text-white transition hover:bg-sky-600 sm:inline-block"
          >
            {t.book}
          </a>
        </div>
      </div>
    </header>
  );
}
