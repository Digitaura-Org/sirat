import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Moon, Sun, BookOpen, Target, Check, RotateCcw, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import { Progress } from "@/components/ui/progress";

interface DayLog {
  date: string;
  fasted: boolean;
  suhoorDone: boolean;
  iftarDone: boolean;
  quranPages: number;
  taraweeh: boolean;
}

const STORAGE_KEY = "sirat-ramadan-tracker";
const QURAN_GOAL_KEY = "sirat-ramadan-quran-goal";

const getRamadanDays = (): { day: number; date: string }[] => {
  // Generate 30 days for Ramadan tracking
  const year = new Date().getFullYear();
  const days: { day: number; date: string }[] = [];
  // Approximate — user tracks manually regardless
  const startDate = new Date(year, 2, 1); // placeholder start
  for (let i = 0; i < 30; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push({ day: i + 1, date: d.toISOString().split("T")[0] });
  }
  return days;
};

const RamadanPage = () => {
  const { t } = useTranslation();
  const [days] = useState(getRamadanDays);
  const [logs, setLogs] = useState<Record<string, DayLog>>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  });
  const [selectedDay, setSelectedDay] = useState(0);
  const [quranGoal, setQuranGoal] = useState(() => {
    return parseInt(localStorage.getItem(QURAN_GOAL_KEY) || "20", 10);
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(QURAN_GOAL_KEY, String(quranGoal));
  }, [quranGoal]);

  const currentDayInfo = days[selectedDay];
  const currentLog: DayLog = logs[currentDayInfo.date] || {
    date: currentDayInfo.date,
    fasted: false,
    suhoorDone: false,
    iftarDone: false,
    quranPages: 0,
    taraweeh: false,
  };

  const updateLog = (updates: Partial<DayLog>) => {
    setLogs((prev) => ({
      ...prev,
      [currentDayInfo.date]: { ...currentLog, date: currentDayInfo.date, ...updates },
    }));
  };

  const totalFasted = Object.values(logs).filter((l) => l.fasted).length;
  const totalQuranPages = Object.values(logs).reduce((s, l) => s + (l.quranPages || 0), 0);
  const totalTaraweeh = Object.values(logs).filter((l) => l.taraweeh).length;
  const quranProgress = Math.min((totalQuranPages / (quranGoal * 30)) * 100, 100);

  const resetAll = () => {
    setLogs({});
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero py-16 text-center text-primary-foreground">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-4">
          <Moon className="w-12 h-12 mx-auto mb-4 opacity-80" />
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">{t("ramadan.title")}</h1>
          <p className="text-primary-foreground/80 max-w-lg mx-auto">{t("ramadan.subtitle")}</p>
        </motion.div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: t("ramadan.daysFasted"), value: `${totalFasted}/30`, icon: <Check className="w-5 h-5" /> },
              { label: t("ramadan.quranPages"), value: totalQuranPages, icon: <BookOpen className="w-5 h-5" /> },
              { label: t("ramadan.taraweehNights"), value: `${totalTaraweeh}/30`, icon: <Moon className="w-5 h-5" /> },
              { label: t("ramadan.quranGoal"), value: `${quranGoal} ${t("ramadan.pagesPerDay")}`, icon: <Target className="w-5 h-5" /> },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="islamic-card p-4 text-center"
              >
                <div className="flex justify-center text-accent mb-2">{stat.icon}</div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Quran Reading Progress */}
          <div className="islamic-card p-5 mb-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-foreground flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent" />
                {t("ramadan.quranProgress")}
              </h3>
              <div className="flex items-center gap-2">
                <label className="text-xs text-muted-foreground">{t("ramadan.dailyGoal")}:</label>
                <select
                  value={quranGoal}
                  onChange={(e) => setQuranGoal(Number(e.target.value))}
                  className="text-xs border border-border rounded-md px-2 py-1 bg-background text-foreground"
                >
                  {[5, 10, 15, 20, 25, 30].map((v) => (
                    <option key={v} value={v}>{v} {t("ramadan.pages")}</option>
                  ))}
                </select>
              </div>
            </div>
            <Progress value={quranProgress} className="h-3 mb-2" />
            <p className="text-xs text-muted-foreground text-end">
              {totalQuranPages} / {quranGoal * 30} {t("ramadan.pages")}
            </p>
          </div>

          {/* Day Selector */}
          <div className="islamic-card p-5 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-foreground flex items-center gap-2">
                <Calendar className="w-5 h-5 text-accent" />
                {t("ramadan.dayLog")}
              </h3>
              <button onClick={resetAll} className="text-xs text-destructive flex items-center gap-1 hover:underline">
                <RotateCcw className="w-3 h-3" /> {t("ramadan.resetAll")}
              </button>
            </div>

            {/* Day grid */}
            <div className="grid grid-cols-10 gap-1.5 mb-6">
              {days.map((d, i) => {
                const log = logs[d.date];
                const isFasted = log?.fasted;
                return (
                  <button
                    key={d.day}
                    onClick={() => setSelectedDay(i)}
                    className={`w-full aspect-square rounded-lg text-xs font-bold transition-all ${
                      selectedDay === i
                        ? "ring-2 ring-accent bg-accent text-accent-foreground scale-110"
                        : isFasted
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {d.day}
                  </button>
                );
              })}
            </div>

            {/* Day Details */}
            <motion.div
              key={selectedDay}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-muted/30 rounded-xl p-5 space-y-4"
            >
              <h4 className="font-display font-bold text-foreground text-lg">
                {t("ramadan.day")} {currentDayInfo.day}
              </h4>

              <div className="grid grid-cols-2 gap-3">
                {/* Fasted */}
                <button
                  onClick={() => updateLog({ fasted: !currentLog.fasted })}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                    currentLog.fasted
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {currentLog.fasted ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 rounded border border-current" />}
                  <span className="text-sm font-medium">{t("ramadan.fasted")}</span>
                </button>

                {/* Suhoor */}
                <button
                  onClick={() => updateLog({ suhoorDone: !currentLog.suhoorDone })}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                    currentLog.suhoorDone
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {currentLog.suhoorDone ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 rounded border border-current" />}
                  <span className="text-sm font-medium">{t("ramadan.suhoor")}</span>
                </button>

                {/* Iftar */}
                <button
                  onClick={() => updateLog({ iftarDone: !currentLog.iftarDone })}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                    currentLog.iftarDone
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {currentLog.iftarDone ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 rounded border border-current" />}
                  <span className="text-sm font-medium">{t("ramadan.iftar")}</span>
                </button>

                {/* Taraweeh */}
                <button
                  onClick={() => updateLog({ taraweeh: !currentLog.taraweeh })}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                    currentLog.taraweeh
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-background border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {currentLog.taraweeh ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 rounded border border-current" />}
                  <span className="text-sm font-medium">{t("ramadan.taraweeh")}</span>
                </button>
              </div>

              {/* Quran Pages */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-accent" />
                  {t("ramadan.quranPagesToday")}
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateLog({ quranPages: Math.max(0, currentLog.quranPages - 1) })}
                    className="w-9 h-9 rounded-lg bg-muted text-foreground font-bold hover:bg-muted/80 transition-colors"
                  >
                    −
                  </button>
                  <span className="text-2xl font-bold text-foreground w-12 text-center">{currentLog.quranPages}</span>
                  <button
                    onClick={() => updateLog({ quranPages: currentLog.quranPages + 1 })}
                    className="w-9 h-9 rounded-lg bg-accent text-accent-foreground font-bold hover:opacity-90 transition-opacity"
                  >
                    +
                  </button>
                  <span className="text-xs text-muted-foreground">/ {quranGoal} {t("ramadan.pages")}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Suhoor & Iftar Tips */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="islamic-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sun className="w-5 h-5 text-accent" />
                <h3 className="font-display font-bold text-foreground">{t("ramadan.suhoorTips")}</h3>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• {t("ramadan.tip1")}</li>
                <li>• {t("ramadan.tip2")}</li>
                <li>• {t("ramadan.tip3")}</li>
              </ul>
            </div>
            <div className="islamic-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Moon className="w-5 h-5 text-accent" />
                <h3 className="font-display font-bold text-foreground">{t("ramadan.iftarTips")}</h3>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• {t("ramadan.tip4")}</li>
                <li>• {t("ramadan.tip5")}</li>
                <li>• {t("ramadan.tip6")}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default RamadanPage;
