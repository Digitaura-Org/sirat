/** Stable keys for homepage module tiles (admin overrides + defaults). */
export const HOME_MODULE_KEYS = [
  "quran",
  "radio",
  "salah",
  "khatmah",
  "names",
  "learn",
  "tasbih",
  "adhkar",
  "kids",
  "timeline",
  "scholars",
  "hijri",
  "books",
  "animations",
  "blog",
  "ramadan",
  "zakat",
  "tajweed",
  "mosques",
  "forum",
  "challenges",
  "historyMap",
] as const;

export type HomeModuleKey = (typeof HOME_MODULE_KEYS)[number];

export const DEFAULT_MODULE_IMAGES: Record<HomeModuleKey, string> = {
  quran: "/modules/quran.webp",
  radio: "/modules/radio.webp",
  khatmah: "/modules/khatmah.webp",
  names: "/modules/names.webp",
  salah: "/modules/salah.webp",
  learn: "/modules/learn.webp",
  tasbih: "/modules/tasbih.webp",
  adhkar: "/modules/adhkar.webp",
  kids: "/modules/kids.webp",
  timeline: "/modules/timeline.webp",
  scholars: "/modules/scholars.webp",
  hijri: "/modules/hijri.webp",
  books: "/modules/books.webp",
  animations: "/modules/animations.webp",
  blog: "/modules/blog.webp",
  ramadan: "/modules/ramadan.webp",
  zakat: "/modules/zakat.webp",
  tajweed: "/modules/tajweed.webp",
  mosques: "/modules/mosques.webp",
  forum: "/modules/forum.webp",
  challenges: "/modules/challenges.webp",
  historyMap: "/modules/history-map.webp",
};

export const HOME_MODULE_PATHS: Record<HomeModuleKey, string> = {
  quran: "/quran",
  radio: "/radio",
  khatmah: "/khatmah",
  names: "/names",
  salah: "/salah",
  learn: "/learn",
  tasbih: "/tasbih",
  adhkar: "/adhkar",
  kids: "/kids",
  timeline: "/timeline",
  scholars: "/scholars",
  hijri: "/hijri-calendar",
  books: "/books",
  animations: "/animations",
  blog: "/blog",
  ramadan: "/ramadan",
  zakat: "/zakat",
  tajweed: "/tajweed",
  mosques: "/mosques",
  forum: "/notes",
  challenges: "/daily-challenges",
  historyMap: "/history-map",
};

/** i18n key under `nav.*` for each module label */
export const HOME_MODULE_NAV_KEYS: Record<HomeModuleKey, string> = {
  quran: "quranShort",
  radio: "radio",
  khatmah: "khatmah",
  names: "names",
  salah: "salah",
  learn: "learn",
  tasbih: "tasbih",
  adhkar: "adhkar",
  kids: "kids",
  timeline: "timeline",
  scholars: "scholars",
  hijri: "hijriCalendar",
  books: "books",
  animations: "animations",
  blog: "blog",
  ramadan: "ramadan",
  zakat: "zakat",
  tajweed: "tajweed",
  mosques: "mosques",
  forum: "forum",
  challenges: "dailyChallenges",
  historyMap: "historyMap",
};

export function resolveModuleImage(
  key: HomeModuleKey,
  overrides?: Partial<Record<HomeModuleKey, string>> | null
): string {
  const custom = overrides?.[key]?.trim();
  return custom || DEFAULT_MODULE_IMAGES[key];
}
