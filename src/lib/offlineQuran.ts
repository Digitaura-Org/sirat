import { useEffect, useState } from "react";

/**
 * Offline Quran: surahs the user downloads are kept in Cache Storage, apart from the
 * service worker's own caches, so they never expire on their own. Text requests fall
 * back to this cache when the network fails; ayah audio is played from it as a blob.
 */
export const TEXT_CACHE = "sirat-offline-quran";
export const AUDIO_CACHE = "sirat-offline-audio";
const INDEX_KEY = "sirat-offline-surahs";
const EVENT = "sirat-offline-change";

export interface DownloadedSurah {
  reciter: string;
  translation: string;
  audio: boolean;
  bytes: number;
  at: number;
}

export type OfflineIndex = Record<number, DownloadedSurah>;

export const offlineSupported = () => typeof window !== "undefined" && "caches" in window;

export function loadOfflineIndex(): OfflineIndex {
  try {
    return JSON.parse(localStorage.getItem(INDEX_KEY) || "{}") as OfflineIndex;
  } catch {
    return {};
  }
}

function saveOfflineIndex(index: OfflineIndex) {
  localStorage.setItem(INDEX_KEY, JSON.stringify(index));
  window.dispatchEvent(new Event(EVENT));
}

export function useOfflineIndex(): OfflineIndex {
  const [index, setIndex] = useState<OfflineIndex>(() => loadOfflineIndex());
  useEffect(() => {
    const sync = () => setIndex(loadOfflineIndex());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return index;
}

/** Fetch JSON from the network, falling back to a downloaded copy when offline. */
export async function fetchJsonWithOffline<T>(url: string): Promise<T> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    if (offlineSupported()) {
      const cached = await caches.match(url, { cacheName: TEXT_CACHE });
      if (cached) return (await cached.json()) as T;
    }
    throw err;
  }
}

const blobUrls = new Map<string, string>();

/** Return a playable source for an ayah: a blob URL if it was downloaded, else the original URL. */
export async function resolveAudioSrc(url: string): Promise<string> {
  if (!offlineSupported()) return url;
  const known = blobUrls.get(url);
  if (known) return known;
  try {
    const cached = await caches.match(url, { cacheName: AUDIO_CACHE });
    if (!cached) return url;
    const objectUrl = URL.createObjectURL(await cached.blob());
    blobUrls.set(url, objectUrl);
    return objectUrl;
  } catch {
    return url;
  }
}

interface DownloadOptions {
  surah: number;
  reciter: string;
  translation: string;
  withAudio: boolean;
  onProgress?: (done: number, total: number) => void;
  signal?: AbortSignal;
}

const API = "https://api.alquran.cloud/v1";
const SIRAT_API = import.meta.env.VITE_API_URL || "/api";
const AUDIO_CDN = "https://cdn.islamic.network/quran/audio/";

/** The audio CDN has no CORS headers, so downloads go through Sirat's own server. */
export function downloadUrlFor(audioUrl: string): string {
  return audioUrl.startsWith(AUDIO_CDN) ? `${SIRAT_API}/quran-audio/${audioUrl.slice(AUDIO_CDN.length)}` : audioUrl;
}

async function putJson(cache: Cache, url: string, signal?: AbortSignal): Promise<{ bytes: number; json: unknown }> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const blob = await res.clone().blob();
  await cache.put(url, res);
  return { bytes: blob.size, json: JSON.parse(await blob.text()) };
}

export async function downloadSurah({ surah, reciter, translation, withAudio, onProgress, signal }: DownloadOptions) {
  if (!offlineSupported()) throw new Error("Offline storage is not supported in this browser");
  // Ask the browser not to clear our storage under pressure (best effort).
  navigator.storage?.persist?.().catch(() => undefined);

  const textCache = await caches.open(TEXT_CACHE);
  // The surah list, so the index page works offline too.
  if (!(await textCache.match(`${API}/surah`))) await putJson(textCache, `${API}/surah`, signal).catch(() => undefined);
  const arabic = await putJson(textCache, `${API}/surah/${surah}/${reciter}`, signal);
  const trans = await putJson(textCache, `${API}/surah/${surah}/${translation}`, signal);
  let bytes = arabic.bytes + trans.bytes;

  const ayahs = ((arabic.json as { data?: { ayahs?: { audio?: string }[] } }).data?.ayahs ?? [])
    .map((a) => a.audio)
    .filter((a): a is string => !!a);

  if (withAudio) {
    const audioCache = await caches.open(AUDIO_CACHE);
    let done = 0;
    onProgress?.(0, ayahs.length);
    // A few at a time: fast, without flooding the CDN.
    const queue = [...ayahs];
    const worker = async () => {
      while (queue.length) {
        if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
        const url = queue.shift()!;
        const existing = await audioCache.match(url);
        if (!existing) {
          const res = await fetch(downloadUrlFor(url), { signal });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          bytes += blob.size;
          await audioCache.put(url, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
        }
        done += 1;
        onProgress?.(done, ayahs.length);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  }

  const index = loadOfflineIndex();
  index[surah] = { reciter, translation, audio: withAudio, bytes, at: Date.now() };
  saveOfflineIndex(index);
}

export async function removeSurah(surah: number) {
  const index = loadOfflineIndex();
  const entry = index[surah];
  if (!entry) return;
  if (offlineSupported()) {
    const textCache = await caches.open(TEXT_CACHE);
    const arabicUrl = `${API}/surah/${surah}/${entry.reciter}`;
    const cached = await textCache.match(arabicUrl);
    if (cached && entry.audio) {
      try {
        const json = (await cached.json()) as { data?: { ayahs?: { audio?: string }[] } };
        const audioCache = await caches.open(AUDIO_CACHE);
        await Promise.all((json.data?.ayahs ?? []).map((a) => (a.audio ? audioCache.delete(a.audio) : false)));
      } catch {
        /* text was unreadable; audio stays until "remove all" */
      }
    }
    await textCache.delete(arabicUrl);
    await textCache.delete(`${API}/surah/${surah}/${entry.translation}`);
  }
  delete index[surah];
  saveOfflineIndex(index);
}

export async function removeAllOffline() {
  if (offlineSupported()) {
    await caches.delete(TEXT_CACHE);
    await caches.delete(AUDIO_CACHE);
  }
  blobUrls.forEach((u) => URL.revokeObjectURL(u));
  blobUrls.clear();
  saveOfflineIndex({});
}

export function formatBytes(bytes: number, locale = "en"): string {
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: v < 10 && i > 0 ? 1 : 0 }).format(v)} ${units[i]}`;
}
