
<ul className="divide-y divide-slate-200">
  {visible.map((a) => (
    <li
      key={a.id}
      className="grid items-center gap-4 px-6 py-6 transition-colors hover:bg-slate-50 md:grid-cols-[1.4fr_1.2fr_1.1fr_1fr_auto]"
    >
      <div>
        <div className="text-base font-semibold text-slate-800">
          {a.full_name}
        </div>

        <div
          dir="ltr"
          className={cn(
            "mt-1 text-sm tabular-nums text-slate-500",
            lang === "ar" && "text-right"
          )}
        >
          {a.phone}
        </div>

        {a.notes && (
          <div className="mt-2 text-xs text-slate-400">
            {a.notes}
          </div>
        )}

        <div className="mt-3">
          <label className="mb-1 block text-xs text-slate-500">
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
            <div className="mt-3 inline-flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
              <span className="text-sm font-medium text-sky-700">
                رقم الانتظار
              </span>
              <span className="text-2xl font-bold tabular-nums text-sky-800">
                {a.online_request_number}
              </span>
            </div>
          )}
      </div>

      <div className="text-sm font-medium text-slate-600">
        {a.service}
      </div>

      <div className="text-sm">
        <div className="font-medium text-slate-700">
          {a.appointment_date ? fmtDate(a.appointment_date) : "—"}
        </div>
        <div
          dir="ltr"
          className={cn(
            "mt-1 text-xs tabular-nums text-slate-400",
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
            "cursor-pointer rounded-full px-3 py-2 text-xs ring-1 outline-none",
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
        className="grid h-9 w-9 place-items-center rounded-full text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
      >
        <TrashIcon className="h-4.5 w-4.5" />
      </button>
    </li>
  ))}
</ul>
