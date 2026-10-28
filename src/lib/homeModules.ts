/** Stable keys for homepage module tiles (admin overrides + defaults). */
export const HOME_MODULE_KEYS = [
  "quran",
  "salah",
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
  quran: "/modules/quran.jpg",
  salah: "/modules/salah.jpg",
  learn: "/modules/learn.jpg",
  tasbih: "/modules/tasbih.jpg",
  adhkar: "/modules/adhkar.jpg",
  kids: "/modules/kids.png",
  timeline: "/modules/timeline.jpg",
  scholars: "/modules/scholars.jpg",
  hijri: "/modules/hijri.jpg",
  books: "/modules/books.jpg",
  animations: "/modules/animations.jpg",
  blog: "/modules/blog.jpg",
  ramadan: "/modules/ramadan.jpg",
  zakat: "/modules/zakat.jpg",
  tajweed: "/modules/tajweed.jpg",
  mosques: "/modules/mosques.jpg",
  forum: "/modules/forum.jpg",
  challenges: "/modules/challenges.jpg",
  historyMap: "/modules/history-map.jpg",
};

export const HOME_MODULE_PATHS: Record<HomeModuleKey, string> = {
  quran: "/quran",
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
  forum: "/forum",
  challenges: "/daily-challenges",
  historyMap: "/history-map",
};

/** i18n key under `nav.*` for each module label */
export const HOME_MODULE_NAV_KEYS: Record<HomeModuleKey, string> = {
  quran: "quranShort",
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
