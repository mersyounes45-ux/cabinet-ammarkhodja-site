
.sort((a, b) => {
  // أولًا: ترتيب حسب يوم الموعد
  const dateCompare = (a.appointment_date ?? "").localeCompare(
    b.appointment_date ?? ""
  );

  if (dateCompare !== 0) return dateCompare;

  // ثانيًا: مرضى المتابعة قبل المرضى العاديين في نفس اليوم
  const aFollow = a.patient_type === "follow_up";
  const bFollow = b.patient_type === "follow_up";

  if (aFollow !== bFollow) return aFollow ? -1 : 1;

  // ثالثًا: ترتيب المتابعة حسب الأولوية اليدوية
  if (aFollow && bFollow) {
    const rankA = a.follow_up_rank ?? Number.MAX_SAFE_INTEGER;
    const rankB = b.follow_up_rank ?? Number.MAX_SAFE_INTEGER;

    if (rankA !== rankB) return rankA - rankB;
  }

  // أخيرًا: التوقيت
  return (a.time_slot ?? "").localeCompare(b.time_slot ?? "");
})
