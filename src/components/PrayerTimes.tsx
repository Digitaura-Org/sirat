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

const PrayerTimes = () => {
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [hijriDate, setHijriDate] = useState("");
  const [city, setCity] = useState("Mecca");
  const [country, setCountry] = useState("SA");
  const [loading, setLoading] = useState(true);
  const [nextPrayer, setNextPrayer] = useState("");
  const [countdown, setCountdown] = useState("");
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem("sirat-adhan-notify") === "true";
  });
  const notifiedRef = useRef<Set<string>>(new Set());
  const { t } = useTranslation();

  const fetchPrayerTimes = async (lat?: number, lon?: number) => {
    setLoading(true);
    try {
      let url: string;
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, "0");
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const yyyy = today.getFullYear();

      if (lat !== undefined && lon !== undefined) {
        url = `https://api.aladhan.com/v1/timings/${dd}-${mm}-${yyyy}?latitude=${lat}&longitude=${lon}&method=2`;
      } else {
        url = `https://api.aladhan.com/v1/timingsByCity/${dd}-${mm}-${yyyy}?city=${city}&country=${country}&method=2`;
      }

      const res = await fetch(url);
      const json = await res.json();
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
      setPrayers(PRAYER_NAMES.map((p) => ({ name: p.name, arabic: p.arabic, time: "--:--" })));
    } finally {
      setLoading(false);
    }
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
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCity("Your Location");
          setCountry("");
          fetchPrayerTimes(pos.coords.latitude, pos.coords.longitude);
        },
        () => fetchPrayerTimes()
      );
    } else {
      fetchPrayerTimes();
    }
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
              onClick={() => fetchPrayerTimes()}
              className="p-1.5 rounded-md hover:bg-primary-foreground/10 transition-colors"
              aria-label={t("prayerTimes.refresh")}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-sm opacity-80">
          <MapPin className="w-3.5 h-3.5" />
          <span>{city}{country ? `, ${country}` : ""}</span>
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
