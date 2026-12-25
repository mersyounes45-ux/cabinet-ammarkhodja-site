
export type Lang = "ar" | "fr";

export const SERVICES = [
  "Consultation",
  "Détartrage",
  "Soins dentaires",
  "Extraction",
  "Autre",
];

export const SLOTS = ["Matin", "Après-midi"];

export const STATUSES = [
  "En attente",
  "Confirmé",
  "Terminé",
  "Annulé",
] as const;

export type Status = (typeof STATUSES)[number];

export const ADDRESS = {
  maps: "https://www.google.com/maps/search/?api=1&query=Rue+Bouroua+Si+Lounas+A%C3%AFn+B%C3%A9nian+16018",
};

type Dict = {
  brandName: string;
  brandSub: string;
  nav: string;
  book: string;
  switchTo: string;
  hero: any;
  servicesSec: any;
  clinicSec: any;
  days: any;
  months: any;
  booking: any;
  footer: any;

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

    daysTitle: string;
    daysHint: string;
    chooseDate: string;
    allDays: string;
    appointment: string;
    appointments: string;
    selectedDay: string;
    appointmentsInDay: string;
    previousDay: string;
    nextDay: string;
    allAppointments: string;
    requests: string;
    normalPatients: string;
    followUps: string;
    followUp: string;
    normal: string;
    priority: string;
    waitingNumber: string;
    noNumber: string;
    serviceLabel: string;
    dateLabel: string;
    timeLabel: string;
    statusLabel: string;
    notesLabel: string;
    changeType: string;
    normalPatient: string;
    followUpPatient: string;
    savePriority: string;
    priorityError: string;
    prioritySaved: string;
    typeUpdated: string;

    serviceLabels: Record<string, string>;
    timeLabels: Record<string, string>;
  };
};

