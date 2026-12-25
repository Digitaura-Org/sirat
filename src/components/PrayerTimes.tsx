import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Clock, MapPin, RefreshCw, Bell, BellOff, Timer, Settings2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import LocationPicker, { useLocationLabel } from "@/components/LocationPicker";
import { usePrayerDay, zonedNow } from "@/lib/prayerLocation";
import { formatCountdown, getNextPrayerPeriod, getSecondsUntilPrayer } from "@/lib/prayerPeriod";
import { formatHijri, toHijri } from "@/lib/hijri";

interface PrayerTime {
  name: string;
  arabic: string;
  time: string;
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
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const language = isArabic ? "ar" : "en";
  const { data, loading, error, refetch, location } = usePrayerDay(language);
  const { label: locationLabel, approximate } = useLocationLabel();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem("sirat-adhan-notify") === "true";
  });
  const notifiedRef = useRef<Set<string>>(new Set());
  const timezone = data?.timezone ?? location?.timezone;

  const prayers: PrayerTime[] = PRAYER_NAMES.map((p) => ({
    name: p.name,
    arabic: p.arabic,
    time: data?.timings[p.key as keyof typeof data.timings] || "--:--",
  }));

  // Tick every second; all comparisons use the wall clock at the prayer location.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const now = zonedNow(timezone);
  const nextPrayer = data ? getNextPrayerPeriod(data.timings, now) : "";
  const seconds = data && nextPrayer ? getSecondsUntilPrayer(data.timings[nextPrayer], now) : null;
  const countdown = seconds !== null ? formatCountdown(seconds) : "";
  const hijriDate = formatHijri(toHijri(new Date(), timezone), isArabic);

  useEffect(() => {
    if (!notificationsEnabled || !nextPrayer || seconds === null) return;
    const key = `${now.toDateString()}-${nextPrayer}`;
    if (seconds <= 1 && !notifiedRef.current.has(key)) {
      notifiedRef.current.add(key);
      sendNotification(nextPrayer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, nextPrayer, notificationsEnabled]);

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
    } catch {
      /* audio unavailable */
    }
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="islamic-card overflow-hidden"
    >
      <div className="surface-brand p-5 text-white">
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
              aria-pressed={notificationsEnabled}
              title={notificationsEnabled ? t("prayerTimes.notificationsOn") : t("prayerTimes.notificationsOff")}
            >
              {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4 opacity-60" />}
            </button>
            <button
              onClick={() => setPickerOpen(true)}
              className="p-1.5 rounded-md hover:bg-primary-foreground/10 transition-colors"
              aria-label={t("location.title")}
              title={t("location.title")}
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => refetch()}
              className="p-1.5 rounded-md hover:bg-primary-foreground/10 transition-colors"
              aria-label={t("prayerTimes.refresh")}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="flex items-center gap-1.5 text-sm opacity-90 hover:opacity-100 text-start"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            {locationLabel}
            {approximate && <span className="opacity-75"> · {t("location.approximate")}</span>}
          </span>
          <span className="text-xs underline underline-offset-2 opacity-80">{t("location.change")}</span>
        </button>
        {error && <p className="text-xs mt-1.5 opacity-80">{t("prayerTimes.error")}</p>}
        {hijriDate && (
          <p className={`text-xs mt-1.5 opacity-70 ${isArabic ? "font-arabic" : ""}`}>{hijriDate}</p>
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
            {t("prayerTimes.nextPrayer")}:{" "}
            <span className={`font-semibold text-accent ${isArabic ? "font-arabic" : ""}`}>
              {isArabic ? PRAYER_NAMES.find((p) => p.name === nextPrayer)?.arabic : nextPrayer}
            </span>
          </p>
        </div>
      )}
      <LocationPicker open={pickerOpen} onOpenChange={setPickerOpen} />
    </motion.div>
  );
};

export default PrayerTimes;
