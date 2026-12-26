import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, CloudDownload, HardDrive, Loader2, Trash2, WifiOff, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { fetchSurahList, type Surah } from "@/lib/quranApi";
import {
  downloadSurah,
  formatBytes,
  offlineSupported,
  removeAllOffline,
  removeSurah,
  useOfflineIndex,
} from "@/lib/offlineQuran";

interface Props {
  reciter: string;
  translation: string;
  onOpenSurah: (n: number) => void;
}

interface Job {
  surah: number;
  done: number;
  total: number;
}

/** Download surahs (text, translation and optionally recitation) for reading without internet. */
const OfflineQuranView = ({ reciter, translation, onOpenSurah }: Props) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const locale = isArabic ? "ar" : "en";
  const index = useOfflineIndex();
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [withAudio, setWithAudio] = useState(false);
  const [job, setJob] = useState<Job | null>(null);
  const [queue, setQueue] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ used: number; quota: number } | null>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchSurahList().then(setSurahs).catch(() => setSurahs([]));
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((e) => setUsage({ used: e.usage ?? 0, quota: e.quota ?? 0 }))
      .catch(() => undefined);
  }, [index]);

  // Work through the queue one surah at a time.
  useEffect(() => {
    if (job || queue.length === 0) return;
    const next = queue[0];
    const controller = new AbortController();
    abortRef.current = controller;
    setJob({ surah: next, done: 0, total: 1 });
    setError(null);
    downloadSurah({
      surah: next,
      reciter,
      translation,
      withAudio,
      signal: controller.signal,
      onProgress: (done, total) => setJob({ surah: next, done, total }),
    })
      .then(() => setQueue((q) => q.filter((n) => n !== next)))
      .catch((e: unknown) => {
        setQueue([]);
        if ((e as Error)?.name !== "AbortError") setError(t("offline.failed"));
      })
      .finally(() => setJob(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, job]);

  const name = (n: number) => {
    const s = surahs.find((x) => x.number === n);
    if (!s) return `${t("offline.surah")} ${n}`;
    return isArabic ? s.name : s.englishName;
  };

  const downloaded = useMemo(
    () =>
      Object.entries(index)
        .map(([n, d]) => ({ n: Number(n), ...d }))
        .sort((a, b) => a.n - b.n),
    [index],
  );
  const totalBytes = downloaded.reduce((s, d) => s + d.bytes, 0);
  const missing = surahs.map((s) => s.number).filter((n) => !index[n]);

  if (!offlineSupported()) {
    return <p className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">{t("offline.unsupported")}</p>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 md:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-primary">
            <CloudDownload className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-foreground">{t("offline.title")}</h2>
            <p className="text-sm text-muted-foreground">{t("offline.description")}</p>
          </div>
        </div>

        {!online && (
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-clay-tint px-3 py-2 text-sm text-foreground">
            <WifiOff className="h-4 w-4 text-accent" /> {t("offline.youAreOffline")}
          </p>
        )}

        <label className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
          <span>
            <span className="block text-sm font-medium text-foreground">{t("offline.includeAudio")}</span>
            <span className="block text-xs text-muted-foreground">{t("offline.includeAudioHint")}</span>
          </span>
          <Switch checked={withAudio} onCheckedChange={setWithAudio} disabled={!!job} />
        </label>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!online || !!job || missing.length === 0}
            onClick={() => setQueue(missing)}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            <CloudDownload className="h-4 w-4" /> {t("offline.downloadAll")}
          </button>
          {downloaded.length > 0 && (
            <button
              type="button"
              disabled={!!job}
              onClick={() => {
                if (window.confirm(t("offline.confirmRemoveAll"))) removeAllOffline();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:text-destructive disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" /> {t("offline.removeAll")}
            </button>
          )}
        </div>

        {job && (
          <div className="mt-4" aria-live="polite">
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                {name(job.surah)}
                {queue.length > 1 && (
                  <span className="text-xs text-muted-foreground">
                    · {t("offline.remaining", { count: queue.length - 1 })}
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  setQueue([]);
                  abortRef.current?.abort();
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-muted-foreground hover:bg-muted"
              >
                <X className="h-3.5 w-3.5" /> {t("offline.cancel")}
              </button>
            </div>
            <Progress value={(job.done / Math.max(job.total, 1)) * 100} className="h-1.5" />
          </div>
        )}
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

        <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <HardDrive className="h-3.5 w-3.5" />
          {t("offline.storage", {
            count: downloaded.length,
            size: formatBytes(totalBytes, locale),
          })}
          {usage && usage.quota > 0 && <span>· {t("offline.free", { size: formatBytes(usage.quota - usage.used, locale) })}</span>}
        </p>
      </div>

      {/* Surah picker */}
      <div className="rounded-2xl border border-border bg-card">
        <ul className="max-h-[60vh] divide-y divide-border overflow-y-auto">
          {surahs.map((s) => {
            const d = index[s.number];
            const busy = job?.surah === s.number;
            const queued = !busy && queue.includes(s.number);
            return (
              <li key={s.number} className="flex items-center gap-3 px-3 py-2.5">
                <span className="star-badge">{s.number}</span>
                <button type="button" onClick={() => onOpenSurah(s.number)} className="min-w-0 flex-1 text-start">
                  <span className={`block truncate text-sm font-semibold text-foreground ${isArabic ? "font-arabic text-base" : ""}`}>
                    {isArabic ? s.name : s.englishName}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {d
                      ? `${formatBytes(d.bytes, locale)}${d.audio ? ` · ${t("offline.withAudio")}` : ""}`
                      : `${s.numberOfAyahs} ${t("quranPage.ayahs")}`}
                  </span>
                </button>
                {d ? (
                  <div className="flex items-center gap-1">
                    <Check className="h-4 w-4 text-primary" aria-label={t("offline.downloaded")} />
                    <button
                      type="button"
                      disabled={!!job}
                      onClick={() => removeSurah(s.number)}
                      className="rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-destructive disabled:opacity-40"
                      aria-label={`${t("offline.remove")} ${isArabic ? s.name : s.englishName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : busy ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : queued ? (
                  <span className="text-xs text-muted-foreground">{t("offline.queued")}</span>
                ) : (
                  <button
                    type="button"
                    disabled={!online}
                    onClick={() => setQueue((q) => [...q, s.number])}
                    className="rounded-full p-2 text-primary hover:bg-teal-tint disabled:opacity-40"
                    aria-label={`${t("offline.download")} ${isArabic ? s.name : s.englishName}`}
                  >
                    <CloudDownload className="h-4 w-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default OfflineQuranView;
