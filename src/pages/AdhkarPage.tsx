import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, MapPin, Check, RotateCcw, Volume2, BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { Progress } from "@/components/ui/progress";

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

  return (
    <Layout>
      <section className="py-8 md:py-16 islamic-pattern min-h-screen">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={t("adhkar.title")}
            subtitle={t("adhkar.subtitle")}
            arabicText={isArabic ? t("adhkar.headerVerse") : undefined}
            className="mb-8"
          />

          <div className="flex justify-center gap-2 mb-6 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setCategory(cat.key)}
                className={`px-4 py-2.5 rounded-lg font-medium transition-all text-sm flex items-center gap-1.5 ${
                  category === cat.key
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>

          <div className="max-w-2xl mx-auto mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">
                {totalDone}/{totalRequired} {t("adhkar.completed")}
              </p>
              <button
                onClick={resetAll}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" /> {t("adhkar.reset")}
              </button>
            </div>
            <Progress value={progressPct} className="h-2" />
            {progressPct === 100 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-sm text-primary font-semibold mt-2"
              >
                ✨ {t("adhkar.allComplete")} ✨
              </motion.p>
            )}
          </div>

          <div className="max-w-2xl mx-auto space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${category}-${i18n.language}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {currentList.map((dhikr, i) => {
                  const count = completedCounts[dhikr.id] || 0;
                  const done = count >= dhikr.repeat;
                  return (
                    <motion.div
                      key={dhikr.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`islamic-card p-4 md:p-6 transition-all ${done ? "opacity-60" : ""}`}
                    >
                      <div className="flex items-start justify-between mb-3 gap-2">
                        <span className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                          {i + 1}
                        </span>
                        <button
                          onClick={() => speak(dhikr.arabic)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      {isArabic ? (
                        <p
                          className="font-arabic text-xl md:text-2xl leading-loose text-foreground text-right mb-4"
                          dir="rtl"
                          lang="ar"
                        >
                          {dhikr.arabic}
                        </p>
                      ) : (
                        <>
                          {dhikr.transliteration && (
                            <p className="text-base md:text-lg text-foreground font-medium mb-2">
                              {dhikr.transliteration}
                            </p>
                          )}
                          <p className="text-sm text-muted-foreground mb-4">{dhikr.translation}</p>
                        </>
                      )}

                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => increment(dhikr)}
                          disabled={done}
                          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            done
                              ? "bg-primary/20 text-primary cursor-default"
                              : "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95"
                          }`}
                        >
                          {done ? (
                            <span className="flex items-center gap-1">
                              <Check className="w-4 h-4" /> {t("adhkar.done")}
                            </span>
                          ) : (
                            `${count}/${dhikr.repeat}`
                          )}
                        </button>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> {dhikr.reference}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default AdhkarPage;
