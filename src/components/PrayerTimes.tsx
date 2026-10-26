import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, RefreshCw, Bell, BellOff, Timer } from "lucide-react";
import { useTranslation } from "react-i18next";

interface PrayerTime {
  name: string;
  arabic: string;
  time: string;
}

interface PrayerData {
  timings: Record<string, string>;
  date: { readable: string; hijri: { date: string; month: { en: string; ar: string }; year: string } };
}

const PRAYER_NAMES: { key: string; name: string; arabic: string }[] = [
  { key: "Fajr", name: "Fajr", arabic: "الفجر" },
  { key: "Sunrise", name: "Sunrise", arabic: "الشروق" },
  { key: "Dhuhr", name: "Dhuhr", arabic: "الظهر" },
  { key: "Asr", name: "Asr", arabic: "العصر" },
  { key: "Maghrib", name: "Maghrib", arabic: "المغرب" },
  { key: "Isha", name: "Isha", arabic: "العشاء" },
];

// Aladhan method ids. ISNA (2) is only accurate in North America.
const METHOD_BY_COUNTRY: Record<string, number> = {
  SA: 4, AE: 16, QA: 10, KW: 9, BH: 8, OM: 8,
  EG: 5, TR: 13, US: 2, CA: 2, PK: 1, BD: 1, IN: 1, AF: 1,
  SG: 11, FR: 12, RU: 14, IR: 7, MY: 17, ID: 20,
  TN: 18, DZ: 19, MA: 21, JO: 23, PT: 22,
};
const HANAFI_COUNTRIES = new Set(["PK", "IN", "BD", "AF"]);

interface Place {
  city: string;
  country: string;
  countryCode: string;
}

async function reverseGeocode(lat: number, lon: number, language: string): Promise<Place | null> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${language}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const city = data.city || data.locality || data.principalSubdivision || "";
    if (!city && !data.countryName) return null;
    return { city, country: data.countryName || "", countryCode: data.countryCode || "" };
  } catch {
    return null;
  }
}

async function locateByIp(): Promise<{ lat: number; lon: number; place: Place } | null> {
  try {
    const res = await fetch("https://ipwho.is/");
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") return null;
    return {
      lat: data.latitude,
      lon: data.longitude,
      place: {
        city: data.city || "",
        country: data.country || "",
        countryCode: data.country_code || "",
      },
    };
  } catch {
    return null;
  }
}

