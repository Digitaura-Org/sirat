/**
 * Single source of truth for Hijri dates (Umm al-Qura via Intl).
 * Every page that shows a Hijri date should go through this module.
 */

export const HIJRI_MONTHS = [
  "Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani",
  "Jumada al-Ula", "Jumada al-Thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhul Qi'dah", "Dhul Hijjah",
];

export const HIJRI_MONTHS_AR = [
  "مُحَرَّم", "صَفَر", "رَبِيع الأَوَّل", "رَبِيع الثَّانِي",
  "جُمَادَى الأُولَى", "جُمَادَى الآخِرَة", "رَجَب", "شَعْبَان",
  "رَمَضَان", "شَوَّال", "ذُو القَعْدَة", "ذُو الحِجَّة",
];

export interface HijriDate {
  year: number;
  month: number; // 1-indexed
  day: number;
}

let formatter: Intl.DateTimeFormat | null = null;
function getFormatter(): Intl.DateTimeFormat {
  if (formatter) return formatter;
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" };
  try {
    formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", opts);
  } catch {
    formatter = new Intl.DateTimeFormat("en-u-ca-islamic-nu-latn", opts);
  }
  return formatter;
}

/** Calendar date (y, m, d) at UTC midnight, so the conversion never depends on the device timezone. */
function utcDay(y: number, m: number, d: number): Date {
  return new Date(Date.UTC(y, m, d));
}

function fromUtcDay(date: Date): HijriDate {
  const parts = getFormatter().formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

/** Hijri date for a Gregorian calendar day. `timeZone` picks which local day "now" is. */
export function toHijri(date: Date = new Date(), timeZone?: string): HijriDate {
  let y = date.getFullYear();
  let m = date.getMonth();
  let d = date.getDate();
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date);
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
      y = get("year");
      m = get("month") - 1;
      d = get("day");
    } catch {
      /* unknown zone: keep device date */
    }
  }
  return fromUtcDay(utcDay(y, m, d));
}

export function formatHijri(h: HijriDate, arabic = false): string {
  return arabic
    ? `${h.day} ${HIJRI_MONTHS_AR[h.month - 1]} ${h.year} هـ`
    : `${h.day} ${HIJRI_MONTHS[h.month - 1]} ${h.year} AH`;
}

/** Gregorian UTC day on which a Hijri month starts, plus its length in days. */
export function hijriMonthInfo(year: number, month: number): { start: Date; length: number } {
  // Rough estimate (mean month 29.530588 days, epoch 16 July 622), then step to the exact first day.
  const approx = Date.UTC(622, 6, 16) + ((year - 1) * 12 + (month - 1)) * 29.530588 * 86400000;
  let cursor = new Date(Math.floor(approx / 86400000) * 86400000);
  for (let i = 0; i < 40; i++) {
    const h = fromUtcDay(cursor);
    const diff = (h.year - year) * 12 + (h.month - month);
    if (diff === 0 && h.day === 1) break;
    const step = diff > 0 || (diff === 0 && h.day > 1) ? -1 : 1;
    const jump = diff === 0 ? h.day - 1 : Math.max(1, Math.abs(diff) * 29 - 2);
    cursor = new Date(cursor.getTime() + step * jump * 86400000);
  }
  const start = cursor;
  let length = 29;
  const day30 = fromUtcDay(new Date(start.getTime() + 29 * 86400000));
  if (day30.month === month) length = 30;
  return { start, length };
}
