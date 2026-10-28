export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  audio?: string;
}

export interface SurahData {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: Ayah[];
}

export interface TranslationAyah {
  number: number;
  numberInSurah: number;
  text: string;
}

export interface QuranWord {
  id: number;
  position: number;
  text_uthmani: string;
  translation: { text: string; language_name: string };
  transliteration: { text: string };
  char_type_name: string;
}

export interface VerseWords {
  verse_key: string;
  words: QuranWord[];
}

export interface Reciter {
  identifier: string;
  name: string;
  englishName: string;
}

export const RECITERS: Reciter[] = [
  { identifier: "ar.alafasy", name: "مشاري العفاسي", englishName: "Mishary al-Afasy" },
  { identifier: "ar.abdurrahmaansudais", name: "عبدالرحمن السديس", englishName: "Abdurrahman as-Sudais" },
  { identifier: "ar.abdulsamad", name: "عبدالباسط عبدالصمد", englishName: "Abdul Basit Abdul Samad" },
  { identifier: "ar.husary", name: "محمود خليل الحصري", englishName: "Mahmoud Khalil al-Husary" },
  { identifier: "ar.minshawi", name: "محمد صديق المنشاوي", englishName: "Mohamed Siddiq al-Minshawi" },
  { identifier: "ar.ahmedajamy", name: "أحمد العجمي", englishName: "Ahmed al-Ajamy" },
  { identifier: "ar.shaatree", name: "أبو بكر الشاطري", englishName: "Abu Bakr al-Shatri" },
  { identifier: "ar.mahermuaiqly", name: "ماهر المعيقلي", englishName: "Maher al-Muaiqly" },
  { identifier: "ar.hudhaify", name: "علي الحذيفي", englishName: "Ali al-Hudhaify" },
  { identifier: "ar.muhammadayyoub", name: "محمد أيوب", englishName: "Muhammad Ayyoub" },
  { identifier: "ar.muhammadjibreel", name: "محمد جبريل", englishName: "Muhammad Jibreel" },
  { identifier: "ar.parhizgar", name: "شهريار پرهیزگار", englishName: "Shahriar Parhizgar" },
  { identifier: "ar.aymanswoaid", name: "أيمن سويد", englishName: "Ayman Sowaid" },
  { identifier: "ar.hanirifai", name: "هاني الرفاعي", englishName: "Hani ar-Rifai" },
  { identifier: "ar.ibrahimakhbar", name: "إبراهيم الأخضر", englishName: "Ibrahim al-Akhdar" },
  { identifier: "ar.abdullahbasfar", name: "عبدالله بصفر", englishName: "Abdullah Basfar" },
  { identifier: "ar.saoodshuraym", name: "سعود الشريم", englishName: "Saud ash-Shuraym" },
  { identifier: "ar.husarymujawwad", name: "الحصري مجوّد", englishName: "Al-Husary (Mujawwad)" },
  { identifier: "ar.minshawimujawwad", name: "المنشاوي مجوّد", englishName: "Al-Minshawi (Mujawwad)" },
  { identifier: "ar.faresabbad", name: "فارس عباد", englishName: "Fares Abbad" },
  { identifier: "ar.yasseraldossari", name: "ياسر الدوسري", englishName: "Yasser ad-Dosari" },
  { identifier: "ar.nabilarrifai", name: "نبيل الرفاعي", englishName: "Nabil ar-Rifai" },
];

export interface TranslationEdition {
  identifier: string;
  name: string;
  nameAr: string;
  language: "en" | "ar";
}

export const TAFSIR_EDITIONS: TranslationEdition[] = [
  { identifier: "en.asad", name: "Muhammad Asad", nameAr: "محمد أسد", language: "en" },
  { identifier: "en.sahih", name: "Saheeh International", nameAr: "صحيح إنترناشونال", language: "en" },
  { identifier: "en.pickthall", name: "Pickthall", nameAr: "بكتال", language: "en" },
  { identifier: "en.yusufali", name: "Yusuf Ali", nameAr: "يوسف علي", language: "en" },
  { identifier: "en.hilali", name: "Hilali & Khan", nameAr: "هلالي وخان", language: "en" },
  { identifier: "ar.muyassar", name: "Tafsir al-Muyassar", nameAr: "التفسير الميسّر", language: "ar" },
  { identifier: "ar.jalalayn", name: "Tafsir al-Jalalayn", nameAr: "تفسير الجلالين", language: "ar" },
  { identifier: "ar.qurtubi", name: "Tafsir al-Qurtubi", nameAr: "تفسير القرطبي", language: "ar" },
];

export function getReciterLabel(reciter: Reciter, isArabic: boolean): string {
  return isArabic ? reciter.name : reciter.englishName;
}

export function getEditionsForLanguage(lang: "en" | "ar"): TranslationEdition[] {
  return TAFSIR_EDITIONS.filter((e) => e.language === lang);
}

export function defaultEditionForLanguage(lang: "en" | "ar"): string {
  return lang === "ar" ? "ar.muyassar" : "en.asad";
}

const BASE_URL = "https://api.alquran.cloud/v1";

export async function fetchSurahList(): Promise<Surah[]> {
  const res = await fetch(`${BASE_URL}/surah`);
  const data = await res.json();
  return data.data;
}

export async function fetchSurah(surahNumber: number, reciter: string = "ar.alafasy"): Promise<SurahData> {
  const res = await fetch(`${BASE_URL}/surah/${surahNumber}/${reciter}`);
  const data = await res.json();
  return data.data;
}

export async function fetchJuz(juzNumber: number, edition: string = "quran-uthmani"): Promise<{ ayahs: Ayah[] }> {
  const res = await fetch(`${BASE_URL}/juz/${juzNumber}/${edition}`);
  const data = await res.json();
  return data.data;
}

export async function fetchTranslation(surahNumber: number, edition: string = "en.asad"): Promise<TranslationAyah[]> {
  const res = await fetch(`${BASE_URL}/surah/${surahNumber}/${edition}`);
  const data = await res.json();
  return data.data.ayahs;
}

const QURAN_COM_URL = "https://api.quran.com/api/v4";

export async function fetchWordByWord(chapterNumber: number, verseNumber: number): Promise<QuranWord[]> {
  const res = await fetch(
    `${QURAN_COM_URL}/verses/by_key/${chapterNumber}:${verseNumber}?language=en&words=true&word_fields=text_uthmani`
  );
  const data = await res.json();
  return data.verse?.words ?? [];
}

export interface SearchResult {
  number: number;
  text: string;
  numberInSurah: number;
  surah: { number: number; name: string; englishName: string; englishNameTranslation: string };
  edition: { identifier: string; name: string };
}

export async function searchQuran(keyword: string, edition: string = "en.sahih"): Promise<SearchResult[]> {
  const res = await fetch(`${BASE_URL}/search/${encodeURIComponent(keyword)}/all/${edition}`);
  const data = await res.json();
  if (data.code !== 200 || !data.data?.matches) return [];
  return data.data.matches;
}
