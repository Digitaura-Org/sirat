import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Heart,
  History,
  Loader2,
  Moon,
  Pause,
  Play,
  Radio,
  Search,
  Square,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import { Slider } from "@/components/ui/slider";
import { useRadio } from "@/contexts/RadioContext";
import {
  FALLBACK_STATIONS,
  RadioCategory,
  RadioStation,
  fetchRadioStations,
  stationLabel,
} from "@/lib/radioApi";

type Filter = "all" | "favorites" | RadioCategory;

const FILTERS: Filter[] = ["all", "favorites", "featured", "reciters", "tafsir", "adhkar", "translations"];
const SLEEP_OPTIONS = [15, 30, 60, 90];

function useCountdown(target: number | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!target) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target]);
  if (!target) return null;
  const left = Math.max(0, target - now);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${m}:${String(s).padStart(2, "0")}`;
}

const StationRow = ({
  station,
  index,
}: {
  station: RadioStation;
  index: number;
}) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const { station: current, status, play, toggle, toggleFavorite, isFavorite, isUnavailable } = useRadio();
  const active = current?.id === station.id;
  const unavailable = isUnavailable(station.id) && !(active && status === "playing");
  const playing = active && status === "playing";
  const fav = isFavorite(station.id);

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.015, 0.3) }}
      className={`group flex items-center gap-3 rounded-xl border p-2.5 transition-colors ${
        active ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-primary/30"
      }`}
    >
      <button
        type="button"
        onClick={() => (active ? toggle() : play(station))}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
          active ? "bg-primary text-primary-foreground" : "bg-muted text-primary group-hover:bg-primary group-hover:text-primary-foreground"
        }`}
        aria-label={playing ? t("radio.pause") : t("radio.play")}
      >
        {active && status === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : playing ? (
          <span className="eq-bars" aria-hidden><span /><span /><span /></span>
        ) : (
          <Play className="h-4 w-4 fill-current ms-0.5" />
        )}
      </button>
      <button
        type="button"
        onClick={() => (active ? toggle() : play(station))}
        className="min-w-0 flex-1 text-start"
      >
        <span
          className={`block truncate font-semibold text-foreground ${isArabic ? "font-arabic text-base" : "text-sm"}`}
          dir={isArabic ? "rtl" : undefined}
        >
          {stationLabel(station, !!isArabic)}
        </span>
        {unavailable && (
          <span className="mt-0.5 inline-flex items-center gap-1 rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
            <AlertCircle className="h-3 w-3" /> {t("radio.unavailable")}
          </span>
        )}
        <span className="block truncate text-xs text-muted-foreground">
          {t(`radio.categories.${station.category}`)}
        </span>
      </button>
      <button
        type="button"
        onClick={() => toggleFavorite(station.id)}
        className={`rounded-full p-2 transition-colors ${
          fav ? "text-rose-500" : "text-muted-foreground/60 hover:text-rose-500"
        }`}
        aria-pressed={fav}
        aria-label={fav ? t("radio.removeFavorite") : t("radio.addFavorite")}
      >
        <Heart className={`h-4 w-4 ${fav ? "fill-current" : ""}`} />
      </button>
    </motion.li>
  );
};

const RadioPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const radio = useRadio();
  const { station, status, volume, muted, recent, sleepAt, favorites } = radio;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const sleepLeft = useCountdown(sleepAt);

  const { data: stations = FALLBACK_STATIONS, isLoading, isError } = useQuery({
    queryKey: ["radio-stations"],
    queryFn: fetchRadioStations,
    staleTime: 1000 * 60 * 60 * 12,
    retry: 1,
  });

  const featured = useMemo(() => stations.filter((s) => s.category === "featured"), [stations]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: stations.length, favorites: favorites.length };
    for (const s of stations) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [stations, favorites]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stations.filter((s) => {
      if (filter === "favorites" && !favorites.includes(s.id)) return false;
      if (filter !== "all" && filter !== "favorites" && s.category !== filter) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.nameAr.includes(query.trim());
    });
  }, [stations, filter, query, favorites]);

  const current = station ?? featured[0] ?? stations[0];
  const playing = !!station && status === "playing";
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <Layout>
      <section className="container mx-auto px-4 pt-6 pb-10">
        {/* Now playing hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-night relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-8"
        >
          <div className="islamic-geo-pattern pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-5 md:flex-1">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center sm:h-28 sm:w-28">
                <span
                  className={`absolute inset-0 rounded-full border border-lantern/40 ${playing ? "animate-ping [animation-duration:2.5s]" : ""}`}
                  aria-hidden
                />
                <span className="absolute inset-2 rounded-full bg-white/10 ring-1 ring-white/20" aria-hidden />
                <button
                  type="button"
                  onClick={() => (station ? radio.toggle() : current && radio.play(current))}
                  className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-emerald shadow-lg transition-transform hover:scale-105 active:scale-95 sm:h-20 sm:w-20"
                  aria-label={playing ? t("radio.pause") : t("radio.play")}
                >
                  {status === "loading" ? (
                    <Loader2 className="h-8 w-8 animate-spin" />
                  ) : playing ? (
                    <Pause className="h-8 w-8 fill-current" />
                  ) : (
                    <Play className="h-8 w-8 fill-current ms-1" />
                  )}
                </button>
              </div>
              <div className="min-w-0">
                <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-lantern">
                  <Radio className="h-3.5 w-3.5" />
                  {t("radio.title")}
                  {playing && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/90 px-2 py-0.5 text-[10px] tracking-wider text-white">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                      {t("radio.live")}
                    </span>
                  )}
                </p>
                <h1
                  className={`truncate text-2xl font-bold sm:text-3xl ${isArabic ? "font-arabic" : "font-display"}`}
                  dir={isArabic ? "rtl" : undefined}
                >
                  {current ? stationLabel(current, !!isArabic) : t("radio.title")}
                </h1>
                <p className="mt-1 text-sm text-white/70">
                  {status === "error"
                    ? t("radio.streamError")
                    : station
                      ? t(`radio.categories.${station.category}`)
                      : t("radio.subtitle")}
                </p>
                {status === "error" && (
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-amber-200">
                    <span className="inline-flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" /> {t("radio.tryAnother")}
                    </span>
                    {station && (
                      <button
                        type="button"
                        onClick={() => radio.play(station)}
                        className="rounded-full bg-white/15 px-3 py-1 font-semibold text-white hover:bg-white/25"
                      >
                        {t("radio.retry")}
                      </button>
                    )}
                  </p>
                )}
                {status === "loading" && <p className="mt-2 text-xs text-white/70">{t("radio.connecting")}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-4 md:w-80">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={radio.toggleMute}
                  className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                  aria-label={muted ? t("radio.unmute") : t("radio.mute")}
                >
                  <VolumeIcon className="h-5 w-5" />
                </button>
                <Slider
                  value={[muted ? 0 : Math.round(volume * 100)]}
                  max={100}
                  step={1}
                  onValueChange={([v]) => radio.setVolume(v / 100)}
                  className="flex-1 [&_[role=slider]]:border-white [&_[role=slider]]:bg-white [&>span:first-child]:bg-white/20 [&>span:first-child>span]:bg-lantern"
                  aria-label={t("radio.volume")}
                />
                {station && (
                  <>
                    <button
                      type="button"
                      onClick={() => radio.toggleFavorite(station.id)}
                      className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                      aria-label={radio.isFavorite(station.id) ? t("radio.removeFavorite") : t("radio.addFavorite")}
                    >
                      <Heart className={`h-5 w-5 ${radio.isFavorite(station.id) ? "fill-rose-400 text-rose-400" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={radio.stop}
                      className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                      aria-label={t("radio.stop")}
                    >
                      <Square className="h-4 w-4 fill-current" />
                    </button>
                  </>
                )}
              </div>
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-white/70">
                  <Moon className="h-3.5 w-3.5" />
                  {t("radio.sleepTimer")}
                  {sleepLeft && <span className="ms-auto font-mono tabular-nums text-lantern">{sleepLeft}</span>}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SLEEP_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      disabled={!station}
                      onClick={() => radio.setSleepTimer(m)}
                      className="rounded-full border border-white/20 px-3 py-1 text-xs font-medium text-white/85 transition-colors hover:bg-white/15 disabled:opacity-40"
                    >
                      {t("radio.minutes", { count: m })}
                    </button>
                  ))}
                  {sleepAt && (
                    <button
                      type="button"
                      onClick={() => radio.setSleepTimer(null)}
                      className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white"
                    >
                      {t("radio.cancelTimer")}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Featured */}
        <div className="mt-8">
          <h2 className="mb-3 font-display text-xl font-bold text-foreground">{t("radio.featured")}</h2>
          <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {featured.map((s, i) => {
              const active = station?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => (active ? radio.toggle() : radio.play(s))}
                  className={`relative flex w-40 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl p-4 text-start text-white shadow-soft transition-transform hover:-translate-y-0.5 ${
                    ["bg-emerald", "bg-[hsl(205_45%_22%)]", "bg-[hsl(32_60%_36%)]", "bg-[hsl(172_40%_28%)]", "bg-[hsl(260_25%_32%)]", "bg-[hsl(190_45%_26%)]"][i % 6]
                  } ${active ? "ring-2 ring-accent ring-offset-2 ring-offset-background" : ""}`}
                  style={{ minHeight: "7.5rem" }}
                >
                  <span className="islamic-geo-pattern absolute inset-0 opacity-70" aria-hidden />
                  <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                    {active && status === "playing" ? (
                      <span className="eq-bars" aria-hidden><span /><span /><span /></span>
                    ) : (
                      <Play className="h-4 w-4 fill-current ms-0.5" />
                    )}
                  </span>
                  <span
                    className={`relative mt-3 line-clamp-2 font-semibold leading-snug ${isArabic ? "font-arabic text-base" : "text-sm"}`}
                    dir={isArabic ? "rtl" : undefined}
                  >
                    {stationLabel(s, !!isArabic)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent */}
        {recent.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <History className="h-4 w-4" /> {t("radio.recent")}
            </h2>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
              {recent.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => radio.play(s)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                    station?.id === s.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/40"
                  } ${isArabic ? "font-arabic" : ""}`}
                >
                  {stationLabel(s, !!isArabic)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* All stations */}
        <div className="mt-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-bold text-foreground">
              {t("radio.allStations")}
              <span className="ms-2 align-middle text-sm font-normal text-muted-foreground">({filtered.length})</span>
            </h2>
            <label className="relative block sm:w-72">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("radio.searchPlaceholder")}
                className="h-10 w-full rounded-xl border border-input bg-card ps-9 pe-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-ring/40"
              />
            </label>
          </div>

          <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  filter === f
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "favorites" && <Heart className="h-3.5 w-3.5" />}
                {f === "all" || f === "favorites" ? t(`radio.filters.${f}`) : t(`radio.categories.${f}`)}
                <span className={`text-xs ${filter === f ? "opacity-80" : "opacity-60"}`}>{counts[f] ?? 0}</span>
              </button>
            ))}
          </div>

          {isLoading ? (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <li key={i} className="h-[3.75rem] animate-pulse rounded-xl bg-muted" />
              ))}
            </ul>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
              {filter === "favorites" ? t("radio.noFavorites") : t("radio.noResults")}
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s, i) => (
                <StationRow key={s.id} station={s} index={i} />
              ))}
            </ul>
          )}
          {isError && (
            <p className="mt-4 text-center text-xs text-muted-foreground">{t("radio.offlineList")}</p>
          )}
          <p className="mt-6 text-center text-xs text-muted-foreground">{t("radio.credit")}</p>
        </div>
      </section>
    </Layout>
  );
};

export default RadioPage;
