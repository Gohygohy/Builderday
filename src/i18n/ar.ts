import type { Messages } from './fr'

export const ar: Messages = {
  app: {
    name: 'دواؤك',
    tagline: 'ابحث عن دوائك في الصيدليات القريبة',
  },
  nav: {
    home: 'الرئيسية',
    login: 'تسجيل الدخول',
    register: 'إنشاء حساب',
    language: 'اللغة',
    menu: 'القائمة',
    closeMenu: 'إغلاق القائمة',
  },
  home: {
    title: 'اعثر على دوائك بالقرب منك',
    subtitle: 'ابحث عن دواء وشاهد الصيدليات التي يتوفر لديها، من الأقرب إلى الأبعد.',
    searchLabel: 'ابحث عن دواء',
    searchPlaceholder: 'مثال: باراسيتامول، Doliprane، Paracétamol…',
    howTitle: 'كيف يعمل',
    step1Title: 'ابحث',
    step1Text: 'اكتب اسم الدواء بالعربية أو بالفرنسية.',
    step2Title: 'قارن',
    step2Text: 'شاهد المسافة والسعر والكمية المتوفرة.',
    step3Title: 'تلقَّ إشعارًا',
    step3Text: 'لم تجده؟ نُعلمك فور توفره في صيدلية قريبة.',
  },
  location: {
    notSet: 'لم يتم تحديد الموقع',
  },
  common: {
    loading: 'جارٍ التحميل…',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    close: 'إغلاق',
    retry: 'إعادة المحاولة',
    save: 'حفظ',
    errorGeneric: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
  },
  disclaimer: {
    confirmWithPharmacy: 'معلومات التوفر تقريبية. اتصل بالصيدلية للتأكد قبل التوجه إليها.',
  },
  notFound: {
    title: 'الصفحة غير موجودة',
    text: 'الصفحة التي طلبتها غير موجودة.',
    back: 'العودة إلى الرئيسية',
  },
  config: {
    title: 'إعدادات ناقصة',
    text: 'متغيرات البيئة التالية مفقودة أو غير صالحة:',
    hint: 'انسخ ‎.env.example‎ إلى ‎.env.local‎ واملأ قيم مشروع Supabase الخاص بك.',
  },
  comingSoon: 'ستتوفر هذه الصفحة قريبًا.',
}