export const T: Record<Lang, Dict> = {
  fr: {
    brandName: "Cabinet Dentaire",
    brandSub: "Soins dentaires",
    nav: "Accueil",
    book: "Prendre rendez-vous",
    switchTo: "العربية",

    hero: {
      title: "Votre sourire, notre priorité",
      subtitle:
        "Des soins dentaires de qualité dans un environnement moderne et confortable.",
      button: "Prendre rendez-vous",
    },

    servicesSec: {
      title: "Nos services",
      subtitle: "Des soins adaptés à vos besoins.",
    },

    clinicSec: {
      title: "Notre cabinet",
      subtitle: "Nous vous accueillons dans un cadre calme et moderne.",
    },

    days: [
      "Dimanche",
      "Lundi",
      "Mardi",
      "Mercredi",
      "Jeudi",
      "Vendredi",
      "Samedi",
    ],

    months: [
      "Janvier",
      "Février",
      "Mars",
      "Avril",
      "Mai",
      "Juin",
      "Juillet",
      "Août",
      "Septembre",
      "Octobre",
      "Novembre",
      "Décembre",
    ],

    booking: {
      title: "Prendre rendez-vous",
      name: "Nom complet",
      phone: "Numéro de téléphone",
      service: "Type de soin",
      date: "Date souhaitée",
      time: "Période",
      notes: "Notes supplémentaires",
      submit: "Envoyer la demande",
      success: "Votre demande a été envoyée avec succès.",
      error: "Une erreur est survenue. Veuillez réessayer.",
    },

    footer: {
      rights: "Tous droits réservés.",
    },

    admin: {
      title: "Administration",
      back: "Retour au site",
      refresh: "Actualiser",
      add: "Ajouter un rendez-vous",
      list: "Liste des rendez-vous",
      empty: "Aucun rendez-vous trouvé.",
      loading: "Chargement...",
      search: "Rechercher un patient...",
      all: "Tous",
      total: "Total",
      pending: "En attente",
      confirmed: "Confirmés",
      delete: "Supprimer",
      confirmDelete:
        "Voulez-vous vraiment supprimer ce rendez-vous ?",
      saved: "Enregistré avec succès.",
      deleted: "Supprimé avec succès.",
      updated: "Mis à jour avec succès.",
      loadError:
        "Erreur lors du chargement des rendez-vous.",
      colPatient: "Patient",
      colService: "Service",
      colWhen: "Date et heure",
      colStatus: "Statut",
      createdTitle: "Nouveau rendez-vous",

      statusLabels: {
        "En attente": "En attente",
        "Confirmé": "Confirmé",
        "Terminé": "Terminé",
        "Annulé": "Annulé",
      },

      filterDate: "Filtrer par date",

      daysTitle: "Organisation des journées",
      daysHint:
        "Choisissez une journée pour consulter les rendez-vous.",
      chooseDate: "Choisir une date",
      allDays: "Tous les jours",
      appointment: "rendez-vous",
      appointments: "rendez-vous",
      selectedDay: "Jour sélectionné",
      appointmentsInDay: "Rendez-vous de la journée",
      previousDay: "Jour précédent",
      nextDay: "Jour suivant",
      allAppointments: "Tous les rendez-vous",
      requests: "Demandes",
      normalPatients: "Patients ordinaires",
      followUps: "Patients de suivi",
      followUp: "Suivi",
      normal: "Normal",
      priority: "Priorité",
      waitingNumber: "Numéro d'attente",
      noNumber: "Sans numéro",
      serviceLabel: "Soin",
      dateLabel: "Date",
      timeLabel: "Période",
      statusLabel: "Statut",
      notesLabel: "Notes",
      changeType: "Modifier le type de patient",
      normalPatient: "Patient ordinaire",
      followUpPatient: "Patient de suivi",
      savePriority: "Enregistrer la priorité",
      priorityError:
        "Veuillez saisir une priorité valide.",
      prioritySaved: "Priorité enregistrée.",
      typeUpdated: "Type de patient modifié.",

      serviceLabels: {
        "Consultation": "Consultation",
        "Détartrage": "Détartrage",
        "Soins dentaires": "Soins dentaires",
        "Extraction": "Extraction",
        "Autre": "Autre",
      },

      timeLabels: {
        "Matin": "Matin",
        "Après-midi": "Après-midi",
      },
    },
  },

  ar: {
    brandName: "عيادة طب الأسنان",
    brandSub: "رعاية وابتسامة صحية",
    nav: "الرئيسية",
    book: "احجز موعدك",
    switchTo: "Français",

    hero: {
      title: "ابتسامتك أولويتنا",
      subtitle:
        "نقدم لكم رعاية طبية للأسنان في بيئة عصرية ومريحة.",
      button: "احجز موعدك الآن",
    },

    servicesSec: {
      title: "خدماتنا",
      subtitle: "رعاية مناسبة لاحتياجاتكم.",
    },

    clinicSec: {
      title: "عيادتنا",
      subtitle: "نستقبلكم في أجواء هادئة وعصرية.",
    },

    days: [
      "الأحد",
      "الإثنين",
      "الثلاثاء",
      "الأربعاء",
      "الخميس",
      "الجمعة",
      "السبت",
    ],

    months: [
      "جانفي",
      "فيفري",
      "مارس",
      "أفريل",
      "ماي",
      "جوان",
      "جويلية",
      "أوت",
      "سبتمبر",
      "أكتوبر",
      "نوفمبر",
      "ديسمبر",
    ],

    booking: {
      title: "حجز موعد",
      name: "الاسم الكامل",
      phone: "رقم الهاتف",
      service: "نوع العلاج",
      date: "التاريخ المطلوب",
      time: "الفترة",
      notes: "ملاحظات إضافية",
      submit: "إرسال طلب الحجز",
      success: "تم إرسال طلبك بنجاح.",
      error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    },

    footer: {
      rights: "جميع الحقوق محفوظة.",
    },

    admin: {
      title: "لوحة الإدارة",
      back: "العودة إلى الموقع",
      refresh: "تحديث",
      add: "إضافة موعد",
      list: "قائمة المواعيد",
      empty: "لا توجد مواعيد.",
      loading: "جارٍ التحميل...",
      search: "البحث عن مريض...",
      all: "الكل",
      total: "الإجمالي",
      pending: "قيد الانتظار",
      confirmed: "المؤكدة",
      delete: "حذف",
      confirmDelete:
        "هل تريد بالتأكيد حذف هذا الموعد؟",
      saved: "تم الحفظ بنجاح.",
      deleted: "تم الحذف بنجاح.",
      updated: "تم التحديث بنجاح.",
      loadError: "حدث خطأ أثناء تحميل المواعيد.",
      colPatient: "المريض",
      colService: "الخدمة",
      colWhen: "التاريخ والوقت",
      colStatus: "الحالة",
      createdTitle: "موعد جديد",

      statusLabels: {
        "En attente": "قيد الانتظار",
        "Confirmé": "مؤكد",
        "Terminé": "مكتمل",
        "Annulé": "ملغى",
      },

      filterDate: "تصفية حسب التاريخ",

      daysTitle: "تنظيم الأيام",
      daysHint: "اختر يومًا لعرض المواعيد الخاصة به.",
      chooseDate: "اختر تاريخًا",
      allDays: "كل الأيام",
      appointment: "موعد",
      appointments: "مواعيد",
      selectedDay: "اليوم المحدد",
      appointmentsInDay: "مواعيد هذا اليوم",
      previousDay: "اليوم السابق",
      nextDay: "اليوم التالي",
      allAppointments: "كل المواعيد",
      requests: "الطلبات",
      normalPatients: "المرضى العاديون",
      followUps: "مرضى المتابعة",
      followUp: "متابعة",
      normal: "عادي",
      priority: "الأولوية",
      waitingNumber: "رقم الانتظار",
      noNumber: "بدون رقم",
      serviceLabel: "العلاج",
      dateLabel: "التاريخ",
      timeLabel: "الفترة",
      statusLabel: "الحالة",
      notesLabel: "ملاحظات",
      changeType: "تغيير نوع المريض",
      normalPatient: "مريض عادي",
      followUpPatient: "مريض متابعة",
      savePriority: "حفظ الأولوية",
      priorityError: "يرجى إدخال أولوية صحيحة.",
      prioritySaved: "تم حفظ الأولوية.",
      typeUpdated: "تم تغيير نوع المريض.",

      serviceLabels: {
        "Consultation": "فحص واستشارة",
        "Détartrage": "إزالة الجير",
        "Soins dentaires": "علاج الأسنان",
        "Extraction": "خلع الأسنان",
        "Autre": "أخرى",
      },

      timeLabels: {
        "Matin": "صباحًا",
        "Après-midi": "مساءً",
      },
    },
  },
};