const PrayerTimes = () => {
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [hijriDate, setHijriDate] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [nextPrayer, setNextPrayer] = useState("");
  const [countdown, setCountdown] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem("sirat-adhan-notify") === "true";
  });
  const notifiedRef = useRef<Set<string>>(new Set());
  const coordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const methodRef = useRef(3);
  const schoolRef = useRef(0);
  const { t, i18n } = useTranslation();

  const applyPlace = (place: Place | null, lat: number, lon: number) => {
    const code = (place?.countryCode || "").toUpperCase();
    methodRef.current = METHOD_BY_COUNTRY[code] ?? 3;
    schoolRef.current = HANAFI_COUNTRIES.has(code) ? 1 : 0;
    setCity(place?.city || `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);
    setCountry(place?.country || "");
  };

  const fetchPrayerTimes = async (lat: number, lon: number) => {
    setLoading(true);
    try {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, "0");
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const yyyy = today.getFullYear();
      const url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lon}&method=${methodRef.current}&school=${schoolRef.current}`;

      const res = await fetch(url);
      const json = await res.json();
      if (!res.ok || json.code !== 200 || !json.data?.timings) {
        throw new Error(json.data || "Prayer times request failed");
      }
      const data: PrayerData = json.data;

      const mapped = PRAYER_NAMES.map((p) => ({
        name: p.name,
        arabic: p.arabic,
        time: data.timings[p.key]?.replace(/\s*\(.*\)/, "") || "",
      }));

      setPrayers(mapped);
      setHijriDate(`${data.date.hijri.date} ${data.date.hijri.month.en} ${data.date.hijri.year} AH`);
      findNextPrayer(mapped);
    } catch {
      setPrayers((prev) =>
        prev.length ? prev : PRAYER_NAMES.map((p) => ({ name: p.name, arabic: p.arabic, time: "--:--" }))
      );
    } finally {
      setLoading(false);
    }
  };

  const loadForCoords = async (lat: number, lon: number, knownPlace?: Place | null) => {
    coordsRef.current = { lat, lon };
    const language = i18n.language?.startsWith("ar") ? "ar" : "en";
    const place = knownPlace !== undefined ? knownPlace : await reverseGeocode(lat, lon, language);
    applyPlace(place, lat, lon);
    await fetchPrayerTimes(lat, lon);
  };

  const locate = () => {
    setLoading(true);
    const useIp = async () => {
      const ip = await locateByIp();
      if (ip) {
        await loadForCoords(ip.lat, ip.lon, ip.place);
        return;
      }
      setCity("");
      setLoading(false);
    };

    if (!navigator.geolocation) {
      useIp();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        loadForCoords(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        useIp();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60_000 }
    );
  };

  const refresh = () => {
    const coords = coordsRef.current;
    if (coords) {
      fetchPrayerTimes(coords.lat, coords.lon);
      return;
    }
    locate();
  };

  const findNextPrayer = (prayerList: PrayerTime[]) => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    for (const p of prayerList) {
      if (p.name === "Sunrise") continue;
      const [h, m] = p.time.split(":").map(Number);
      if (h * 60 + m > currentMinutes) {
        setNextPrayer(p.name);
        return;
      }
    }
    setNextPrayer(prayerList[0]?.name || "");
  };

  // Countdown timer
  useEffect(() => {
    if (!prayers.length) return;
    const interval = setInterval(() => {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();
      const currentSeconds = currentMinutes * 60 + now.getSeconds();

      let nextTime = -1;
      let nextName = "";
      for (const p of prayers) {
        if (p.name === "Sunrise") continue;
        const [h, m] = p.time.split(":").map(Number);
        const prayerSeconds = (h * 60 + m) * 60;
        if (prayerSeconds > currentSeconds) {
          nextTime = prayerSeconds;
          nextName = p.name;
          break;
        }
      }

      if (nextTime === -1 && prayers[0]) {
        const [h, m] = prayers[0].time.split(":").map(Number);
        nextTime = (h * 60 + m) * 60 + 24 * 3600;
        nextName = prayers[0].name;
      }

      if (nextTime > 0) {
        const diff = nextTime - currentSeconds;
        const hrs = Math.floor(diff / 3600);
        const mins = Math.floor((diff % 3600) / 60);
        const secs = diff % 60;
        setCountdown(
          `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
        );
        setNextPrayer(nextName);

        // Notification at prayer time
        if (notificationsEnabled && diff <= 0 && diff > -2 && !notifiedRef.current.has(nextName)) {
          notifiedRef.current.add(nextName);
          sendNotification(nextName);
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [prayers, notificationsEnabled]);

  const sendNotification = (prayerName: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`🕌 ${prayerName} Prayer Time`, {
        body: `It's time for ${prayerName} prayer. May Allah accept your worship.`,
        icon: "/favicon.ico",
      });
    }
    // Play a short beep as adhan alert
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 600;
      gain.gain.value = 0.3;
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {}
  };

  const toggleNotifications = async () => {
    if (!notificationsEnabled) {
      if ("Notification" in window) {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          setNotificationsEnabled(true);
          localStorage.setItem("sirat-adhan-notify", "true");
        }
      }
    } else {
      setNotificationsEnabled(false);
      localStorage.setItem("sirat-adhan-notify", "false");
    }
  };

  useEffect(() => {
    locate();
    // Location is resolved once on mount. Refresh reuses those coordinates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="islamic-card overflow-hidden"
    >
      <div className="gradient-hero p-5 text-primary-foreground">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <h3 className="font-display text-lg font-bold">{t("prayerTimes.title")}</h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggleNotifications}
              className="p-1.5 rounded-md hover:bg-primary-foreground/10 transition-colors"
              aria-label={t("prayerTimes.notifications")}
              title={notificationsEnabled ? "Notifications On" : "Notifications Off"}
            >
              {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4 opacity-60" />}
            </button>
            <button
              onClick={refresh}
              className="p-1.5 rounded-md hover:bg-primary-foreground/10 transition-colors"
              aria-label={t("prayerTimes.refresh")}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-sm opacity-80">
          <MapPin className="w-3.5 h-3.5" />
          <span>{city ? `${city}${country ? `, ${country}` : ""}` : loading ? t("prayerTimes.locating") : t("prayerTimes.locationUnavailable")}</span>
        </div>
        {hijriDate && (
          <p className="text-xs mt-1.5 opacity-70 font-arabic">{hijriDate}</p>
        )}
        {countdown && nextPrayer && !loading && (
          <div className="flex items-center gap-1.5 mt-2 text-sm">
            <Timer className="w-3.5 h-3.5" />
            <span className="font-mono text-xs opacity-90">{countdown}</span>
          </div>
        )}
      </div>

      <div className="divide-y divide-border">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3.5 px-5">
                <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                <div className="h-4 w-14 bg-muted animate-pulse rounded" />
              </div>
            ))
          : prayers.map((p) => (
              <div
                key={p.name}
                className={`flex items-center justify-between p-3.5 px-5 transition-colors ${
                  nextPrayer === p.name
                    ? "bg-accent/10 border-s-2 border-s-accent"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-foreground text-sm">{p.name}</span>
                  <span className="font-arabic text-xs text-muted-foreground">{p.arabic}</span>
                </div>
                <span className={`font-mono text-sm ${nextPrayer === p.name ? "text-accent font-bold" : "text-muted-foreground"}`}>
                  {p.time}
                </span>
              </div>
            ))}
      </div>

      {nextPrayer && !loading && (
        <div className="p-3 px-5 bg-muted/30 text-center">
          <p className="text-xs text-muted-foreground">
            {t("prayerTimes.nextPrayer")}: <span className="font-semibold text-accent">{nextPrayer}</span>
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default PrayerTimes;
