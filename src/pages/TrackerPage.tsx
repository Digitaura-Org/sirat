import { useTranslation } from "react-i18next";
import { Check, Flame, Minus, Moon, Plus, Sun, BookOpen, UtensilsCrossed } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Progress } from "@/components/ui/progress";
import { PRAYER_ARABIC, PRAYER_PERIODS, type PrayerPeriod } from "@/lib/prayerPeriod";
import {
  allPrayersDone,
  dayKey,
  getDay,
  prayerStreak,
  prayersDone,
  shiftDay,
  useTracker,
  withDay,
} from "@/lib/tracker";

const PAGE_GOALS = [1, 2, 4, 10, 20];

const Stepper = ({
  value,
  onChange,
  label,
  min = 0,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
  min?: number;
}) => (
  <div className="flex items-center gap-1" role="group" aria-label={label}>
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground disabled:opacity-30"
      aria-label={`${label} −1`}
    >
      <Minus className="h-4 w-4" />
    </button>
    <span className="w-10 text-center text-lg font-semibold tabular-nums text-foreground" aria-live="polite">
      {value}
    </span>
    <button
      type="button"
      onClick={() => onChange(value + 1)}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground"
      aria-label={`${label} +1`}
    >
      <Plus className="h-4 w-4" />
    </button>
  </div>
);

