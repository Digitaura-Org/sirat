import { useEffect, useState } from "react";
import {
  cleanPrayerTime,
  formatCountdown,
  getCurrentPrayerPeriod,
  getNextPrayerPeriod,
  getPrayerHeroImage,
  getPrayerPeriodByClock,
  getSecondsUntilPrayer,
  nextPeriodAfter,
  type PrayerPeriod,
} from "@/lib/prayerPeriod";

const METHOD_BY_COUNTRY: Record<string, number> = {
  SA: 4, AE: 16, QA: 10, KW: 9, BH: 8, OM: 8,
  EG: 5, TR: 13, US: 2, CA: 2, PK: 1, BD: 1, IN: 1, AF: 1,
  SG: 11, FR: 12, RU: 14, IR: 7, MY: 17, ID: 20,
  TN: 18, DZ: 19, MA: 21, JO: 23, PT: 22,
};
const HANAFI_COUNTRIES = new Set(["PK", "IN", "BD", "AF"]);

type Timings = Partial<Record<PrayerPeriod | "Sunrise", string>>;

async function locate(): Promise<{
  lat: number;
  lon: number;
  countryCode: string;
  city: string;
  country: string;
} | null> {
  const fromGeo = (): Promise<{ lat: number; lon: number } | null> =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 }
      );
    });

  const coords = await fromGeo();
  if (coords) {
    try {
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${coords.lat}&longitude=${coords.lon}&localityLanguage=en`
      );
      if (res.ok) {
        const data = await res.json();
        return {
          ...coords,
          countryCode: data.countryCode || "",
          city: data.city || data.locality || data.principalSubdivision || "",
          country: data.countryName || "",
        };
      }
    } catch {
      /* ignore */
    }
    return { ...coords, countryCode: "", city: "", country: "" };
  }

  try {
    const res = await fetch("https://ipwho.is/");
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") {
      return null;
    }
    return {
      lat: data.latitude,
      lon: data.longitude,
      countryCode: data.country_code || "",
      city: data.city || "",
      country: data.country || "",
    };
  } catch {
    return null;
  }
}

async function fetchTimings(lat: number, lon: number, countryCode: string): Promise<Timings | null> {
  const code = countryCode.toUpperCase();
  const method = METHOD_BY_COUNTRY[code] ?? 3;
  const school = HANAFI_COUNTRIES.has(code) ? 1 : 0;
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lon}&method=${method}&school=${school}`;

  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok || json.code !== 200 || !json.data?.timings) return null;

  const t = json.data.timings as Record<string, string>;
  return {
    Fajr: t.Fajr,
    Sunrise: t.Sunrise,
    Dhuhr: t.Dhuhr,
    Asr: t.Asr,
    Maghrib: t.Maghrib,
    Isha: t.Isha,
  };
}

export function usePrayerHeroImage() {
  const [period, setPeriod] = useState<PrayerPeriod>(() => getPrayerPeriodByClock());
  const [timings, setTimings] = useState<Timings | null>(null);
  const [locationLabel, setLocationLabel] = useState("");
  const [nextPrayer, setNextPrayer] = useState<PrayerPeriod>(() =>
    nextPeriodAfter(getPrayerPeriodByClock())
  );
  const [nextPrayerTime, setNextPrayerTime] = useState("");
  const [countdown, setCountdown] = useState("");
  const [followingPrayer, setFollowingPrayer] = useState<PrayerPeriod | null>(null);
  const [followingPrayerTime, setFollowingPrayerTime] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const place = await locate();
        if (!place || cancelled) {
          if (!cancelled) setLoading(false);
          return;
        }
        const label = [place.city, place.country].filter(Boolean).join(", ");
        setLocationLabel(label || `${place.lat.toFixed(2)}°, ${place.lon.toFixed(2)}°`);

        const nextTimings = await fetchTimings(place.lat, place.lon, place.countryCode);
        if (!nextTimings || cancelled) {
          if (!cancelled) setLoading(false);
          return;
        }
        setTimings(nextTimings);
        setPeriod(getCurrentPrayerPeriod(nextTimings));
      } catch {
        /* keep clock-based period */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const current = timings ? getCurrentPrayerPeriod(timings, now) : getPrayerPeriodByClock(now);
      setPeriod(current);

      const upcoming = timings ? getNextPrayerPeriod(timings, now) : nextPeriodAfter(current);
      setNextPrayer(upcoming);

      const upcomingTime = timings?.[upcoming] ? cleanPrayerTime(timings[upcoming]!) : "";
      setNextPrayerTime(upcomingTime);

      if (upcomingTime) {
        const seconds = getSecondsUntilPrayer(upcomingTime, now);
        setCountdown(seconds !== null ? formatCountdown(seconds) : "");
      } else {
        setCountdown("");
      }

      const following = nextPeriodAfter(upcoming);
      setFollowingPrayer(following);
      setFollowingPrayerTime(timings?.[following] ? cleanPrayerTime(timings[following]!) : "");
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timings]);

  return {
    period,
    image: getPrayerHeroImage(period),
    /** Today's prayer + sunrise times (null until located). */
    timings,
    locationLabel,
    nextPrayer,
    nextPrayerTime,
    countdown,
    followingPrayer,
    followingPrayerTime,
    loading,
  };
}
