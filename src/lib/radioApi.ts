export type RadioCategory = "featured" | "reciters" | "tafsir" | "adhkar" | "translations";

export interface RadioStation {
  id: number;
  name: string;
  nameAr: string;
  url: string;
  category: RadioCategory;
}

interface RawRadio {
  id: number;
  name: string;
  url: string;
}

const API = "https://www.mp3quran.net/api/v3/radios";

/** Stream slugs (last URL segment) grouped into categories. */
const FEATURED = new Set(["mix", "salma", "tarateel", "sakeenah", "Surah_Al-Mulk", "albaqarah"]);
const ADHKAR = new Set(["athkar_sabah", "athkar_masa", "roqiah", "eid", "ramadan"]);
const TAFSIR_HINTS = [
  "tafseer", "tafsir", "tabri", "gareeb", "fatwa", "sahabah", "siyra", "alanbiya",
  "riyad", "saheh", "fiqh", "alaikhtiarat", "hadith", "seerah",
];

/** Order featured stations appear in. */
const FEATURED_ORDER = ["mix", "salma", "tarateel", "sakeenah", "Surah_Al-Mulk", "albaqarah"];

export function slugOf(url: string): string {
  return url.replace(/\/+$/, "").split("/").pop() ?? "";
}

function categorize(url: string): RadioCategory {
  const slug = slugOf(url);
  if (FEATURED.has(slug)) return "featured";
  if (ADHKAR.has(slug)) return "adhkar";
  if (/translation/i.test(slug)) return "translations";
  if (TAFSIR_HINTS.some((h) => slug.toLowerCase().includes(h))) return "tafsir";
  return "reciters";
}

function cleanName(name: string): string {
  return name
    .replace(/^Radio\s+/i, "")
    .replace(/\s*-\s*Radio$/i, "")
    .replace(/[-*]{2,}/g, "")
    .replace(/^[-*\s]+|[-*\s]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Small offline-safe fallback if the API is unreachable. */
export const FALLBACK_STATIONS: RadioStation[] = [
  { id: 108, name: "Main Radio", nameAr: "العامة - متنوعة لمختلف القراء", url: "https://backup.qurango.net/radio/mix", category: "featured" },
  { id: 109, name: "Beautiful Recitations", nameAr: "تلاوات خاشعة", url: "https://backup.qurango.net/radio/salma", category: "featured" },
  { id: 123, name: "Amazing short Recitations", nameAr: "تراتيل قصيرة متميزة", url: "https://backup.qurango.net/radio/tarateel", category: "featured" },
  { id: 10902, name: "Verses of serenity", nameAr: "آيات السكينة", url: "https://backup.qurango.net/radio/sakeenah", category: "featured" },
  { id: 116, name: "Quran Tafseer", nameAr: "تفسير القران الكريم", url: "https://backup.qurango.net/radio/tafseer", category: "tafsir" },
  { id: 10906, name: "Words of remembrance for morning", nameAr: "أذكار الصباح", url: "https://backup.qurango.net/radio/athkar_sabah", category: "adhkar" },
  { id: 10907, name: "Words of remembrance for evening", nameAr: "أذكار المساء", url: "https://backup.qurango.net/radio/athkar_masa", category: "adhkar" },
  { id: 114, name: "Sharia ruqyah", nameAr: "الرقية الشرعية", url: "https://backup.qurango.net/radio/roqiah", category: "adhkar" },
  { id: 3, name: "Ahmad Al-Ajmy", nameAr: "أحمد العجمي", url: "https://backup.qurango.net/radio/ahmad_alajmy", category: "reciters" },
  { id: 2, name: "Abu Bakr Al Shatri", nameAr: "أبو بكر الشاطري", url: "https://backup.qurango.net/radio/shaik_abu_bakr_al_shatri", category: "reciters" },
];

async function fetchLang(lang: "ar" | "eng"): Promise<RawRadio[]> {
  const res = await fetch(`${API}?language=${lang}`);
  if (!res.ok) throw new Error(`Radio API ${res.status}`);
  const data = await res.json();
  return Array.isArray(data?.radios) ? data.radios : [];
}

export async function fetchRadioStations(): Promise<RadioStation[]> {
  const [en, ar] = await Promise.all([fetchLang("eng"), fetchLang("ar").catch(() => [] as RawRadio[])]);
  const arNames = new Map(ar.map((r) => [r.id, r.name]));
  const seen = new Set<string>();
  const stations: RadioStation[] = [];
  for (const r of en) {
    const url = r.url.replace(/^http:/, "https:");
    if (seen.has(url)) continue;
    seen.add(url);
    stations.push({
      id: r.id,
      name: cleanName(r.name),
      nameAr: cleanName(arNames.get(r.id) ?? r.name),
      url,
      category: categorize(url),
    });
  }
  const featuredRank = (s: RadioStation) => {
    const i = FEATURED_ORDER.indexOf(slugOf(s.url));
    return i === -1 ? 99 : i;
  };
  stations.sort((a, b) => {
    if (a.category === "featured" && b.category === "featured") return featuredRank(a) - featuredRank(b);
    return 0;
  });
  return stations.length ? stations : FALLBACK_STATIONS;
}

export function stationLabel(station: RadioStation, isArabic: boolean): string {
  return isArabic ? station.nameAr : station.name;
}
