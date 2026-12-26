import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Eye, EyeOff, Loader2, Pause, Play, Repeat, Square, Type } from "lucide-react";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import SurahSelector from "@/components/SurahSelector";
import ReciterSelector from "@/components/ReciterSelector";
import { Progress } from "@/components/ui/progress";
import { fetchSurah, type SurahData } from "@/lib/quranApi";
import { resolveAudioSrc } from "@/lib/offlineQuran";
import { announcePlayback, onOtherPlayback } from "@/lib/mediaBus";
import { firstLetters, setRange, toggleAyah, useHifz } from "@/lib/hifz";

type TextMode = "full" | "cue" | "hidden";
const AYAH_REPEATS = [1, 3, 5, 10, 20];
const RANGE_REPEATS = [1, 3, 5, 0]; // 0 = until stopped

const STATE_KEY = "sirat-hifz-session";

interface Session {
  surah: number;
  reciter: string;
  from: number;
  to: number;
  ayahRepeat: number;
  rangeRepeat: number;
  textMode: TextMode;
}

function loadSession(): Session {
  const fallback: Session = { surah: 1, reciter: "ar.alafasy", from: 1, to: 7, ayahRepeat: 3, rangeRepeat: 1, textMode: "full" };
  try {
    return { ...fallback, ...(JSON.parse(localStorage.getItem(STATE_KEY) || "{}") as Partial<Session>) };
  } catch {
    return fallback;
  }
}

