import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, MapPin, Check, RotateCcw, Volume2, BookOpen, List, Target, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Progress } from "@/components/ui/progress";
import { markAdhkarDone } from "@/lib/tracker";

interface Dhikr {
  id: string;
  category: string;
  arabic: string;
  transliteration: string;
  translation: string;
  repeat: number;
  reference: string;
}

const STORAGE_KEY = "sirat-adhkar-progress";

const AdhkarPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [category, setCategory] = useState<"morning" | "evening" | "situational">("morning");
  const [completedCounts, setCompletedCounts] = useState<Record<string, number>>({});

  const allAdhkar = useMemo(() => {
    const items = t("adhkar.items", { returnObjects: true });
    return Array.isArray(items) ? (items as Dhikr[]) : [];
  }, [t, i18n.language]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const today = new Date().toDateString();
        if (parsed.date === today) {
          setCompletedCounts(parsed.counts);
        }
      } catch {
        /* ignore corrupt progress */
      }
    }
  }, []);

  const saveProgress = useCallback((counts: Record<string, number>) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: new Date().toDateString(), counts }));
  }, []);

  const increment = (dhikr: Dhikr) => {
    setCompletedCounts((prev) => {
      const current = prev[dhikr.id] || 0;
      if (current >= dhikr.repeat) return prev;
      const next = { ...prev, [dhikr.id]: current + 1 };
      saveProgress(next);
      return next;
    });
  };

  const resetAll = () => {
    setCompletedCounts({});
    localStorage.removeItem(STORAGE_KEY);
  };

  const currentList = useMemo(
    () => allAdhkar.filter((d) => (d.category || "morning") === category),
    [allAdhkar, category]
  );
  const totalRequired = currentList.reduce((s, d) => s + d.repeat, 0);
  const totalDone = currentList.reduce((s, d) => s + Math.min(completedCounts[d.id] || 0, d.repeat), 0);
  const progressPct = totalRequired > 0 ? (totalDone / totalRequired) * 100 : 0;

  // Log finished morning/evening adhkar in the daily tracker.
  useEffect(() => {
    if (progressPct === 100 && (category === "morning" || category === "evening")) markAdhkarDone(category);
  }, [progressPct, category]);

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ar-SA";
      u.rate = 0.8;
      speechSynthesis.speak(u);
    }
  };

  const categories = [
    { key: "morning" as const, icon: Sun, label: t("adhkar.morning") },
    { key: "evening" as const, icon: Moon, label: t("adhkar.evening") },
    { key: "situational" as const, icon: MapPin, label: t("adhkar.situational") },
  ];

  const [view, setView] = useState<"focus" | "list">("focus");
  const [focusIndex, setFocusIndex] = useState(0);

  // Start each category on the first dhikr that still needs counting.
  useEffect(() => {
    const firstOpen = currentList.findIndex((d) => (completedCounts[d.id] || 0) < d.repeat);
    setFocusIndex(firstOpen === -1 ? 0 : firstOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, currentList.length]);

  const focused = currentList[Math.min(focusIndex, Math.max(currentList.length - 1, 0))];

  const tapFocused = () => {
    if (!focused) return;
    const count = completedCounts[focused.id] || 0;
    if (count >= focused.repeat) return;
    increment(focused);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
    // Move on once this dhikr is complete.
    if (count + 1 >= focused.repeat && focusIndex < currentList.length - 1) {
      window.setTimeout(() => setFocusIndex((i) => Math.min(i + 1, currentList.length - 1)), 450);
    }
  };

  const ArabicText = ({ text, size = "lg" }: { text: string; size?: "lg" | "xl" }) => (
    <p
      className={`font-arabic leading-[2.1] text-foreground ${size === "xl" ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`}
      dir="rtl"
      lang="ar"
    >
      {text}
    </p>
  );

  return (
    <Layout>
      <section className="py-5 md:py-10 min-h-screen">
        <div className="container mx-auto px-4 max-w-2xl">
          <IslamicHeader
            title={t("adhkar.title")}
            subtitle={t("adhkar.subtitle")}
            arabicText={isArabic ? undefined : "وَاذْكُرُوا اللَّهَ كَثِيرًا"}
            className="mb-5"
          />

          {/* Category segment */}
          <div role="tablist" aria-label={t("adhkar.title")} className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={category === cat.key}
                onClick={() => setCategory(cat.key)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-1.5 py-2.5 text-[13px] font-medium transition-colors sm:text-sm ${
                  category === cat.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <cat.icon className="hidden h-4 w-4 shrink-0 sm:block" />
                <span className="truncate">{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Progress */}
          <div className="mb-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <p className="text-muted-foreground tabular-nums">
                {totalDone}/{totalRequired} {t("adhkar.completed")}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setView(view === "focus" ? "list" : "focus")}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-primary hover:bg-teal-tint"
                >
                  {view === "focus" ? <List className="h-3.5 w-3.5" /> : <Target className="h-3.5 w-3.5" />}
                  {view === "focus" ? t("adhkar.showAll") : t("adhkar.oneAtATime")}
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" /> {t("adhkar.reset")}
                </button>
              </div>
            </div>
            <Progress value={progressPct} className="h-1.5" aria-label={`${totalDone}/${totalRequired}`} />
            {progressPct === 100 && (
              <p className="mt-2 text-center text-sm font-semibold text-primary">{t("adhkar.allComplete")}</p>
            )}
          </div>

          {currentList.length === 0 ? null : view === "focus" && focused ? (
            (() => {
              const count = completedCounts[focused.id] || 0;
              const done = count >= focused.repeat;
              const pct = Math.min(count / focused.repeat, 1);
              const R = 54;
              const C = 2 * Math.PI * R;
              return (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${category}-${focused.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <article className="rounded-3xl border border-border bg-card p-5 md:p-7">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="star-badge">{focusIndex + 1}</span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {focusIndex + 1} / {currentList.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => speak(focused.arabic)}
                          className="rounded-full p-2 text-muted-foreground hover:bg-teal-tint hover:text-primary"
                          aria-label={t("adhkar.listen")}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                      <ArabicText text={focused.arabic} size="xl" />
                      {!isArabic && focused.transliteration && (
                        <p className="mt-3 text-sm font-medium text-foreground/85">{focused.transliteration}</p>
                      )}
                      {focused.translation && (
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{focused.translation}</p>
                      )}
                      <div className="rule-brass my-4" />
                      <p className="flex items-center gap-1.5 text-xs font-medium text-brass">
                        <BookOpen className="h-3.5 w-3.5" /> {focused.reference}
                      </p>
                    </article>

                    {/* Tap counter */}
                    <div className="mt-6 flex items-center justify-center gap-6">
                      <button
                        type="button"
                        onClick={() => setFocusIndex((i) => Math.max(i - 1, 0))}
                        disabled={focusIndex === 0}
                        className="rounded-full border border-border bg-card p-3 text-foreground disabled:opacity-30"
                        aria-label={t("adhkar.previous")}
                      >
                        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={tapFocused}
                        disabled={done}
                        className="relative flex h-36 w-36 items-center justify-center rounded-full bg-card transition-transform active:scale-95 disabled:active:scale-100"
                        aria-label={done ? t("adhkar.done") : `${t("adhkar.tapToCount")} ${count}/${focused.repeat}`}
                      >
                        <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden>
                          <circle cx="60" cy="60" r={R} fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
                          <circle
                            cx="60"
                            cy="60"
                            r={R}
                            fill="none"
                            stroke={done ? "hsl(var(--primary))" : "hsl(var(--accent))"}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={C}
                            strokeDashoffset={C * (1 - pct)}
                            style={{ transition: "stroke-dashoffset 300ms cubic-bezier(0.16,1,0.3,1)" }}
                          />
                        </svg>
                        <span className="relative text-center">
                          {done ? (
                            <Check className="mx-auto h-10 w-10 text-primary" />
                          ) : (
                            <>
                              <span className="block text-4xl font-semibold tabular-nums text-foreground">{count}</span>
                              <span className="block text-xs text-muted-foreground tabular-nums">/ {focused.repeat}</span>
                            </>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFocusIndex((i) => Math.min(i + 1, currentList.length - 1))}
                        disabled={focusIndex >= currentList.length - 1}
                        className="rounded-full border border-border bg-card p-3 text-foreground disabled:opacity-30"
                        aria-label={t("adhkar.next")}
                      >
                        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                      </button>
                    </div>
                    <p className="mt-3 text-center text-xs text-muted-foreground">{t("adhkar.tapToCount")}</p>
                  </motion.div>
                </AnimatePresence>
              );
            })()
          ) : (
            <ol className="space-y-3">
              {currentList.map((dhikr, i) => {
                const count = completedCounts[dhikr.id] || 0;
                const done = count >= dhikr.repeat;
                return (
                  <li key={dhikr.id} className={`rounded-2xl border border-border bg-card p-4 md:p-5 ${done ? "opacity-60" : ""}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="star-badge">{i + 1}</span>
                      <button
                        type="button"
                        onClick={() => speak(dhikr.arabic)}
                        className="rounded-full p-2 text-muted-foreground hover:bg-teal-tint hover:text-primary"
                        aria-label={t("adhkar.listen")}
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <ArabicText text={dhikr.arabic} />
                    {!isArabic && dhikr.transliteration && (
                      <p className="mt-2 text-sm font-medium text-foreground/85">{dhikr.transliteration}</p>
                    )}
                    {dhikr.translation && <p className="mt-1.5 text-sm text-muted-foreground">{dhikr.translation}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => increment(dhikr)}
                        disabled={done}
                        className={`rounded-full px-4 py-2 text-sm font-semibold tabular-nums transition-colors ${
                          done ? "bg-teal-tint text-primary" : "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95"
                        }`}
                      >
                        {done ? (
                          <span className="flex items-center gap-1">
                            <Check className="h-4 w-4" /> {t("adhkar.done")}
                          </span>
                        ) : (
                          `${count}/${dhikr.repeat}`
                        )}
                      </button>
                      <span className="flex items-center gap-1 text-xs text-brass">
                        <BookOpen className="h-3 w-3" /> {dhikr.reference}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AdhkarPage;
