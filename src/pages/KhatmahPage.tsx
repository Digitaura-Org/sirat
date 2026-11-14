import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { addDays, differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import {
  BookOpen,
  CalendarCheck,
  Check,
  Flame,
  PartyPopper,
  RotateCcw,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { fetchSurahList } from "@/lib/quranApi";

const TOTAL_PAGES = 604;
const PRESETS = [7, 10, 15, 30, 60, 90];
const STORAGE_KEY = "sirat-khatmah-plan";

/** First page of each surah in the standard Madani mushaf (index 0 → surah 1). */
const SURAH_START_PAGE = [
  1, 2, 50, 77, 106, 128, 151, 177, 187, 208, 221, 235, 249, 255, 262, 267, 282, 293, 305, 312,
  322, 332, 342, 350, 359, 367, 377, 385, 396, 404, 411, 415, 418, 428, 434, 440, 446, 453, 458, 467,
  477, 483, 489, 496, 499, 502, 507, 511, 515, 518, 520, 523, 526, 528, 531, 534, 537, 542, 545, 549,
  551, 553, 554, 556, 558, 560, 562, 564, 566, 568, 570, 572, 574, 575, 577, 578, 580, 582, 583, 585,
  586, 587, 587, 589, 590, 591, 591, 592, 593, 594, 595, 595, 596, 596, 597, 597, 598, 598, 599, 599,
  600, 600, 601, 601, 601, 602, 602, 602, 603, 603, 603, 604, 604, 604,
];

interface Plan {
  days: number;
  /** yyyy-MM-dd */
  start: string;
  completed: number[];
}

function loadPlan(): Plan | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Plan) : null;
  } catch {
    return null;
  }
}

