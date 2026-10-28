import sectionMeta from "./hadithSections.json";

const CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions";
const UMMAH = "https://ummahapi.com/api/hadith";

export type HadithCollectionKey = "bukhari" | "muslim" | "abudawud" | "tirmidhi";

export interface HadithCollectionInfo {
  key: HadithCollectionKey;
  name: string;
  compiler: string;
  count: string;
  description: string;
  arabic: string;
  compilerAr: string;
  descriptionAr: string;
  engEdition: string;
  araEdition: string;
}

export interface HadithSection {
  id: number;
  title: string;
  titleEn: string;
  titleAr: string;
  first: number;
  last: number;
}

export interface HadithItem {
  number: number;
  arabic: string;
  english: string;
  book: number;
  hadithInBook: number;
  grade?: string;
}

export const HADITH_COLLECTIONS: HadithCollectionInfo[] = [
  {
    key: "bukhari",
    name: "Sahih al-Bukhari",
    compiler: "Imam al-Bukhari",
    count: "7,563",
    description: "The most authentic collection of hadith.",
    arabic: "صحيح البخاري",
    compilerAr: "الإمام البخاري",
    descriptionAr: "أصح كتب الحديث النبوي.",
    engEdition: "eng-bukhari",
    araEdition: "ara-bukhari",
  },
  {
    key: "muslim",
    name: "Sahih Muslim",
    compiler: "Imam Muslim",
    count: "7,500",
    description: "The second most authentic hadith collection.",
    arabic: "صحيح مسلم",
    compilerAr: "الإمام مسلم",
    descriptionAr: "ثاني أصح كتب الحديث النبوي.",
    engEdition: "eng-muslim",
    araEdition: "ara-muslim",
  },
  {
    key: "abudawud",
    name: "Sunan Abu Dawud",
    compiler: "Imam Abu Dawud",
    count: "5,274",
    description: "Focus on legal hadith and rulings.",
    arabic: "سنن أبي داود",
    compilerAr: "الإمام أبو داود",
    descriptionAr: "يركّز على أحاديث الأحكام والفقه.",
    engEdition: "eng-abudawud",
    araEdition: "ara-abudawud",
  },
  {
    key: "tirmidhi",
    name: "Jami at-Tirmidhi",
    compiler: "Imam at-Tirmidhi",
    count: "3,956",
    description: "Known for grading hadith authenticity.",
    arabic: "جامع الترمذي",
    compilerAr: "الإمام الترمذي",
    descriptionAr: "يُعرف ببيان درجات صحة الحديث.",
    engEdition: "eng-tirmidhi",
    araEdition: "ara-tirmidhi",
  },
];

export function getHadithCollectionTitle(c: HadithCollectionInfo, isArabic: boolean): string {
  return isArabic ? c.arabic : c.name;
}

export function getHadithCollectionCompiler(c: HadithCollectionInfo, isArabic: boolean): string {
  return isArabic ? c.compilerAr : c.compiler;
}

export function getHadithCollectionDescription(c: HadithCollectionInfo, isArabic: boolean): string {
  return isArabic ? c.descriptionAr : c.description;
}

type MetaMap = Record<
  string,
  {
    name: string;
    sections: Record<string, string>;
    sectionsAr?: Record<string, string>;
    section_detail: Record<
      string,
      {
        hadithnumber_first: number;
        hadithnumber_last: number;
        arabicnumber_first: number;
        arabicnumber_last: number;
      }
    >;
  }
>;

const meta = sectionMeta as MetaMap;

/** Localized label for a hadith book/chapter (one language only). */
export function getSectionLabel(section: HadithSection, lang: string): string {
  const isAr = lang?.startsWith("ar");
  if (isAr) {
    return section.titleAr || section.titleEn || section.title;
  }
  return section.titleEn || section.title;
}

export function getHadithSections(key: HadithCollectionKey): HadithSection[] {
  const data = meta[key];
  if (!data?.sections) return [];
  const details = data.section_detail ?? {};
  const sectionsAr = data.sectionsAr ?? {};
  return Object.entries(data.sections)
    .map(([id, title]) => {
      const num = Number(id);
      const detail = details[id];
      const titleEn = title || `Book ${id}`;
      const titleAr = sectionsAr[id] || "";
      return {
        id: num,
        title: titleEn,
        titleEn,
        titleAr,
        first: detail?.hadithnumber_first ?? 0,
        last: detail?.hadithnumber_last ?? 0,
      };
    })
    .filter((s) => s.id > 0 && Boolean(s.titleEn))
    .sort((a, b) => a.id - b.id);
}

interface CdnHadith {
  hadithnumber: number;
  arabicnumber?: number;
  text: string;
  grades?: { name: string; grade: string }[];
  reference?: { book: number; hadith: number };
}

interface CdnSectionResponse {
  hadiths: CdnHadith[];
}

async function fetchCdnSection(edition: string, sectionId: number): Promise<CdnHadith[]> {
  const res = await fetch(`${CDN}/${edition}/sections/${sectionId}.min.json`);
  if (!res.ok) throw new Error(`Failed to load ${edition} section ${sectionId}`);
  const data: CdnSectionResponse = await res.json();
  return data.hadiths || [];
}

export async function fetchHadithSection(
  collection: HadithCollectionInfo,
  sectionId: number,
  lang: string = "en"
): Promise<HadithItem[]> {
  const isAr = lang?.startsWith("ar");

  if (isAr) {
    const ara = await fetchCdnSection(collection.araEdition, sectionId);
    return ara
      .filter((h) => h.text && h.text.trim() && h.text !== "null")
      .map((h) => ({
        number: h.hadithnumber,
        english: "",
        arabic: h.text,
        book: h.reference?.book ?? sectionId,
        hadithInBook: h.reference?.hadith ?? h.hadithnumber,
        grade: h.grades?.[0]?.grade,
      }));
  }

  const eng = await fetchCdnSection(collection.engEdition, sectionId);
  return eng
    .filter((h) => h.text && h.text.trim() && h.text !== "null")
    .map((h) => ({
      number: h.hadithnumber,
      english: h.text,
      arabic: "",
      book: h.reference?.book ?? sectionId,
      hadithInBook: h.reference?.hadith ?? h.hadithnumber,
      grade: h.grades?.[0]?.grade,
    }));
}

export async function searchHadiths(
  key: HadithCollectionKey,
  query: string,
  limit = 30
): Promise<HadithItem[]> {
  const q = query.trim();
  if (!q) return [];
  const res = await fetch(
    `${UMMAH}/search?q=${encodeURIComponent(q)}&collection=${key}&limit=${limit}`
  );
  if (!res.ok) throw new Error("Hadith search failed");
  const json = await res.json();
  const list = json?.data?.hadiths || [];
  return list.map(
    (h: {
      hadithnumber: number;
      arabic?: string;
      english?: string;
      grade?: string;
    }) => ({
      number: h.hadithnumber,
      arabic: h.arabic || "",
      english: h.english || "",
      book: 0,
      hadithInBook: h.hadithnumber,
      grade: h.grade,
    })
  );
}

export async function fetchHadithByNumber(
  key: HadithCollectionKey,
  number: number
): Promise<HadithItem | null> {
  const res = await fetch(`${UMMAH}/${key}/${number}`);
  if (!res.ok) return null;
  const json = await res.json();
  const h = json?.data;
  if (!h) return null;
  return {
    number: h.hadithnumber,
    arabic: h.arabic || "",
    english: h.english || "",
    book: 0,
    hadithInBook: h.hadithnumber,
    grade: h.grade,
  };
}
