import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { usePrayerDay, zonedNow } from "@/lib/prayerLocation";
import { PRAYER_ARABIC, PRAYER_PERIODS, parseTimeMinutes, type PrayerPeriod } from "@/lib/prayerPeriod";
import { playAdhan, stopAdhan, useAdhanSettings } from "@/lib/adhan";

const FIRED_KEY = "sirat-adhan-fired";

function firedSet(): Set<string> {
  try {
    return new Set(JSON.parse(sessionStorage.getItem(FIRED_KEY) || "[]") as string[]);
  } catch {
    return new Set();
  }
}

function markFired(key: string) {
  const set = firedSet();
  set.add(key);
  // Keep the list short: only today's keys matter.
  sessionStorage.setItem(FIRED_KEY, JSON.stringify([...set].slice(-20)));
}

function notify(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const options: NotificationOptions = { body, icon: "/icons/pwa-192x192.png", badge: "/icons/pwa-192x192.png", tag: title };
  // Installed apps show notifications through the service worker.
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => reg.showNotification(title, options))
      .catch(() => new Notification(title, options));
  } else {
    new Notification(title, options);
  }
}

/**
 * Runs on every page: plays the adhan and sends a notification at each prayer time
 * the user switched on, plus an optional reminder beforehand. Browsers only run this
 * while Sirat is open (a tab or the installed app); it cannot wake a closed app.
 */
const AdhanScheduler = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [settings] = useAdhanSettings();
  const { data, location } = usePrayerDay(isArabic ? "ar" : "en");
  const timezone = data?.timezone ?? location?.timezone;
  const latest = useRef({ settings, data, timezone, isArabic, t });
  latest.current = { settings, data, timezone, isArabic, t };

  useEffect(() => {
    const check = () => {
      const { settings, data, timezone, isArabic, t } = latest.current;
      if (!settings.enabled || !data) return;
      const now = zonedNow(timezone);
      const nowMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
      const day = now.toDateString();
      const fired = firedSet();

      PRAYER_PERIODS.forEach((p: PrayerPeriod) => {
        if (!settings.prayers[p]) return;
        const at = parseTimeMinutes(data.timings[p]);
        if (at === null) return;
        const name = isArabic ? PRAYER_ARABIC[p] : p;

        // Fire within two minutes after the time, so a sleeping tab still catches it.
        const dueKey = `${day}-${p}`;
        if (nowMin >= at && nowMin - at < 2 && !fired.has(dueKey)) {
          markFired(dueKey);
          notify(t("adhan.timeFor", { prayer: name }), t("adhan.notificationBody"));
          playAdhan(settings.sound).catch(() => {
            /* autoplay blocked: the toast below lets the user start it */
          });
          toast(t("adhan.timeFor", { prayer: name }), {
            duration: 20000,
            action: settings.sound !== "silent" ? { label: t("adhan.stop"), onClick: () => stopAdhan() } : undefined,
          });
        }

        if (settings.reminderMinutes > 0) {
          const remindAt = at - settings.reminderMinutes;
          const remindKey = `${day}-${p}-pre`;
          if (nowMin >= remindAt && nowMin < at && !fired.has(remindKey)) {
            markFired(remindKey);
            const body = t("adhan.reminderBody", { prayer: name, minutes: settings.reminderMinutes });
            notify(t("adhan.reminderTitle"), body);
            toast(body);
          }
        }
      });
    };
    check();
    const id = window.setInterval(check, 15000);
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
};

export default AdhanScheduler;
