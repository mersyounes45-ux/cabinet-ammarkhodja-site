export type Lang = "ar" | "fr";

export const SERVICES = [
  {
    id: "consultation",
    value: "Consultation & bilan",
    fr: "Consultation & bilan",
    ar: "الفحص والتشخيص",
    descFr: "Un examen complet et un plan de soins clair, expliqué sans précipitation.",
    descAr: "فحص شامل وخطة علاج واضحة تُشرح لك بكل هدوء.",
  },
  {
    id: "hygiene",
    value: "Détartrage & prévention",
    fr: "Détartrage & prévention",
    ar: "تنظيف الأسنان والوقاية",
    descFr: "Une hygiène professionnelle douce pour des gencives saines et un souffle frais.",
    descAr: "تنظيف احترافي لطيف لِلثة صحية وأنفاس منعشة.",
  },
  {
    id: "whitening",
    value: "Éclaircissement dentaire",
    fr: "Éclaircissement dentaire",
    ar: "تبييض الأسنان",
    descFr: "Un sourire plus lumineux, naturel et respectueux de l’émail.",
    descAr: "ابتسامة أكثر إشراقًا وطبيعية مع احترام مينا الأسنان.",
  },
  {
    id: "ortho",
    value: "Orthodontie & aligneurs",
    fr: "Orthodontie & aligneurs",
    ar: "تقويم الأسنان والمقوّمات الشفافة",
    descFr: "Aligner en douceur, avec des solutions discrètes adaptées à votre quotidien.",
    descAr: "تقويم تدريجي بحلول غير ظاهرة تناسب نمط حياتك.",
  },
  {
    id: "restorative",
    value: "Soins conservateurs & endodontie",
    fr: "Soins conservateurs & endodontie",
    ar: "العلاج التحفظي وعلاج العصب",
    descFr: "Caries, dévitalisations et restaurations esthétiques, sans douleur.",
    descAr: "علاج التسوس والعصب والترميمات التجميلية دون ألم.",
  },
  {
    id: "implant",
    value: "Prothèses & implantologie",
    fr: "Prothèses & implantologie",
    ar: "التركيبات وزراعة الأسنان",
    descFr: "Retrouver fonction et esthétique avec des restaurations durables.",
    descAr: "استعادة الوظيفة والجمال بتركيبات متينة وطويلة الأمد.",
  },
] as const;

export const SLOTS = [
  { value: "08:30 - 12:00", id: "morning" },
  { value: "13:00 - 17:00", id: "afternoon" },
] as const;

export const STATUSES = ["En attente", "Confirmé", "Terminé", "Annulé"] as const;
export type Status = (typeof STATUSES)[number];

export const ADDRESS = {
  street: "Rue Bouroua Si Lounas",
  city: "Aïn Bénian 16018",
  cityAr: "عين البنيان 16018",
  streetAr: "شارع بوروة سي لوناس",
  maps: "https://www.google.com/maps/search/?api=1&query=Rue+Bouroua+Si+Lounas+A%C3%AFn+B%C3%A9nian+16018",
};

type Dict = {
  brandName: string;
  brandSub: string;
  nav: { about: string; services: string; clinic: string; booking: string };
  book: string;
  switchTo: string;
  hero: {
    eyebrow: string;
    title1: string;
    title2: string;
    text: string;
    cta: string;
    cta2: string;
    badgeTitle: string;
    badgeText: string;
  };
  servicesSec: { eyebrow: string; title: string; text: string };
  clinicSec: {
    eyebrow: string;
    title: string;
    text: string;
    points: string[];
    hoursTitle: string;
    days: string;
    closed: string;
    closedDay: string;
    open: string;
  };
  days: string[];
  months: string[];
  booking: {
    eyebrow: string;
    title: string;
    text: string;
    fullName: string;
    fullNamePh: string;
    phone: string;
    phonePh: string;
    digits: string;
    service: string;
    servicePh: string;
    date: string;
    datePh: string;
    slot: string;
    morning: string;
    afternoon: string;
    notes: string;
    notesPh: string;
    submit: string;
    sending: string;
    successTitle: string;
    successText: string;
    another: string;
    errors: {
      name: string;
      phone: string;
      service: string;
      date: string;
      slot: string;
      past: string;
      friday: string;
      network: string;
      config: string;
      slotPassed: string;
    };
    fridayNotice: string;
    legend: string;
    today: string;
    selected: string;
    prev: string;
    next: string;
    statusNote: string;
  };
  footer: { address: string; hours: string; rights: string; directions: string; admin: string };
  admin: {
    title: string;
    back: string;
    refresh: string;
    add: string;
    list: string;
    empty: string;
    loading: string;
    search: string;
    all: string;
    total: string;
    pending: string;
    confirmed: string;
    delete: string;
    confirmDelete: string;
    saved: string;
    deleted: string;
    updated: string;
    loadError: string;
    colPatient: string;
    colService: string;
    colWhen: string;
    colStatus: string;
    createdTitle: string;
    statusLabels: Record<Status, string>;
    filterDate: string;
  };
};

