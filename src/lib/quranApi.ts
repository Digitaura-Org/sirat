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
  { identifier: "ar.maaboraees", name: "أبو بكر الشاطري", englishName: "Abu Bakr al-Shatri" },
  { identifier: "ar.haborees", name: "محمد الحبوري", englishName: "Muhammad al-Haborees" },
];

export const TAFSIR_EDITIONS = [
  { identifier: "en.asad", name: "Muhammad Asad", language: "en" },
  { identifier: "en.sahih", name: "Saheeh International", language: "en" },
  { identifier: "en.pickthall", name: "Pickthall", language: "en" },
  { identifier: "en.yusufali", name: "Yusuf Ali", language: "en" },
];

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
