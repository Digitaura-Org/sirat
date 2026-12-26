import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight, MapPin, Target, Flame,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import HomeQuickActions from "@/components/HomeQuickActions";
import LocationPicker, { useLocationLabel } from "@/components/LocationPicker";
import kidsImg from "@/assets/kids-learning.png";
import { useContent, useSettings } from "@/hooks/useContent";
import { usePrayerHeroImage } from "@/hooks/usePrayerHeroImage";
import { isHiddenPath } from "@/lib/hiddenSections";
import { getDay, prayerStreak, prayersDone, useTracker } from "@/lib/tracker";
import { PRAYER_ARABIC, PRAYER_PERIODS, cleanPrayerTime } from "@/lib/prayerPeriod";
import {
  DEFAULT_MODULE_IMAGES,
  HOME_MODULE_KEYS,
  HOME_MODULE_NAV_KEYS,
  HOME_MODULE_PATHS,
  type HomeModuleKey,
  resolveModuleImage,
} from "@/lib/homeModules";

interface SiteSettings {
  moduleImages?: Partial<Record<HomeModuleKey, string>>;
}

interface DailyItem {
  id?: string;
  category: string;
  categoryAr?: string;
  text: string;
  arabic: string;
  source: string;
}

const Index = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [pickerOpen, setPickerOpen] = useState(false);
  const { label: locationLabel, approximate } = useLocationLabel();
  const {
    timings: prayerTimings,
    nextPrayer,
    nextPrayerTime,
    countdown,
    followingPrayer,
    followingPrayerTime,
    loading: prayerLoading,
  } = usePrayerHeroImage();
  const nextPrayerLabel = isArabic ? PRAYER_ARABIC[nextPrayer] : nextPrayer;
  const followingPrayerLabel = followingPrayer
    ? isArabic
      ? PRAYER_ARABIC[followingPrayer]
      : followingPrayer
    : "";

  const [tracker] = useTracker();
  const todayLog = getDay(tracker);
  const streak = prayerStreak(tracker);
  const locale = isArabic ? "ar" : "en";
  const today = new Date();
  const gregorianDate = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(today);
  const hijriDate = new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(today);

  const { data: siteSettings } = useSettings<SiteSettings>({});
  const modules = HOME_MODULE_KEYS.filter((key) => !isHiddenPath(HOME_MODULE_PATHS[key])).map((key) => ({
    key,
    label: t(`nav.${HOME_MODULE_NAV_KEYS[key]}`),
    path: HOME_MODULE_PATHS[key],
    image: resolveModuleImage(key, siteSettings?.moduleImages),
  }));

  const fallbackKnowledge: DailyItem[] = [
    { category: t("dailyKnowledge.hadithCategory"), text: "\"The best among you are those who learn the Quran and teach it.\"", arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ", source: "Sahih al-Bukhari" },
    { category: t("dailyKnowledge.duaCategory"), text: "My Lord, increase me in knowledge.", arabic: "رَبِّ زِدْنِي عِلْمًا", source: "Quran 20:114" },
    { category: t("dailyKnowledge.reminderCategory"), text: "Seeking knowledge is an obligation upon every Muslim.", arabic: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ", source: "Ibn Majah" },
  ];

  const { data: dailyKnowledge = fallbackKnowledge } = useContent<DailyItem>("dailyKnowledge", fallbackKnowledge);

  return (
    <Layout>
      {/* Today — next prayer and the day's five times on one flat night panel */}
      <section className="container mx-auto px-4 pt-4 pb-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="surface-night rounded-3xl p-5 md:p-7"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-white/85">{gregorianDate}</p>
              <p className="text-xs text-brass-on-night">{hijriDate}</p>
            </div>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex min-w-0 max-w-[45%] items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/85 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label={`${t("location.change")}: ${locationLabel}`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{locationLabel}</span>
              {approximate && <span className="hidden shrink-0 text-white/60 sm:inline">· {t("location.approximate")}</span>}
            </button>
          </div>

          {prayerLoading ? (
            <div className="mt-6 space-y-3" aria-busy="true">
              <div className="h-4 w-24 rounded bg-white/10 animate-pulse" />
              <div className="h-10 w-48 rounded bg-white/10 animate-pulse" />
              <div className="h-14 w-full rounded-2xl bg-white/10 animate-pulse" />
            </div>
          ) : (
            <>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white/70">{t("prayerTimes.nextPrayer")}</p>
                  <h1
                    className={`mt-0.5 text-4xl md:text-5xl font-bold leading-none ${isArabic ? "font-arabic" : "font-display"}`}
                    dir={isArabic ? "rtl" : undefined}
                    lang={isArabic ? "ar" : undefined}
                  >
                    {nextPrayerLabel}
                  </h1>
                </div>
                <div className="text-end">
                  <p className="text-3xl md:text-4xl font-semibold tabular-nums leading-none" dir="ltr">
                    {nextPrayerTime || "--:--"}
                  </p>
                  {countdown && (
                    <p className="mt-1.5 text-xs text-lantern">
                      {t("prayerTimes.remaining")}{" "}
                      <span className="font-semibold tabular-nums" dir="ltr">{countdown}</span>
                    </p>
                  )}
                </div>
              </div>

              {prayerTimings && (
                <ol className="mt-5 grid grid-cols-5 gap-1 rounded-2xl bg-white/[0.06] p-1">
                  {PRAYER_PERIODS.map((p) => {
                    const active = p === nextPrayer;
                    return (
                      <li
                        key={p}
                        aria-current={active ? "true" : undefined}
                        className={`rounded-xl px-1 py-2 text-center ${active ? "bg-lantern text-night" : "text-white/80"}`}
                      >
                        <span className={`block text-[11px] leading-tight ${active ? "font-semibold" : ""} ${isArabic ? "font-arabic text-sm" : ""}`}>
                          {isArabic ? PRAYER_ARABIC[p] : p}
                        </span>
                        <span className="mt-0.5 block text-xs font-semibold tabular-nums" dir="ltr">
                          {cleanPrayerTime(prayerTimings[p] ?? "")}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              {followingPrayer && !prayerTimings && (
                <p className="mt-4 text-sm text-white/75">
                  {t("prayerTimes.then")}: <span className="font-semibold text-white">{followingPrayerLabel}</span>
                  {followingPrayerTime && <span className="ms-2 tabular-nums" dir="ltr">{followingPrayerTime}</span>}
                </p>
              )}
            </>
          )}
        </motion.div>
      </section>
      <LocationPicker open={pickerOpen} onOpenChange={setPickerOpen} />

      {/* Today's goals */}
      <section className="container mx-auto px-4 pb-3">
        <Link
          to="/tracker"
          className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40"
        >
          <Target className="h-5 w-5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground">{t("tracker.homeTitle")}</p>
            <p className="truncate text-xs text-muted-foreground tabular-nums">
              {t("tracker.homePrayers", { done: prayersDone(todayLog) })} ·{" "}
              {t("tracker.homePages", { done: todayLog.pages, goal: tracker.goals.pages })}
            </p>
          </div>
          {streak > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-clay-tint px-2.5 py-1 text-xs font-semibold text-accent tabular-nums">
              <Flame className="h-3.5 w-3.5" aria-hidden />
              {t("tracker.days", { count: streak })}
            </span>
          )}
          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden />
        </Link>
      </section>

      <HomeQuickActions />

      {/* App modules — horizontal scroll */}
      <section className="pt-2 pb-6">
        <div className="container mx-auto px-4 mb-3">
          <h2 className="font-display text-lg font-bold text-foreground">
            {t("sections.exploreTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">{t("sections.exploreSubtitle")}</p>
        </div>
        <div
          className="flex gap-3 overflow-x-auto px-4 pb-2 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          dir={isArabic ? "rtl" : "ltr"}
        >
          {modules.map((mod, i) => (
            <motion.div
              key={mod.path}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
              className="snap-start shrink-0"
            >
              <Link
                to={mod.path}
                className="islamic-card group flex w-[7.5rem] flex-col overflow-hidden transition-colors hover:border-primary/40"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <img
                    src={mod.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      // Fall back to the bundled illustration if a photo fails to load.
                      const img = e.currentTarget;
                      const fallback = DEFAULT_MODULE_IMAGES[mod.key].replace(/\.webp$/, ".svg");
                      if (!img.src.endsWith(fallback)) img.src = fallback;
                    }}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="line-clamp-2 min-h-[2.25rem] px-2 py-2 text-center text-[11px] font-semibold leading-tight text-foreground">
                  {mod.label}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Kids */}
      <section className="container mx-auto px-4 pb-6">
        <Link
          to="/kids"
          className="group flex items-center gap-4 rounded-3xl border border-border bg-secondary p-4 md:p-6 transition-colors hover:border-primary/40"
        >
          <img src={kidsImg} alt="" className="h-20 w-20 md:h-28 md:w-28 shrink-0 object-contain" loading="lazy" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{t("kids.title")}</h2>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t("kids.description")}</p>
            <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              {t("kids.enterKidsZone")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* Daily Knowledge */}
      <section className="container mx-auto px-4 pb-10">
        <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{t("dailyKnowledge.title")}</h2>
        <div className="rule-brass mt-3 mb-4" />
        <div className="grid gap-3 sm:grid-cols-3">
          {dailyKnowledge.map((item, i) => (
            <article key={i} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <span className="self-start rounded-full bg-teal-tint px-2.5 py-0.5 text-xs font-semibold text-primary">
                {isArabic ? item.categoryAr || item.category : item.category}
              </span>
              {item.arabic ? (
                <p className="mt-3 font-arabic text-xl leading-loose text-foreground" dir="rtl" lang="ar">
                  {item.arabic}
                </p>
              ) : null}
              {!isArabic || !item.arabic ? (
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">{item.text}</p>
              ) : item.text ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              ) : null}
              <p className="mt-auto pt-3 text-xs font-medium text-brass">{item.source}</p>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  );
};

export default Index;