export const T: Record<Lang, Dict> = {
  fr: {
    brandName: "Dr Ammarkhodja",
    brandSub: "Cabinet dentaire",
    nav: { about: "Le cabinet", services: "Soins", clinic: "Espace", booking: "Rendez-vous" },
    book: "Prendre rendez-vous",
    switchTo: "العربية",
    hero: {
      eyebrow: "Aïn Bénian · Alger",
      title1: "L’art de",
      title2: "sourire en toute sérénité.",
      text: "Une médecine dentaire précise, douce et discrète. Le Dr Ammarkhodja vous accueille dans un cabinet pensé pour votre confort.",
      cta: "Réserver une consultation",
      cta2: "Découvrir les soins",
      badgeTitle: "Samedi — Jeudi",
      badgeText: "08:30 – 17:00",
    },
    servicesSec: {
      eyebrow: "Nos soins",
      title: "Chaque détail, avec justesse.",
      text: "Une sélection de soins essentiels, réalisés avec rigueur et attention.",
    },
    clinicSec: {
      eyebrow: "Le cabinet",
      title: "Un lieu calme, lumineux, rassurant.",
      text: "Du premier contact au dernier contrôle, tout est conçu pour que vous vous sentiez à l’aise : écoute, clarté et gestes précis.",
      points: ["Hygiène et stérilisation rigoureuses", "Explications claires avant chaque soin", "Rendez-vous ponctuels, sans attente inutile"],
      hoursTitle: "Horaires d’ouverture",
      days: "Samedi – Jeudi",
      closed: "Fermé",
      closedDay: "Vendredi",
      open: "08:30 – 17:00",
    },
    days: ["Sam", "Dim", "Lun", "Mar", "Mer", "Jeu", "Ven"],
    months: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
    booking: {
      eyebrow: "Rendez-vous",
      title: "Réservez votre moment.",
      text: "Choisissez une date et une plage horaire. Nous vous contactons rapidement pour confirmer.",
      fullName: "Nom complet",
      fullNamePh: "Prénom et nom",
      phone: "Téléphone",
      phonePh: "0555123456",
      digits: "chiffres",
      service: "Soin souhaité",
      servicePh: "Sélectionner un soin",
      date: "Date du rendez-vous",
      datePh: "Choisir une date",
      slot: "Plage horaire",
      morning: "Matin",
      afternoon: "Après-midi",
      notes: "Remarques (facultatif)",
      notesPh: "Précisez un besoin particulier…",
      submit: "Confirmer ma demande",
      sending: "Envoi en cours…",
      successTitle: "Demande envoyée",
      successText: "Merci. Votre demande est « En attente » ; le cabinet vous contactera pour la confirmer.",
      another: "Nouvelle demande",
      errors: {
        name: "Veuillez saisir votre nom complet.",
        phone: "Le numéro doit contenir exactement 10 chiffres.",
        service: "Veuillez choisir un soin.",
        date: "Veuillez choisir une date.",
        slot: "Veuillez choisir une plage horaire.",
        past: "Cette date est déjà passée.",
        friday: "Le cabinet est fermé le vendredi",
        network: "L’envoi a échoué. Veuillez réessayer ou nous contacter.",
        config: "Connexion à la base non configurée (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).",
        slotPassed: "Cette plage horaire est déjà passée aujourd’hui.",
      },
      fridayNotice: "Le cabinet est fermé le vendredi",
      legend: "Fermé le vendredi",
      today: "Aujourd’hui",
      selected: "Sélection",
      prev: "Mois précédent",
      next: "Mois suivant",
      statusNote: "Statut initial : En attente",
    },
    footer: {
      address: "Adresse",
      hours: "Horaires",
      rights: "Tous droits réservés.",
      directions: "Itinéraire",
      admin: "Espace gestion",
    },
    admin: {
      title: "Gestion des rendez-vous",
      back: "Retour au site",
      refresh: "Actualiser",
      add: "Ajouter un rendez-vous",
      list: "Rendez-vous",
      empty: "Aucun rendez-vous.",
      loading: "Chargement…",
      search: "Rechercher nom / téléphone",
      all: "Tous",
      total: "Total",
      pending: "En attente",
      confirmed: "Confirmés",
      delete: "Supprimer",
      confirmDelete: "Supprimer ce rendez-vous ?",
      saved: "Rendez-vous ajouté.",
      deleted: "Rendez-vous supprimé.",
      updated: "Statut mis à jour.",
      loadError: "Impossible de charger les rendez-vous. Vérifiez la configuration et les politiques RLS de Supabase.",
      colPatient: "Patient",
      colService: "Soin",
      colWhen: "Date & plage",
      colStatus: "Statut",
      createdTitle: "Nouveau rendez-vous manuel",
      statusLabels: { "En attente": "En attente", Confirmé: "Confirmé", Terminé: "Terminé", Annulé: "Annulé" },
      filterDate: "Date",
    },
  },
  ar: {
    brandName: "د. عمار خوجة",
    brandSub: "عيادة طب الأسنان",
    nav: { about: "العيادة", services: "العلاجات", clinic: "المكان", booking: "الحجز" },
    book: "احجز موعدًا",
    switchTo: "Français",
    hero: {
      eyebrow: "عين البنيان · الجزائر",
      title1: "فنّ الابتسامة",
      title2: "بكل طمأنينة.",
      text: "طب أسنان دقيق ولطيف وراقٍ. يستقبلكم الدكتور عمار خوجة في عيادة صُمّمت لراحتكم.",
      cta: "احجز استشارة",
      cta2: "اكتشف العلاجات",
      badgeTitle: "السبت — الخميس",
      badgeText: "08:30 – 17:00",
    },
    servicesSec: {
      eyebrow: "علاجاتنا",
      title: "كل تفصيل بإتقان.",
      text: "مجموعة من العلاجات الأساسية تُنفَّذ بدقة وعناية.",
    },
    clinicSec: {
      eyebrow: "العيادة",
      title: "مكان هادئ ومشرق ومطمئن.",
      text: "من أول لقاء إلى آخر متابعة، كل شيء مصمَّم لتشعروا بالراحة: إصغاء ووضوح ولمسات دقيقة.",
      points: ["تعقيم ونظافة صارمة", "شرح واضح قبل كل علاج", "مواعيد دقيقة دون انتظار طويل"],
      hoursTitle: "ساعات العمل",
      days: "السبت – الخميس",
      closed: "مغلق",
      closedDay: "الجمعة",
      open: "08:30 – 17:00",
    },
    days: ["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"],
    months: ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان", "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    booking: {
      eyebrow: "الحجز",
      title: "احجز لحظتك.",
      text: "اختر التاريخ والفترة المناسبة، وسنتصل بك قريبًا لتأكيد الموعد.",
      fullName: "الاسم الكامل",
      fullNamePh: "الاسم واللقب",
      phone: "رقم الهاتف",
      phonePh: "0555123456",
      digits: "أرقام",
      service: "العلاج المطلوب",
      servicePh: "اختر العلاج",
      date: "تاريخ الموعد",
      datePh: "اختر التاريخ",
      slot: "الفترة",
      morning: "الفترة الصباحية",
      afternoon: "الفترة المسائية",
      notes: "ملاحظات (اختياري)",
      notesPh: "اذكر أي حاجة خاصة…",
      submit: "تأكيد الطلب",
      sending: "جارٍ الإرسال…",
      successTitle: "تم إرسال الطلب",
      successText: "شكرًا لكم. حالة طلبكم «قيد الانتظار» وسيتصل بكم المكتب لتأكيده.",
      another: "طلب جديد",
      errors: {
        name: "يرجى إدخال الاسم الكامل.",
        phone: "يجب أن يتكوّن رقم الهاتف من 10 أرقام بالضبط.",
        service: "يرجى اختيار العلاج.",
        date: "يرجى اختيار التاريخ.",
        slot: "يرجى اختيار الفترة.",
        past: "هذا التاريخ قد مضى.",
        friday: "العيادة مغلقة يوم الجمعة",
        network: "فشل الإرسال. يرجى المحاولة مجددًا أو الاتصال بنا.",
        config: "الاتصال بقاعدة البيانات غير مهيّأ (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).",
        slotPassed: "هذه الفترة انقضت اليوم.",
      },
      fridayNotice: "العيادة مغلقة يوم الجمعة",
      legend: "مغلق يوم الجمعة",
      today: "اليوم",
      selected: "المحدد",
      prev: "الشهر السابق",
      next: "الشهر التالي",
      statusNote: "الحالة الأولية: En attente",
    },
    footer: {
      address: "العنوان",
      hours: "ساعات العمل",
      rights: "جميع الحقوق محفوظة.",
      directions: "الاتجاهات",
      admin: "فضاء الإدارة",
    },
    admin: {
      title: "إدارة المواعيد",
      back: "العودة إلى الموقع",
      refresh: "تحديث",
      add: "إضافة موعد",
      list: "المواعيد",
      empty: "لا توجد مواعيد.",
      loading: "جارٍ التحميل…",
      search: "ابحث بالاسم / الهاتف",
      all: "الكل",
      total: "المجموع",
      pending: "قيد الانتظار",
      confirmed: "مؤكدة",
      delete: "حذف",
      confirmDelete: "هل تريد حذف هذا الموعد؟",
      saved: "تمت إضافة الموعد.",
      deleted: "تم حذف الموعد.",
      updated: "تم تحديث الحالة.",
      loadError: "تعذّر تحميل المواعيد. تحقّق من الإعدادات وسياسات RLS في Supabase.",
      colPatient: "المريض",
      colService: "العلاج",
      colWhen: "التاريخ والفترة",
      colStatus: "الحالة",
      createdTitle: "موعد يدوي جديد",
      statusLabels: { "En attente": "قيد الانتظار", Confirmé: "مؤكد", Terminé: "منتهٍ", Annulé: "ملغى" },
      filterDate: "التاريخ",
    },
  },
};
