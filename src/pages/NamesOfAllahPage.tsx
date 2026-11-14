import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, ChevronRight, Circle, Loader2, Search, Shuffle, Volume2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import { useArabicSpeech } from "@/hooks/useArabicSpeech";

interface DivineName {
  number: number;
  name: string;
  transliteration: string;
  en: { meaning: string };
}

const STORAGE_KEY = "sirat-names-memorized";

async function fetchNames(): Promise<DivineName[]> {
  const res = await fetch("https://api.aladhan.com/v1/asmaAlHusna");
  if (!res.ok) throw new Error("names");
  const data = await res.json();
  return data.data as DivineName[];
}

/** Strip harakat so search matches with or without diacritics. */
const bare = (s: string) => s.replace(/[ً-ٰٟۖ-ۭ]/g, "");

type Filter = "all" | "learning" | "memorized";

const NamesOfAllahPage = () => {
  const { t } = useTranslation();
  const { speak, speakingId } = useArabicSpeech();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<number | null>(null);
  const [memorized, setMemorized] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memorized));
    } catch {
      /* storage unavailable */
    }
  }, [memorized]);

  const { data: names = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["asma-al-husna"],
    queryFn: fetchNames,
    staleTime: Infinity,
  });

  const todayName = useMemo(() => {
    if (!names.length) return null;
    const day = Math.floor(Date.now() / 86_400_000);
    return names[day % names.length];
  }, [names]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return names.filter((n) => {
      if (filter === "memorized" && !memorized.includes(n.number)) return false;
      if (filter === "learning" && memorized.includes(n.number)) return false;
      if (!q) return true;
      return (
        String(n.number) === q ||
        n.transliteration.toLowerCase().includes(q) ||
        n.en.meaning.toLowerCase().includes(q) ||
        bare(n.name).includes(bare(query.trim()))
      );
    });
  }, [names, query, filter, memorized]);

  const toggleMemorized = (num: number) =>
    setMemorized((prev) => (prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num]));

  const current = selected != null ? names.find((n) => n.number === selected) ?? null : null;
  const step = (dir: 1 | -1) => {
    if (selected == null) return;
    const next = ((selected - 1 + dir + names.length) % names.length) + 1;
    setSelected(next);
  };

  useEffect(() => {
    if (selected == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      const rtl = document.documentElement.dir === "rtl";
      if (e.key === "ArrowRight") step(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pct = names.length ? (memorized.length / names.length) * 100 : 0;

  return (
    <Layout>
      <section className="container mx-auto px-4 py-8">
        <IslamicHeader
          compact
          title={t("names.title")}
          subtitle={t("names.subtitle")}
          arabicText="وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا"
          className="mb-8"
        />

        {todayName && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelected(todayName.number)}
            className="gradient-night relative mx-auto mb-8 flex w-full max-w-3xl flex-col items-center gap-2 overflow-hidden rounded-[2rem] p-6 text-center text-white shadow-xl sm:flex-row sm:gap-6 sm:text-start"
          >
            <span className="islamic-geo-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden />
            <span className="relative font-arabic text-5xl leading-tight text-lantern sm:text-6xl" lang="ar" dir="rtl">
              {todayName.name}
            </span>
            <span className="relative">
              <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-white/60">{t("names.nameOfDay")}</span>
              <span className="block font-display text-2xl font-bold">{todayName.transliteration}</span>
              <span className="block text-white/80">{todayName.en.meaning}</span>
            </span>
          </motion.button>
        )}

        <div className="mx-auto mb-5 flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("names.searchPlaceholder")}
              className="h-11 w-full rounded-xl border border-input bg-card ps-9 pe-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
            />
          </label>
          <div className="flex gap-1.5 rounded-xl bg-muted p-1">
            {(["all", "learning", "memorized"] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t(`names.filters.${f}`)}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!names.length}
            onClick={() => setSelected(Math.floor(Math.random() * names.length) + 1)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:border-primary/40"
          >
            <Shuffle className="h-4 w-4 text-accent" /> {t("names.random")}
          </button>
        </div>

        <div className="mx-auto mb-6 max-w-5xl">
          <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
            <span>{t("names.memorizedProgress")}</span>
            <span className="tabular-nums">{memorized.length} / {names.length || 99}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-accent" animate={{ width: `${pct}%` }} />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-2xl border border-dashed p-8 text-center text-muted-foreground">
            <p className="mb-3">{t("names.loadError")}</p>
            <button type="button" onClick={() => refetch()} className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
              {t("names.retry")}
            </button>
          </div>
        ) : (
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((n, i) => {
              const done = memorized.includes(n.number);
              return (
                <motion.li
                  key={n.number}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.01, 0.3) }}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(n.number)}
                    className={`islamic-card hover-lift group relative flex h-full w-full flex-col items-center px-3 pb-4 pt-6 text-center ${
                      done ? "border-primary/40" : ""
                    }`}
                  >
                    <span className="absolute start-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-semibold tabular-nums text-muted-foreground">
                      {n.number}
                    </span>
                    {done && <CheckCircle2 className="absolute end-2.5 top-2.5 h-4 w-4 text-primary" />}
                    <span className="font-arabic text-3xl leading-[1.6] text-primary" lang="ar" dir="rtl">
                      {n.name}
                    </span>
                    <span className="mt-1 text-sm font-semibold text-foreground">{n.transliteration}</span>
                    <span className="text-xs text-muted-foreground">{n.en.meaning}</span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        )}
        {!isLoading && !isError && filtered.length === 0 && (
          <p className="py-12 text-center text-muted-foreground">{t("names.noResults")}</p>
        )}
      </section>

      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-end justify-center bg-foreground/50 p-3 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={current.transliteration}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="gradient-night relative w-full max-w-md overflow-hidden rounded-[2rem] p-6 pb-5 text-center text-white shadow-2xl"
            >
              <span className="islamic-geo-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute end-4 top-4 rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
                aria-label={t("names.close")}
              >
                <X className="h-5 w-5" />
              </button>
              <p className="relative text-xs font-semibold tracking-widest text-white/60 tabular-nums">
                {current.number} / {names.length}
              </p>
              <p className="relative my-4 font-arabic text-7xl leading-[1.5] text-lantern" lang="ar" dir="rtl">
                {current.name}
              </p>
              <p className="relative font-display text-2xl font-bold">{current.transliteration}</p>
              <p className="relative mt-1 text-white/80">{current.en.meaning}</p>

              <div className="relative mt-6 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="rounded-full border border-white/20 p-2.5 hover:bg-white/10"
                  aria-label={t("names.previous")}
                >
                  <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => speak(current.name, `name-${current.number}`)}
                  className={`rounded-full border border-white/20 p-2.5 hover:bg-white/10 ${speakingId === `name-${current.number}` ? "bg-white/15" : ""}`}
                  aria-label={t("names.listen")}
                >
                  <Volume2 className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleMemorized(current.number)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                    memorized.includes(current.number) ? "bg-white text-emerald" : "border border-white/20 hover:bg-white/10"
                  }`}
                >
                  {memorized.includes(current.number) ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {memorized.includes(current.number) ? t("names.memorized") : t("names.markMemorized")}
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="rounded-full border border-white/20 p-2.5 hover:bg-white/10"
                  aria-label={t("names.next")}
                >
                  <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
};

export default NamesOfAllahPage;
