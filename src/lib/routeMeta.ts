/**
 * Per-route <title> and description. Used at runtime (document.title) and at build
 * time (pre-rendered HTML per route + sitemap.xml), so keep this file free of browser APIs.
 */

export interface RouteMeta {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  /** Leave out of sitemap.xml. */
  noindex?: boolean;
}

export const SITE_NAME = "Sirat";
export const SITE_NAME_AR = "صراط";

export const DEFAULT_META: RouteMeta = {
  title: "Sirat — Quran, Prayer Times and Islamic Learning",
  titleAr: "صراط — القرآن ومواقيت الصلاة والتعلم الإسلامي",
  description:
    "Read the Quran with audio and translation, get prayer times and qibla for your city, and learn Islam through courses, hadith and stories for all ages.",
  descriptionAr:
    "اقرأ القرآن بالصوت والترجمة، واعرف مواقيت الصلاة واتجاه القبلة لمدينتك، وتعلّم الإسلام عبر الدروس والأحاديث والقصص لكل الأعمار.",
};

export const ROUTE_META: Record<string, RouteMeta> = {
  "/": DEFAULT_META,
  "/quran": {
    title: "Quran — Read, Listen and Search",
    titleAr: "القرآن الكريم — قراءة واستماع وبحث",
    description: "All 114 surahs in Arabic with five translations, verse-by-verse audio from many reciters, bookmarks and full-text search.",
    descriptionAr: "السور الـ114 بالعربية مع خمس ترجمات وتلاوة آية بآية لقرّاء متعددين وعلامات مرجعية وبحث كامل.",
  },
  "/salah": {
    title: "Prayer Times and Qibla",
    titleAr: "مواقيت الصلاة واتجاه القبلة",
    description: "Today's prayer times and qibla direction for your city, with a choice of calculation method and Asr madhab.",
    descriptionAr: "مواقيت الصلاة لليوم واتجاه القبلة لمدينتك مع اختيار طريقة الحساب ومذهب العصر.",
  },
  "/radio": {
    title: "Quran Radio — Live Stations",
    titleAr: "إذاعة القرآن — بث مباشر",
    description: "Listen to live Quran recitation and Islamic radio stations.",
    descriptionAr: "استمع إلى تلاوات القرآن والإذاعات الإسلامية مباشرة.",
  },
  "/account": {
    title: "Account and Sync",
    titleAr: "الحساب والمزامنة",
    description: "Sign in to keep bookmarks, reading progress and plans in step across your devices.",
    descriptionAr: "سجّل الدخول لمزامنة العلامات وتقدّم القراءة والخطط بين أجهزتك.",
  },
  "/tracker": {
    title: "Daily Worship Tracker",
    titleAr: "متابعة العبادات اليومية",
    description: "Log your prayers, Quran pages and adhkar, keep a streak, and count missed prayers and fasts to make up.",
    descriptionAr: "سجّل صلواتك وورد القرآن والأذكار، وحافظ على الاستمرار، واحسب ما عليك من صلوات وصيام للقضاء.",
  },
  "/hifz": {
    title: "Quran Memorisation (Hifz)",
    titleAr: "حفظ القرآن",
    description: "Repeat ayahs, test yourself with hidden text and track the ayahs you have memorised.",
    descriptionAr: "كرّر الآيات واختبر حفظك بإخفاء النص وتابع ما حفظته.",
  },
  "/khatmah": {
    title: "Khatmah Planner",
    titleAr: "مخطط الختمة",
    description: "Plan a complete reading of the Quran: pages per day and your finish date.",
    descriptionAr: "خطّط لختم القرآن: عدد الصفحات يوميًا وتاريخ الختم.",
  },
  "/adhkar": {
    title: "Adhkar — Morning, Evening and Daily Remembrance",
    titleAr: "الأذكار — أذكار الصباح والمساء واليوم",
    description: "Morning, evening and daily adhkar with Arabic text, translation and a progress tracker.",
    descriptionAr: "أذكار الصباح والمساء والأذكار اليومية بالنص العربي والترجمة مع متابعة التقدم.",
  },
  "/tasbih": {
    title: "Tasbih Counter",
    titleAr: "عدّاد التسبيح",
    description: "A digital tasbih counter that remembers your count.",
    descriptionAr: "عدّاد تسبيح رقمي يحفظ العدّ.",
  },
  "/names": {
    title: "The 99 Names of Allah",
    titleAr: "أسماء الله الحسنى",
    description: "The 99 beautiful names of Allah with meanings.",
    descriptionAr: "أسماء الله الحسنى التسعة والتسعون مع معانيها.",
  },
  "/ramadan": {
    title: "Ramadan Guide",
    titleAr: "دليل رمضان",
    description: "Ramadan fasting times, duas and a daily guide.",
    descriptionAr: "مواعيد الصيام وأدعية رمضان ودليل يومي.",
  },
  "/zakat": {
    title: "Zakat Calculator",
    titleAr: "حاسبة الزكاة",
    description: "Work out the zakat due on your savings, gold, silver and business assets.",
    descriptionAr: "احسب الزكاة المستحقة على المدخرات والذهب والفضة وعروض التجارة.",
  },
  "/hijri-calendar": {
    title: "Hijri Calendar",
    titleAr: "التقويم الهجري",
    description: "Today's Hijri date (Umm al-Qura) and the important Islamic dates of the year.",
    descriptionAr: "التاريخ الهجري اليوم (أم القرى) والمناسبات الإسلامية خلال العام.",
  },
  "/learn": {
    title: "Learn Islam — Courses",
    titleAr: "تعلّم الإسلام — دروس",
    description: "Short courses on the pillars of Islam, faith, fiqh and seerah with cited verses.",
    descriptionAr: "دروس مختصرة في أركان الإسلام والإيمان والفقه والسيرة مع الآيات.",
  },
  "/tajweed": {
    title: "Tajweed Rules",
    titleAr: "أحكام التجويد",
    description: "Learn the rules of Quran recitation with examples.",
    descriptionAr: "تعلّم أحكام تلاوة القرآن مع الأمثلة.",
  },
  "/timeline": {
    title: "Islamic History Timeline",
    titleAr: "الخط الزمني للتاريخ الإسلامي",
    description: "Key events of Islamic history in order.",
    descriptionAr: "أهم أحداث التاريخ الإسلامي بالترتيب.",
  },
  "/history-map": {
    title: "Islamic History Map",
    titleAr: "خريطة التاريخ الإسلامي",
    description: "Places of Islamic history on an interactive map.",
    descriptionAr: "أماكن التاريخ الإسلامي على خريطة تفاعلية.",
  },
  "/scholars": {
    title: "Scholars and Companions",
    titleAr: "العلماء والصحابة",
    description: "Short biographies of the companions and great scholars of Islam.",
    descriptionAr: "تراجم مختصرة للصحابة وكبار علماء الإسلام.",
  },
  "/kids": {
    title: "Kids Zone — Islamic Stories and Games",
    titleAr: "ركن الأطفال — قصص وألعاب إسلامية",
    description: "Prophet stories, quizzes and games for children.",
    descriptionAr: "قصص الأنبياء والمسابقات والألعاب للأطفال.",
  },
  "/daily-challenges": {
    title: "Daily Challenges",
    titleAr: "التحديات اليومية",
    description: "A new Islamic knowledge challenge every day.",
    descriptionAr: "تحدٍّ جديد في المعرفة الإسلامية كل يوم.",
  },
  "/mosques": {
    title: "Mosques Near You",
    titleAr: "المساجد القريبة",
    description: "Find mosques near you on a map.",
    descriptionAr: "اعثر على المساجد القريبة منك على الخريطة.",
  },
  "/notes": {
    title: "My Study Notes",
    titleAr: "ملاحظاتي",
    description: "Private study notes and questions, saved only on your device.",
    descriptionAr: "ملاحظات وأسئلة خاصة للدراسة تُحفظ على جهازك فقط.",
    noindex: true,
  },
  "/privacy": {
    title: "Privacy Policy",
    titleAr: "سياسة الخصوصية",
    description: "What Sirat stores, what it sends to other services, and how to contact us.",
    descriptionAr: "ما الذي يحفظه صراط وما الذي يرسله إلى خدمات أخرى وكيف تتواصل معنا.",
  },
  "/terms": {
    title: "Terms of Use",
    titleAr: "شروط الاستخدام",
    description: "The terms for using Sirat.",
    descriptionAr: "شروط استخدام صراط.",
  },
};

export function getRouteMeta(pathname: string): RouteMeta | null {
  const clean = pathname.replace(/\/+$/, "") || "/";
  if (ROUTE_META[clean]) return ROUTE_META[clean];
  if (clean.startsWith("/kids/")) return ROUTE_META["/kids"];
  if (clean.startsWith("/quran/")) return ROUTE_META["/quran"];
  return null;
}

export function formatTitle(meta: RouteMeta, arabic: boolean): string {
  if (meta === DEFAULT_META) return arabic ? meta.titleAr : meta.title;
  return arabic ? `${meta.titleAr} — ${SITE_NAME_AR}` : `${meta.title} — ${SITE_NAME}`;
}
