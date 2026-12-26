import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapPin, RefreshCw, Bell, BellOff, Settings2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import LocationPicker, { useLocationLabel } from "@/components/LocationPicker";
import { usePrayerDay, zonedNow } from "@/lib/prayerLocation";
import { formatCountdown, getNextPrayerPeriod, getSecondsUntilPrayer } from "@/lib/prayerPeriod";
import { formatHijri, toHijri } from "@/lib/hijri";
import AdhanSettingsDialog from "@/components/AdhanSettingsDialog";
import { useAdhanSettings } from "@/lib/adhan";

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
  const [adhanOpen, setAdhanOpen] = useState(false);
  const [adhan] = useAdhanSettings();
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

  const nextInfo = PRAYER_NAMES.find((p) => p.name === nextPrayer);
  const iconBtn = "rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="overflow-hidden rounded-3xl border border-border bg-card"
    >
      {/* Next prayer */}
      <div className="bg-clay-tint p-5">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex min-w-0 items-center gap-1.5 text-start text-sm text-foreground/80 hover:text-foreground"
            aria-label={`${t("location.change")}: ${locationLabel}`}
          >
            <MapPin className="h-4 w-4 shrink-0 text-accent" />
            <span className="truncate">{locationLabel}</span>
            {approximate && <span className="shrink-0 text-xs text-muted-foreground">· {t("location.approximate")}</span>}
          </button>
          <div className="-me-2 -mt-1 flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setAdhanOpen(true)}
              className={iconBtn}
              aria-label={t("adhan.settingsTitle")}
              title={adhan.enabled ? t("prayerTimes.notificationsOn") : t("prayerTimes.notificationsOff")}
            >
              {adhan.enabled ? <Bell className="h-4 w-4 text-accent" /> : <BellOff className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => setPickerOpen(true)} className={iconBtn} aria-label={t("location.title")}>
              <Settings2 className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => refetch()} className={iconBtn} aria-label={t("prayerTimes.refresh")}>
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 space-y-2" aria-busy="true">
            <div className="h-4 w-24 rounded bg-foreground/10 animate-pulse" />
            <div className="h-9 w-40 rounded bg-foreground/10 animate-pulse" />
          </div>
        ) : nextInfo ? (
          <div className="mt-4 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{t("prayerTimes.nextPrayer")}</p>
              <p className={`text-3xl font-bold leading-tight text-foreground ${isArabic ? "font-arabic" : "font-display"}`}>
                {isArabic ? nextInfo.arabic : nextInfo.name}
              </p>
            </div>
            {countdown && (
              <div className="text-end">
                <p className="text-xs text-muted-foreground">{t("prayerTimes.remaining")}</p>
                <p className="text-2xl font-semibold tabular-nums text-accent" dir="ltr">
                  {countdown}
                </p>
              </div>
            )}
          </div>
        ) : null}
        {error && <p className="mt-2 text-xs text-destructive">{t("prayerTimes.error")}</p>}
        {hijriDate && <p className={`mt-2 text-xs text-muted-foreground ${isArabic ? "font-arabic text-sm" : ""}`}>{hijriDate}</p>}
      </div>

      {/* Day's times */}
      <ul className="space-y-0.5 p-2">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="flex items-center justify-between rounded-xl px-3 py-3">
                <div className="h-4 w-20 rounded bg-muted animate-pulse" />
                <div className="h-4 w-14 rounded bg-muted animate-pulse" />
              </li>
            ))
          : prayers.map((p) => {
              const isNext = nextPrayer === p.name;
              return (
                <li
                  key={p.name}
                  aria-current={isNext ? "true" : undefined}
                  className={`flex items-center justify-between rounded-xl px-3 py-3 ${isNext ? "bg-primary text-primary-foreground" : ""}`}
                >
                  <span className="flex items-baseline gap-3">
                    <span className={`text-sm font-medium ${isNext ? "" : "text-foreground"}`}>{p.name}</span>
                    <span className={`font-arabic text-sm ${isNext ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{p.arabic}</span>
                  </span>
                  <span className={`text-sm tabular-nums ${isNext ? "font-semibold" : "text-muted-foreground"}`} dir="ltr">
                    {p.time}
                  </span>
                </li>
              );
            })}
      </ul>

      <LocationPicker open={pickerOpen} onOpenChange={setPickerOpen} />
      <AdhanSettingsDialog open={adhanOpen} onOpenChange={setAdhanOpen} />
    </motion.div>
  );
};

export default PrayerTimes;