function savePlan(plan: Plan | null) {
  try {
    if (plan) localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

function surahAtPage(page: number): number {
  let s = 1;
  for (let i = 0; i < SURAH_START_PAGE.length; i++) {
    if (SURAH_START_PAGE[i] <= page) s = i + 1;
    else break;
  }
  return s;
}

function juzAtPage(page: number): number {
  return page < 22 ? 1 : Math.min(30, Math.floor((page - 2) / 20) + 1);
}

/** Pages [from, to] assigned to day index `d` (0-based). */
function portion(d: number, days: number): [number, number] {
  const from = Math.floor((d * TOTAL_PAGES) / days) + 1;
  const to = Math.floor(((d + 1) * TOTAL_PAGES) / days);
  return [from, Math.max(from, to)];
}

const ProgressRing = ({ value, label }: { value: number; label: string }) => {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" strokeWidth="10" className="stroke-white/15" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="10"
          strokeLinecap="round"
          className="stroke-lantern"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold tabular-nums">{Math.round(value)}%</span>
        <span className="text-[11px] text-white/70">{label}</span>
      </div>
    </div>
  );
};

const KhatmahPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const locale = isArabic ? arSA : enUS;
  const [plan, setPlan] = useState<Plan | null>(loadPlan);
  const [days, setDays] = useState(30);
  const [custom, setCustom] = useState("");

  useEffect(() => savePlan(plan), [plan]);

  const { data: surahs = [] } = useQuery({
    queryKey: ["surah-list"],
    queryFn: fetchSurahList,
    staleTime: Infinity,
  });
  const surahName = (n: number) => {
    const s = surahs.find((x) => x.number === n);
    if (!s) return `${t("khatmah.surah")} ${n}`;
    return isArabic ? s.name : s.englishName;
  };

  const today = useMemo(() => startOfDay(new Date()), []);

  const stats = useMemo(() => {
    if (!plan) return null;
    const start = parseISO(plan.start);
    const dayIndex = Math.min(plan.days - 1, Math.max(0, differenceInCalendarDays(today, start)));
    const done = new Set(plan.completed);
    const pagesDone = plan.completed.reduce((sum, d) => {
      const [a, b] = portion(d, plan.days);
      return sum + (b - a + 1);
    }, 0);
    const expected = differenceInCalendarDays(today, start) + 1;
    const delta = done.size - Math.min(plan.days, expected);
    let streak = 0;
    for (let d = dayIndex; d >= 0; d--) {
      if (done.has(d)) streak++;
      else if (d !== dayIndex) break;
    }
    const nextDay = Array.from({ length: plan.days }, (_, i) => i).find((i) => !done.has(i)) ?? null;
    return {
      start,
      end: addDays(start, plan.days - 1),
      dayIndex,
      done,
      pagesDone,
      percent: (pagesDone / TOTAL_PAGES) * 100,
      delta,
      streak,
      nextDay,
      finished: done.size >= plan.days,
    };
  }, [plan, today]);

  const createPlan = (n: number) => {
    if (!Number.isFinite(n) || n < 1) return;
    setPlan({ days: Math.min(365, Math.round(n)), start: format(today, "yyyy-MM-dd"), completed: [] });
  };

  const toggleDay = (d: number) =>
    setPlan((p) =>
      p
        ? {
            ...p,
            completed: p.completed.includes(d) ? p.completed.filter((x) => x !== d) : [...p.completed, d].sort((a, b) => a - b),
          }
        : p
    );

  const resetPlan = () => {
    if (window.confirm(t("khatmah.resetConfirm"))) setPlan(null);
  };

  // ---------- Setup screen ----------
  if (!plan || !stats) {
    const pagesPerDay = Math.ceil(TOTAL_PAGES / days);
    return (
      <Layout>
        <section className="container mx-auto max-w-3xl px-4 py-10">
          <IslamicHeader
            compact
            title={t("khatmah.title")}
            subtitle={t("khatmah.subtitle")}
            arabicText="وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا"
            className="mb-8"
          />
          <div className="islamic-card p-6 sm:p-8">
            <h2 className="mb-1 font-display text-xl font-bold">{t("khatmah.chooseDuration")}</h2>
            <p className="mb-5 text-sm text-muted-foreground">{t("khatmah.chooseHint")}</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setDays(p);
                    setCustom("");
                  }}
                  className={`rounded-xl border px-2 py-3 text-center transition-colors ${
                    days === p && !custom
                      ? "border-primary bg-primary text-primary-foreground shadow-md"
                      : "border-border bg-background hover:border-primary/40"
                  }`}
                >
                  <span className="block text-xl font-bold tabular-nums">{p}</span>
                  <span className="text-[11px] opacity-80">{t("khatmah.days")}</span>
                </button>
              ))}
            </div>
            <label className="mt-4 flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">{t("khatmah.customDays")}</span>
              <input
                type="number"
                min={1}
                max={365}
                inputMode="numeric"
                value={custom}
                onChange={(e) => {
                  setCustom(e.target.value);
                  const n = Number(e.target.value);
                  if (n >= 1) setDays(Math.min(365, n));
                }}
                className="h-10 w-24 rounded-lg border border-input bg-background px-3 tabular-nums outline-none focus:ring-2 focus:ring-ring/40"
              />
            </label>

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl bg-secondary/60 p-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary tabular-nums">{pagesPerDay}</p>
                <p className="text-xs text-muted-foreground">{t("khatmah.pagesPerDay")}</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary tabular-nums">{(30 / days).toFixed(days > 30 ? 2 : 1)}</p>
                <p className="text-xs text-muted-foreground">{t("khatmah.juzPerDay")}</p>
              </div>
              <div>
                <p className="text-base font-bold text-primary">{format(addDays(today, days - 1), "d MMM", { locale })}</p>
                <p className="text-xs text-muted-foreground">{t("khatmah.finishBy")}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => createPlan(days)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-md transition-opacity hover:opacity-90"
            >
              <CalendarCheck className="h-5 w-5" /> {t("khatmah.start")}
            </button>
          </div>
        </section>
      </Layout>
    );
  }

  // ---------- Active plan ----------
  const focusDay = stats.nextDay ?? stats.dayIndex;
  const [from, to] = portion(focusDay, plan.days);
  const fromSurah = surahAtPage(from);
  const toSurah = surahAtPage(to);
  const focusDate = addDays(stats.start, focusDay);

  return (
    <Layout>
      <section className="container mx-auto max-w-4xl px-4 py-8">
        <IslamicHeader compact title={t("khatmah.title")} subtitle={t("khatmah.subtitle")} className="mb-6" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-night relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-8"
        >
          <div className="islamic-geo-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div className="relative flex flex-col items-center gap-6 sm:flex-row">
            <ProgressRing value={stats.percent} label={t("khatmah.complete")} />
            <div className="w-full flex-1 text-center sm:text-start">
              {stats.finished ? (
                <>
                  <p className="mb-2 inline-flex items-center gap-2 text-lantern">
                    <PartyPopper className="h-5 w-5" /> {t("khatmah.congrats")}
                  </p>
                  <p className="font-arabic text-2xl leading-loose" dir="rtl" lang="ar">
                    اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً
                  </p>
                  <button
                    type="button"
                    onClick={() => createPlan(plan.days)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-emerald"
                  >
                    <RotateCcw className="h-4 w-4" /> {t("khatmah.startNew")}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lantern">
                    {t("khatmah.dayOf", { day: focusDay + 1, total: plan.days })} · {format(focusDate, "EEEE d MMM", { locale })}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
                    {t("khatmah.pagesRange", { from, to })}
                  </h2>
                  <p className={`mt-1 text-white/80 ${isArabic ? "font-arabic text-lg" : ""}`}>
                    {surahName(fromSurah)}
                    {toSurah !== fromSurah && <> — {surahName(toSurah)}</>}
                    <span className="mx-2 opacity-50">·</span>
                    {t("khatmah.juz")} {juzAtPage(from)}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <Link
                      to={`/quran?surah=${fromSurah}`}
                      className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-emerald shadow-md"
                    >
                      <BookOpen className="h-4 w-4" /> {t("khatmah.readNow")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleDay(focusDay)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
                    >
                      <Check className="h-4 w-4" /> {t("khatmah.markDone")}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: Target, label: t("khatmah.pagesRead"), value: `${stats.pagesDone}/${TOTAL_PAGES}` },
            { icon: Flame, label: t("khatmah.streak"), value: t("khatmah.daysCount", { count: stats.streak }) },
            {
              icon: stats.delta >= 0 ? TrendingUp : TrendingDown,
              label: stats.delta >= 0 ? t("khatmah.onTrack") : t("khatmah.behind"),
              value: stats.delta === 0 ? "✓" : t("khatmah.daysCount", { count: Math.abs(stats.delta) }),
              tone: stats.delta >= 0 ? "text-primary" : "text-amber-600 dark:text-amber-400",
            },
            { icon: CalendarCheck, label: t("khatmah.finishBy"), value: format(stats.end, "d MMM", { locale }) },
          ].map(({ icon: Icon, label, value, tone }) => (
            <div key={label} className="islamic-card p-4">
              <Icon className={`mb-2 h-5 w-5 ${tone ?? "text-accent"}`} />
              <p className={`text-lg font-bold tabular-nums ${tone ?? "text-foreground"}`}>{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <div className="islamic-card mt-5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">{t("khatmah.schedule")}</h3>
            <button
              type="button"
              onClick={resetPlan}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-destructive"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t("khatmah.reset")}
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {Array.from({ length: plan.days }, (_, d) => {
              const isDone = stats.done.has(d);
              const isToday = d === stats.dayIndex;
              const missed = !isDone && d < stats.dayIndex;
              const [a, b] = portion(d, plan.days);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  title={t("khatmah.pagesRange", { from: a, to: b })}
                  aria-pressed={isDone}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-xl border text-sm font-semibold tabular-nums transition-all ${
                    isDone
                      ? "border-primary bg-primary text-primary-foreground"
                      : missed
                        ? "border-amber-300/70 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
                        : "border-border bg-background text-foreground hover:border-primary/40"
                  } ${isToday ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""}`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : d + 1}
                  <span className="text-[9px] font-normal opacity-70">{a}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{t("khatmah.legend")}</p>
        </div>
      </section>
    </Layout>
  );
};

export default KhatmahPage;
