import { useMemo, useState } from "react";
import { T, type Lang } from "../i18n";
import { FRIDAY, fromISO, toISO, todayISO } from "../lib/schedule";
import { cn } from "../utils/cn";
import { ChevronIcon } from "./Icons";

interface Props {
  lang: Lang;
  value: string;
  onSelect: (iso: string) => void;
  onBlocked: (reason: "friday" | "past") => void;
}

/**
 * Month calendar, week starts on Saturday (first working day) so Friday is the last column.
 * Fridays and past dates are blocked; they can't be selected.
 */
export default function Calendar({ lang, value, onSelect, onBlocked }: Props) {
  const t = T[lang];
  const now = new Date();
  const [cursor, setCursor] = useState(() => {
    const v = fromISO(value) ?? now;
    return new Date(v.getFullYear(), v.getMonth(), 1);
  });

  const today = todayISO();
  const afterHours = now.getHours() * 60 + now.getMinutes() >= 17 * 60;

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 1) % 7; // Saturday = 0
    const count = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= count; d++) out.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return out;
  }, [cursor]);

  const atCurrentMonth =
    cursor.getFullYear() === now.getFullYear() && cursor.getMonth() === now.getMonth();

  const shift = (n: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

  return (
    <div className="rounded-2xl border hairline bg-white/60 p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={atCurrentMonth}
          aria-label={t.booking.prev}
          className="grid h-8 w-8 place-items-center rounded-full text-slate-500 transition hover:bg-sky-50 hover:text-sky-600 disabled:opacity-25 disabled:hover:bg-transparent"
        >
          <ChevronIcon className="h-4 w-4 ltr:rotate-180" />
        </button>
        <div className="font-display text-xl font-medium text-slate-800">
          {t.months[cursor.getMonth()]} <span className="text-slate-400">{cursor.getFullYear()}</span>
        </div>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label={t.booking.next}
          className="grid h-8 w-8 place-items-center rounded-full text-slate-500 transition hover:bg-sky-50 hover:text-sky-600"
        >
          <ChevronIcon className="h-4 w-4 rtl:rotate-180" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 pb-1 text-center text-[11px] uppercase text-slate-400">
        {t.days.map((d, i) => (
          <div key={d} className={cn("py-1", i === 6 && "text-rose-400")}>
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1" role="grid">
        {cells.map((date, i) => {
          if (!date) return <div key={`b${i}`} />;
          const iso = toISO(date);
          const friday = date.getDay() === FRIDAY;
          const past = iso < today || (iso === today && afterHours);
          const selected = iso === value;
          const isToday = iso === today;

          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              aria-selected={selected}
              aria-disabled={friday || past}
              title={friday ? t.booking.fridayNotice : undefined}
              onClick={() => {
                if (past) return onBlocked("past");
                if (friday) return onBlocked("friday");
                onSelect(iso);
              }}
              className={cn(
                "relative grid aspect-square place-items-center rounded-full text-sm transition",
                !friday && !past && !selected && "text-slate-700 hover:bg-sky-50 hover:text-sky-700",
                selected && "bg-sky-600 text-white shadow-md shadow-sky-200",
                past && "cursor-not-allowed text-slate-300",
                friday && !past && "cursor-not-allowed text-rose-300/80 line-through decoration-rose-200 hover:bg-rose-50/60",
                friday && past && "cursor-not-allowed text-slate-300 line-through",
                isToday && !selected && "ring-1 ring-sky-300"
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t hairline pt-3 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-rose-300" /> {t.booking.legend}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-600" /> {t.booking.selected}
        </span>
      </div>
    </div>
  );
}
