import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Plus, Minus, History, Trash2, Target } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { useContent } from "@/hooks/useContent";
import { hapticFeedback, likelyHasVibrator, unlockHaptics } from "@/lib/haptics";

interface DhikrPreset {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  defaultTarget: number;
}

const presets: DhikrPreset[] = [
  { id: "subhanallah", arabic: "سُبْحَانَ اللَّهِ", transliteration: "SubhanAllah", translation: "Glory be to Allah", defaultTarget: 33 },
  { id: "alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", transliteration: "Alhamdulillah", translation: "All praise is due to Allah", defaultTarget: 33 },
  { id: "allahuakbar", arabic: "اللَّهُ أَكْبَرُ", transliteration: "Allahu Akbar", translation: "Allah is the Greatest", defaultTarget: 34 },
  { id: "lailaha", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", transliteration: "La ilaha illallah", translation: "There is no god but Allah", defaultTarget: 100 },
  { id: "astaghfirullah", arabic: "أَسْتَغْفِرُ اللَّهَ", transliteration: "Astaghfirullah", translation: "I seek forgiveness from Allah", defaultTarget: 100 },
  { id: "subhanallahwabihamdihi", arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", transliteration: "SubhanAllahi wa bihamdihi", translation: "Glory and praise be to Allah", defaultTarget: 100 },
  { id: "hawqala", arabic: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", transliteration: "La hawla wa la quwwata illa billah", translation: "There is no power nor strength except with Allah", defaultTarget: 33 },
  { id: "salawat", arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّد", transliteration: "Allahumma salli 'ala Muhammad", translation: "O Allah, send blessings upon Muhammad", defaultTarget: 100 },
];

interface HistoryEntry {
  dhikrId: string;
  count: number;
  target: number;
  date: string;
}

const HISTORY_KEY = "sirat-tasbih-history";
const TARGETS_KEY = "sirat-tasbih-targets";
const VIBRATE_KEY = "sirat-tasbih-vibrate";
const CURRENT_KEY = "sirat-tasbih-current";

function readCurrent(): { presetId: string; count: number } | null {
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    return typeof v?.presetId === "string" && Number.isInteger(v?.count) && v.count >= 0 ? v : null;
  } catch {
    return null;
  }
}

const TasbihPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const { data: loadedPresets = presets } = useContent<DhikrPreset>("tasbihPresets", presets);
  // The count in progress survives a reload.
  const [selectedPreset, setSelectedPreset] = useState(
    () => presets.find((p) => p.id === readCurrent()?.presetId) ?? presets[0]
  );
  const [count, setCount] = useState(() => readCurrent()?.count ?? 0);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENT_KEY, JSON.stringify({ presetId: selectedPreset.id, count }));
    } catch {
      /* ignore */
    }
  }, [selectedPreset.id, count]);

  const presetLabel = (id: string, fallback?: string) =>
    t(`tasbih.presets.${id}.label`, { defaultValue: fallback || id });
  const presetTranslation = (id: string, fallback?: string) =>
    t(`tasbih.presets.${id}.translation`, { defaultValue: fallback || "" });

  useEffect(() => {
    if (!loadedPresets.length) return;
    const match = loadedPresets.find((p) => p.id === selectedPreset.id);
    if (!match) {
      setSelectedPreset(loadedPresets[0]);
      setCount(0);
    } else if (match !== selectedPreset) {
      setSelectedPreset(match);
    }
  }, [loadedPresets, selectedPreset]);
  const [targets, setTargets] = useState<Record<string, number>>({});
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [vibrate, setVibrate] = useState(() => {
    try {
      const saved = localStorage.getItem(VIBRATE_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const hasVibrator = likelyHasVibrator();

  useEffect(() => {
    try {
      const savedTargets = localStorage.getItem(TARGETS_KEY);
      if (savedTargets) setTargets(JSON.parse(savedTargets));
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(VIBRATE_KEY, String(vibrate));
    } catch {
      /* ignore */
    }
  }, [vibrate]);

  const target = targets[selectedPreset.id] || selectedPreset.defaultTarget;

  const saveSession = useCallback(() => {
    if (count === 0) return;
    const entry: HistoryEntry = {
      dhikrId: selectedPreset.id,
      count,
      target,
      date: new Date().toISOString(),
    };
    const newHistory = [entry, ...history].slice(0, 50);
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  }, [count, selectedPreset.id, target, history]);

  const tap = () => {
    if (count >= target) return;
    void unlockHaptics();
    const next = count + 1;
    setCount(next);
    const reached = next === target;
    hapticFeedback(vibrate, reached ? "complete" : "tap");
    if (reached) {
      const entry: HistoryEntry = {
        dhikrId: selectedPreset.id,
        count: next,
        target,
        date: new Date().toISOString(),
      };
      const newHistory = [entry, ...history].slice(0, 50);
      setHistory(newHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    }
  };

  const reset = () => {
    if (count > 0 && count < target) saveSession();
    setCount(0);
  };

  const selectPreset = (preset: DhikrPreset) => {
    if (count > 0 && count < target) saveSession();
    setSelectedPreset(preset);
    setCount(0);
  };

  const adjustTarget = (delta: number) => {
    const newTarget = Math.max(1, target + delta);
    const newTargets = { ...targets, [selectedPreset.id]: newTarget };
    setTargets(newTargets);
    localStorage.setItem(TARGETS_KEY, JSON.stringify(newTargets));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const progressPct = target > 0 ? (count / target) * 100 : 0;
  const presetForId = (id: string) => loadedPresets.find((p) => p.id === id);

  return (
    <Layout>
      <section className="py-8 md:py-16 islamic-pattern min-h-screen">
        <div className="container mx-auto px-3 md:px-4">
          <IslamicHeader
            title={t("tasbih.title")}
            subtitle={t("tasbih.subtitle")}
            arabicText={isArabic ? t("tasbih.headerVerse") : undefined}
            className="mb-8"
          />

          <div className="max-w-lg mx-auto">
            {/* Dhikr Selector */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
              {loadedPresets.map((p) => (
                <button
                  key={p.id}
                  onClick={() => selectPreset(p)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all shrink-0 ${
                    selectedPreset.id === p.id
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {presetLabel(p.id, isArabic ? p.arabic : p.transliteration)}
                </button>
              ))}
            </div>

            {/* Main Counter */}
            <motion.div layout className="islamic-card p-6 md:p-8 text-center mb-6">
              {isArabic ? (
                <p className="font-arabic text-3xl md:text-4xl leading-relaxed text-foreground mb-6" dir="rtl" lang="ar">
                  {selectedPreset.arabic}
                </p>
              ) : (
                <>
                  <p className="text-xl md:text-2xl font-medium text-foreground mb-2">
                    {presetLabel(selectedPreset.id, selectedPreset.transliteration)}
                  </p>
                  <p className="text-xs text-muted-foreground mb-6">
                    {presetTranslation(selectedPreset.id, selectedPreset.translation)}
                  </p>
                </>
              )}

              {/* Circular Progress */}
              <div className="relative w-48 h-48 md:w-56 md:h-56 mx-auto mb-6">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                  <circle
                    cx="60" cy="60" r="52"
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - progressPct / 100)}`}
                    className="transition-all duration-200"
                  />
                </svg>
                <button
                  onClick={tap}
                  className="absolute inset-0 flex flex-col items-center justify-center group"
                  disabled={count >= target}
                >
                  <span className="font-display text-5xl md:text-6xl font-bold text-foreground group-active:scale-90 transition-transform">
                    {count}
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">/ {target}</span>
                </button>
              </div>

              {count >= target && (
                <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-primary font-semibold mb-4">
                  ✨ {t("tasbih.targetReached")} ✨
                </motion.p>
              )}

              {/* Controls */}
              <div className="flex items-center justify-center gap-3">
                <button onClick={reset} className="p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all" title={t("tasbih.reset")}>
                  <RotateCcw className="w-5 h-5" />
                </button>
                <button
                  onClick={tap}
                  disabled={count >= target}
                  className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-50"
                >
                  {t("tasbih.tap")}
                </button>
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`p-3 rounded-xl transition-all ${showHistory ? "bg-primary/15 text-primary" : "bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground"}`}
                  title={t("tasbih.history")}
                >
                  <History className="w-5 h-5" />
                </button>
              </div>
            </motion.div>

            {/* Target Adjuster */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">{t("tasbih.target")}:</span>
              <button onClick={() => adjustTarget(-10)} className="w-8 h-8 rounded-lg bg-muted hover:bg-muted/80 flex items-center justify-center text-foreground transition-all">
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-foreground w-12 text-center">{target}</span>
              <button onClick={() => adjustTarget(10)} className="w-8 h-8 rounded-lg bg-muted hover:bg-muted/80 flex items-center justify-center text-foreground transition-all">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Haptic / sound feedback */}
            <div className="flex flex-col items-center justify-center gap-1 mb-8">
              <label className="text-sm text-muted-foreground flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={vibrate}
                  onChange={(e) => {
                    const on = e.target.checked;
                    setVibrate(on);
                    if (on) {
                      void unlockHaptics();
                      hapticFeedback(true, "tap");
                    }
                  }}
                  className="rounded"
                />
                {hasVibrator ? t("tasbih.vibration") : t("tasbih.soundFeedback")}
              </label>
              {!hasVibrator && (
                <p className="text-[11px] text-muted-foreground/80 text-center max-w-xs">
                  {t("tasbih.vibrationUnavailable")}
                </p>
              )}
            </div>

            {/* History */}
            <AnimatePresence>
              {showHistory && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-lg font-bold text-foreground flex items-center gap-2">
                      <History className="w-5 h-5 text-primary" />
                      {t("tasbih.history")}
                    </h3>
                    {history.length > 0 && (
                      <button onClick={clearHistory} className="text-xs text-destructive hover:text-destructive/80 flex items-center gap-1">
                        <Trash2 className="w-3 h-3" /> {t("tasbih.clearHistory")}
                      </button>
                    )}
                  </div>
                  {history.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">{t("tasbih.noHistory")}</p>
                  ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {history.map((entry, i) => {
                        const preset = presetForId(entry.dhikrId);
                        return (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className="flex items-center justify-between p-3 rounded-xl bg-card border border-border"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground">
                                {presetLabel(entry.dhikrId, isArabic ? preset?.arabic : preset?.transliteration)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(entry.date).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <span className={`text-sm font-bold ${entry.count >= entry.target ? "text-primary" : "text-muted-foreground"}`}>
                                {entry.count}/{entry.target}
                              </span>
                              {entry.count >= entry.target && <span className="text-xs text-primary block">✓</span>}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default TasbihPage;
