import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  formatCountdown,
  getCurrentPrayerPeriod,
  getNextPrayerPeriod,
  getPrayerHeroImage,
  getPrayerPeriodByClock,
  getSecondsUntilPrayer,
  nextPeriodAfter,
  type PrayerPeriod,
} from "@/lib/prayerPeriod";
import { usePrayerDay, zonedNow } from "@/lib/prayerLocation";

export function usePrayerHeroImage() {
  const { i18n } = useTranslation();
  const language = i18n.language?.startsWith("ar") ? "ar" : "en";
  const { data, loading, location } = usePrayerDay(language);
  const timings = data?.timings ?? null;
  const timezone = data?.timezone ?? location?.timezone;

  // Re-render every second; all clock maths below happen in the location's own timezone.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const now = zonedNow(timezone);
  const period: PrayerPeriod = timings ? getCurrentPrayerPeriod(timings, now) : getPrayerPeriodByClock(now);
  const nextPrayer: PrayerPeriod = timings ? getNextPrayerPeriod(timings, now) : nextPeriodAfter(period);
  const nextPrayerTime = timings?.[nextPrayer] ?? "";
  const seconds = nextPrayerTime ? getSecondsUntilPrayer(nextPrayerTime, now) : null;
  const followingPrayer = nextPeriodAfter(nextPrayer);
  const followingPrayerTime = timings?.[followingPrayer] ?? "";

  return {
    period,
    image: getPrayerHeroImage(period),
    /** Today's prayer + sunrise times (null until located). */
    timings,
    timezone,
    /** Wall-clock time at the prayer location. */
    now,
    nextPrayer,
    nextPrayerTime,
    countdown: seconds !== null ? formatCountdown(seconds) : "",
    followingPrayer,
    followingPrayerTime,
    loading,
  };
}