/** Memorisation: repeat an ayah or a range, hide the text to test yourself, and track memorised ayahs. */
const HifzPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const [session, setSession] = useState<Session>(loadSession);
  const { surah, reciter, from, to, ayahRepeat, rangeRepeat, textMode } = session;
  const [data, setData] = useState<SurahData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [progress, saveProgress] = useHifz();

  // Playback state
  const [playing, setPlaying] = useState(false);
  const [currentAyah, setCurrentAyah] = useState<number | null>(null);
  const [ayahPass, setAyahPass] = useState(1);
  const [rangePass, setRangePass] = useState(1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stateRef = useRef({ ayah: 0, ayahPass: 1, rangePass: 1 });
  // Latest settings for the "ended" handler, so changing repeats mid-session applies at once.
  const cfgRef = useRef(session);
  cfgRef.current = session;

  const update = (patch: Partial<Session>) => {
    setSession((s) => {
      const next = { ...s, ...patch };
      localStorage.setItem(STATE_KEY, JSON.stringify(next));
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetchSurah(surah, reciter)
      .then((d) => {
        if (cancelled) return;
        setData(d);
        // Keep the range inside the new surah.
        setSession((s) => {
          const f = Math.min(s.from, d.numberOfAyahs);
          const tt = Math.min(Math.max(s.to, f), d.numberOfAyahs);
          return f === s.from && tt === s.to ? s : { ...s, from: f, to: tt };
        });
      })
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [surah, reciter]);

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      a.onended = null;
      a.pause();
    }
    audioRef.current = null;
    setPlaying(false);
    setCurrentAyah(null);
  }, []);

  useEffect(() => stop, [stop]);
  useEffect(() => onOtherPlayback("quran", stop), [stop]);
  useEffect(() => {
    stop();
    setRevealed(new Set());
  }, [surah, reciter, from, to, stop]);

  const playAt = useCallback(
    (ayah: number, aPass: number, rPass: number) => {
      if (!data) return;
      const item = data.ayahs.find((x) => x.numberInSurah === ayah);
      if (!item?.audio) return;
      stateRef.current = { ayah, ayahPass: aPass, rangePass: rPass };
      setCurrentAyah(ayah);
      setAyahPass(aPass);
      setRangePass(rPass);
      setPlaying(true);
      const audio = audioRef.current ?? new Audio();
      audioRef.current = audio;
      audio.onended = () => {
        const { ayah: cur, ayahPass: ap, rangePass: rp } = stateRef.current;
        const cfg = cfgRef.current;
        if (ap < cfg.ayahRepeat) return playAt(cur, ap + 1, rp);
        if (cur < cfg.to) return playAt(cur + 1, 1, rp);
        if (cfg.rangeRepeat === 0 || rp < cfg.rangeRepeat) return playAt(cfg.from, 1, rp + 1);
        stop();
      };
      resolveAudioSrc(item.audio).then((src) => {
        if (audioRef.current !== audio) return;
        audio.src = src;
        audio.play().catch(() => setPlaying(false));
      });
    },
    [data, stop],
  );

  const toggle = () => {
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      return;
    }
    announcePlayback("quran");
    if (audioRef.current && currentAyah) {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => undefined);
    } else {
      playAt(from, 1, 1);
    }
  };

  const memorised = useMemo(() => new Set(progress[surah] ?? []), [progress, surah]);
  const rangeAyahs = data ? data.ayahs.filter((a) => a.numberInSurah >= from && a.numberInSurah <= to) : [];
  const rangeDone = rangeAyahs.every((a) => memorised.has(a.numberInSurah));
  const surahPct = data ? Math.round((memorised.size / data.numberOfAyahs) * 100) : 0;

  const totalMemorised = Object.values(progress).reduce((s, list) => s + list.length, 0);
  const ayahOptions = data ? Array.from({ length: data.numberOfAyahs }, (_, i) => i + 1) : [];

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium tabular-nums transition-colors ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"
    }`;
  const selectCls = "h-10 w-full rounded-xl border border-input bg-card px-3 text-sm tabular-nums";

  return (
    <Layout>
      <section className="container mx-auto max-w-3xl px-4 py-5 md:py-10">
        <IslamicHeader title={t("hifz.title")} subtitle={t("hifz.subtitle")} arabicText="وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا" className="mb-5" />

        {/* Overall progress */}
        <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">{t("hifz.totalMemorised")}</p>
            <p className="text-lg font-semibold tabular-nums text-foreground">
              {t("hifz.ayahCount", { count: totalMemorised })}
              <span className="ms-2 text-sm font-normal text-muted-foreground">/ 6236</span>
            </p>
          </div>
          <div className="w-32">
            <Progress value={(totalMemorised / 6236) * 100} className="h-1.5" aria-label={t("hifz.totalMemorised")} />
          </div>
        </div>

        {/* Setup */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <SurahSelector selectedSurah={surah} onSelect={(n) => update({ surah: n, from: 1, to: 1 })} />
          <ReciterSelector selected={reciter} onSelect={(r) => update({ reciter: r })} toolbar />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-medium text-muted-foreground">
              {t("hifz.from")}
              <select className={`${selectCls} mt-1`} value={from} onChange={(e) => {
                const f = Number(e.target.value);
                update({ from: f, to: Math.max(to, f) });
              }}>
                {ayahOptions.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="text-xs font-medium text-muted-foreground">
              {t("hifz.to")}
              <select className={`${selectCls} mt-1`} value={to} onChange={(e) => update({ to: Number(e.target.value) })}>
                {ayahOptions.filter((n) => n >= from).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("hifz.repeatAyah")}</p>
            <div className="flex flex-wrap gap-1.5">
              {AYAH_REPEATS.map((n) => (
                <button key={n} type="button" aria-pressed={ayahRepeat === n} onClick={() => update({ ayahRepeat: n })} className={chip(ayahRepeat === n)}>
                  {n}×
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t("hifz.repeatRange")}</p>
            <div className="flex flex-wrap gap-1.5">
              {RANGE_REPEATS.map((n) => (
                <button key={n} type="button" aria-pressed={rangeRepeat === n} onClick={() => update({ rangeRepeat: n })} className={chip(rangeRepeat === n)}>
                  {n === 0 ? t("hifz.untilStopped") : `${n}×`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Player */}
        <div className="surface-night sticky top-[4.5rem] z-20 mt-4 flex items-center gap-3 rounded-2xl p-3 text-white">
          <button
            type="button"
            onClick={toggle}
            disabled={!data || loading}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lantern text-night disabled:opacity-50"
            aria-label={playing ? t("hifz.pause") : t("hifz.play")}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ms-0.5 h-5 w-5 fill-current" />}
          </button>
          <div className="min-w-0 flex-1 text-sm">
            {currentAyah ? (
              <>
                <p className="font-semibold">{t("hifz.ayahN", { n: currentAyah })}</p>
                <p className="flex items-center gap-1 text-xs text-white/70 tabular-nums">
                  <Repeat className="h-3 w-3" />
                  {t("hifz.passes", { ayah: ayahPass, ayahTotal: ayahRepeat, range: rangePass, rangeTotal: rangeRepeat || "∞" })}
                </p>
              </>
            ) : (
              <p className="text-white/80">{t("hifz.rangeLabel", { from, to })}</p>
            )}
          </div>
          {currentAyah && (
            <button type="button" onClick={stop} className="rounded-full p-2 text-white/80 hover:bg-white/10" aria-label={t("hifz.stop")}>
              <Square className="h-4 w-4 fill-current" />
            </button>
          )}
        </div>

        {/* Text mode */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div role="radiogroup" aria-label={t("hifz.textMode")} className="flex gap-1.5">
            {([
              ["full", Eye, t("hifz.modeFull")],
              ["cue", Type, t("hifz.modeCue")],
              ["hidden", EyeOff, t("hifz.modeHidden")],
            ] as const).map(([mode, Icon, label]) => (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={textMode === mode}
                onClick={() => {
                  update({ textMode: mode });
                  setRevealed(new Set());
                }}
                className={`inline-flex items-center gap-1.5 ${chip(textMode === mode)}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-4 rounded-xl bg-clay-tint p-3 text-sm text-foreground">{t("hifz.loadError")}</p>}

        {/* Ayahs in range */}
        <ol className="mt-3 space-y-2">
          {rangeAyahs.map((a) => {
            const n = a.numberInSurah;
            const isNow = currentAyah === n;
            const done = memorised.has(n);
            const show = textMode === "full" || revealed.has(n);
            return (
              <li key={n} className={`rounded-2xl border p-4 transition-colors ${isNow ? "border-accent/40 bg-clay-tint" : "border-border bg-card"}`}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="star-badge">{n}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        announcePlayback("quran");
                        playAt(n, 1, 1);
                      }}
                      className="rounded-full p-2 text-primary hover:bg-teal-tint"
                      aria-label={t("hifz.playFrom", { n })}
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => saveProgress(toggleAyah(progress, surah, n))}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${
                        done ? "border-primary bg-teal-tint text-primary" : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {done ? t("hifz.memorised") : t("hifz.markMemorised")}
                    </button>
                  </div>
                </div>
                {show ? (
                  <p className="font-display text-2xl leading-[2.1] text-foreground" dir="rtl" lang="ar">{a.text}</p>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealed((r) => new Set(r).add(n))}
                    className="block w-full text-start"
                    aria-label={t("hifz.reveal")}
                  >
                    {textMode === "cue" ? (
                      <span className="block font-display text-2xl leading-[2.1] text-foreground/80" dir="rtl" lang="ar">{firstLetters(a.text)}</span>
                    ) : (
                      <span className="block rounded-xl border border-dashed border-border py-5 text-center text-sm text-muted-foreground">{t("hifz.tapToReveal")}</span>
                    )}
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        {data && rangeAyahs.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">
                {isArabic ? data.name : data.englishName} · {t("hifz.surahProgress", { pct: surahPct })}
              </p>
              <Progress value={surahPct} className="mt-2 h-1.5" />
            </div>
            <button
              type="button"
              onClick={() => saveProgress(setRange(progress, surah, from, to, !rangeDone))}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              {rangeDone ? t("hifz.unmarkRange") : t("hifz.markRange")}
            </button>
          </div>
        )}
      </section>
    </Layout>
  );
};

export default HifzPage;
