export type PrayerPeriod = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export const PRAYER_PERIODS: PrayerPeriod[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

export const PRAYER_ARABIC: Record<PrayerPeriod, string> = {
  Fajr: "الفجر",
  Dhuhr: "الظهر",
  Asr: "العصر",
  Maghrib: "المغرب",
  Isha: "العشاء",
};

export const PRAYER_HERO_IMAGES: Record<PrayerPeriod, string> = {
  Fajr: "/fajr.png",
  Dhuhr: "/duhr.png",
  Asr: "/asr.png",
  Maghrib: "/maghrib.png",
  Isha: "/ishaa.png",
};

export function parseTimeMinutes(time: string): number | null {
  const cleaned = time?.replace(/\s*\(.*\)/, "").trim();
  if (!cleaned || cleaned === "--:--") return null;
  const [h, m] = cleaned.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function cleanPrayerTime(time: string): string {
  return time?.replace(/\s*\(.*\)/, "").trim() || "";
}

export function nextPeriodAfter(period: PrayerPeriod): PrayerPeriod {
  const i = PRAYER_PERIODS.indexOf(period);
  return PRAYER_PERIODS[(i + 1) % PRAYER_PERIODS.length];
}

/** Current salah window: last prayer whose time has already begun. */
export function getCurrentPrayerPeriod(
  timings: Partial<Record<PrayerPeriod, string>>,
  now = new Date()
): PrayerPeriod {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  let current: PrayerPeriod = "Isha";

  for (const period of PRAYER_PERIODS) {
    const minutes = parseTimeMinutes(timings[period] || "");
    if (minutes !== null && minutes <= currentMinutes) {
      current = period;
    }
  }

  return current;
}

/** Upcoming prayer (the next one that has not started yet). */
export function getNextPrayerPeriod(
  timings: Partial<Record<PrayerPeriod, string>>,
  now = new Date()
): PrayerPeriod {
  return nextPeriodAfter(getCurrentPrayerPeriod(timings, now));
}

/** Seconds until a prayer time today (or tomorrow if already passed). */
export function getSecondsUntilPrayer(
  time: string,
  now = new Date()
): number | null {
  const prayerMinutes = parseTimeMinutes(time);
  if (prayerMinutes === null) return null;

  const currentSeconds =
    now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  let prayerSeconds = prayerMinutes * 60;
  if (prayerSeconds <= currentSeconds) {
    prayerSeconds += 24 * 3600;
  }
  return prayerSeconds - currentSeconds;
}

export function formatCountdown(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/** Approximate period from local clock when prayer times are unavailable. */
export function getPrayerPeriodByClock(now = new Date()): PrayerPeriod {
  const hour = now.getHours() + now.getMinutes() / 60;
  if (hour >= 4.5 && hour < 12) return "Fajr";
  if (hour >= 12 && hour < 15.5) return "Dhuhr";
  if (hour >= 15.5 && hour < 18) return "Asr";
  if (hour >= 18 && hour < 19.75) return "Maghrib";
  return "Isha";
}

export function getPrayerHeroImage(period: PrayerPeriod): string {
  return PRAYER_HERO_IMAGES[period];
}