/** Daily goals and streaks, plus make-up counters for missed prayers and fasts. */
const TrackerPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const locale = isArabic ? "ar" : "en";
  const [state, save] = useTracker();
  const today = dayKey();
  const day = getDay(state, today);
  const streak = prayerStreak(state, today);
  const prayerName = (p: PrayerPeriod) => (isArabic ? PRAYER_ARABIC[p] : p);
  const setToday = (patch: Parameters<typeof withDay>[2]) => save(withDay(state, today, patch));

  const week = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6));
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const dateOf = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d, 12);
  };

  const qadaTotal = PRAYER_PERIODS.reduce((s, p) => s + state.qada[p], 0);
  const card = "rounded-2xl border border-border bg-card p-4 md:p-5";

  return (
    <Layout>
      <section className="container mx-auto max-w-3xl px-4 py-5 md:py-10">
        <IslamicHeader title={t("tracker.title")} subtitle={t("tracker.subtitle")} className="mb-5" />

        {/* Streak and week */}
        <div className="surface-night rounded-3xl p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-white/70">{t("tracker.streak")}</p>
              <p className="flex items-center gap-2 text-3xl font-bold">
                <Flame className="h-7 w-7 text-lantern" aria-hidden />
                <span className="tabular-nums">{t("tracker.days", { count: streak })}</span>
              </p>
            </div>
            <p className="max-w-[45%] text-end text-xs text-white/70">{t("tracker.streakHint")}</p>
          </div>
          <ol className="mt-4 grid grid-cols-7 gap-1.5">
            {week.map((key) => {
              const d = getDay(state, key);
              const n = prayersDone(d);
              const full = allPrayersDone(d);
              const isToday = key === today;
              return (
                <li key={key} className="text-center">
                  <span className={`block text-[11px] ${isToday ? "font-semibold text-white" : "text-white/60"}`}>
                    {weekday.format(dateOf(key))}
                  </span>
                  <span
                    className={`mx-auto mt-1 flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      full ? "bg-lantern text-night" : n > 0 ? "bg-white/15 text-white" : "border border-white/15 text-white/50"
                    }`}
                    aria-label={t("tracker.dayLabel", { day: weekday.format(dateOf(key)), done: n })}
                  >
                    {full ? <Check className="h-4 w-4" /> : n}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Today's prayers */}
        <div className={`${card} mt-4`}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">{t("tracker.todaysPrayers")}</h2>
            <span className="text-sm tabular-nums text-muted-foreground">{prayersDone(day)}/5</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {PRAYER_PERIODS.map((p) => {
              const done = !!day.prayers[p];
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={done}
                  onClick={() => setToday((d) => ({ ...d, prayers: { ...d.prayers, [p]: !done } }))}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-xs font-medium transition-colors ${
                    done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full ${done ? "bg-primary-foreground/20" : "border border-border"}`}
                    aria-hidden
                  >
                    {done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span className={isArabic ? "font-arabic text-sm" : ""}>{prayerName(p)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quran + adhkar + fasting today */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <div className="mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold text-foreground">{t("tracker.quranPages")}</h2>
            </div>
            <div className="flex items-center justify-between gap-3">
              <Stepper value={day.pages} onChange={(n) => setToday((d) => ({ ...d, pages: n }))} label={t("tracker.quranPages")} />
              <span className="text-sm text-muted-foreground tabular-nums">
                {t("tracker.goalOf", { goal: state.goals.pages })}
              </span>
            </div>
            <Progress value={Math.min((day.pages / state.goals.pages) * 100, 100)} className="mt-3 h-1.5" />
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{t("tracker.dailyGoal")}</span>
              {PAGE_GOALS.map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={state.goals.pages === g}
                  onClick={() => save({ ...state, goals: { ...state.goals, pages: g } })}
                  className={`rounded-full border px-2.5 py-0.5 text-xs tabular-nums ${
                    state.goals.pages === g ? "border-primary bg-teal-tint text-primary" : "border-border text-muted-foreground"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className={card}>
            <h2 className="mb-3 font-display text-lg font-bold text-foreground">{t("tracker.adhkarAndFasting")}</h2>
            <div className="space-y-2">
              {([
                ["morning", Sun, t("adhkar.morning")],
                ["evening", Moon, t("adhkar.evening")],
              ] as const).map(([cat, Icon, label]) => {
                const done = !!day.adhkar[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={done}
                    onClick={() => setToday((d) => ({ ...d, adhkar: { ...d.adhkar, [cat]: !done } }))}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-start text-sm ${
                      done ? "border-primary bg-teal-tint text-primary" : "border-border text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="flex-1">{label}</span>
                    {done && <Check className="h-4 w-4" />}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={!!day.fasted}
                onClick={() => setToday((d) => ({ ...d, fasted: !d.fasted }))}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-start text-sm ${
                  day.fasted ? "border-primary bg-teal-tint text-primary" : "border-border text-foreground"
                }`}
              >
                <UtensilsCrossed className="h-4 w-4" />
                <span className="flex-1">{t("tracker.fastedToday")}</span>
                {day.fasted && <Check className="h-4 w-4" />}
              </button>
            </div>
            <Link to="/adhkar" className="mt-3 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline">
              {t("tracker.openAdhkar")}
            </Link>
          </div>
        </div>

        {/* Qada prayers */}
        <div className={`${card} mt-4`}>
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">{t("tracker.qadaTitle")}</h2>
            <span className="text-sm tabular-nums text-muted-foreground">{t("tracker.owed", { count: qadaTotal })}</span>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">{t("tracker.qadaHint")}</p>
          <ul className="divide-y divide-border">
            {PRAYER_PERIODS.map((p) => (
              <li key={p} className="flex items-center justify-between py-2">
                <span className={`text-sm font-medium text-foreground ${isArabic ? "font-arabic text-base" : ""}`}>{prayerName(p)}</span>
                <Stepper
                  value={state.qada[p]}
                  onChange={(n) => save({ ...state, qada: { ...state.qada, [p]: n } })}
                  label={t("tracker.qadaFor", { prayer: prayerName(p) })}
                />
              </li>
            ))}
          </ul>
        </div>

        {/* Qada fasts */}
        <div className={`${card} mt-4`}>
          <h2 className="mb-1 font-display text-lg font-bold text-foreground">{t("tracker.fastsTitle")}</h2>
          <p className="mb-3 text-sm text-muted-foreground">{t("tracker.fastsHint")}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-sm text-foreground">{t("tracker.fastsOwed")}</span>
              <Stepper value={state.fastsOwed} onChange={(n) => save({ ...state, fastsOwed: n })} label={t("tracker.fastsOwed")} />
            </div>
            <button
              type="button"
              disabled={state.fastsOwed === 0}
              onClick={() => save({ ...state, fastsOwed: state.fastsOwed - 1, fastsMadeUp: state.fastsMadeUp + 1 })}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
            >
              {t("tracker.madeUpOne")}
            </button>
          </div>
          {state.fastsMadeUp > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">{t("tracker.madeUpSoFar", { count: state.fastsMadeUp })}</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default TrackerPage;
