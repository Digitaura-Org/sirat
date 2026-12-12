import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { RadioStation, stationLabel } from "@/lib/radioApi";
import { announcePlayback, onOtherPlayback } from "@/lib/mediaBus";

type RadioStatus = "idle" | "loading" | "playing" | "paused" | "error";

interface RadioContextValue {
  station: RadioStation | null;
  status: RadioStatus;
  volume: number;
  muted: boolean;
  favorites: number[];
  recent: RadioStation[];
  /** Epoch ms when the sleep timer stops playback, or null. */
  sleepAt: number | null;
  play: (station: RadioStation) => void;
  toggle: () => void;
  stop: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  setSleepTimer: (minutes: number | null) => void;
  /** True when this station failed to connect recently. */
  isUnavailable: (id: number) => boolean;
}

const RadioContext = createContext<RadioContextValue | null>(null);

const FAV_KEY = "sirat-radio-favorites";
const RECENT_KEY = "sirat-radio-recent";
const VOL_KEY = "sirat-radio-volume";
const FAILED_KEY = "sirat-radio-failed";
const FAILED_TTL_MS = 6 * 60 * 60 * 1000;
const CONNECT_TIMEOUT_MS = 15_000;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

export function RadioProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sleepTimerRef = useRef<number | null>(null);

  const [station, setStation] = useState<RadioStation | null>(null);
  const [status, setStatus] = useState<RadioStatus>("idle");
  const [volume, setVolumeState] = useState<number>(() => readJSON(VOL_KEY, 0.9));
  const [muted, setMuted] = useState(false);
  const [favorites, setFavorites] = useState<number[]>(() => readJSON(FAV_KEY, []));
  const [recent, setRecent] = useState<RadioStation[]>(() => readJSON(RECENT_KEY, []));
  const [sleepAt, setSleepAt] = useState<number | null>(null);
  // Station id -> time it last failed. Kept for a few hours so dead stations are marked in the list.
  const [failed, setFailed] = useState<Record<number, number>>(() => {
    const all = readJSON<Record<number, number>>(FAILED_KEY, {});
    const now = Date.now();
    return Object.fromEntries(Object.entries(all).filter(([, at]) => now - at < FAILED_TTL_MS));
  });
  const stationRef = useRef<RadioStation | null>(null);
  const connectTimerRef = useRef<number | null>(null);

  const clearConnectTimer = useCallback(() => {
    if (connectTimerRef.current) window.clearTimeout(connectTimerRef.current);
    connectTimerRef.current = null;
  }, []);

  const markFailed = useCallback((id: number | undefined, didFail: boolean) => {
    if (id === undefined) return;
    setFailed((prev) => {
      if (!didFail && !(id in prev)) return prev;
      const next = { ...prev };
      if (didFail) next[id] = Date.now();
      else delete next[id];
      writeJSON(FAILED_KEY, next);
      return next;
    });
  }, []);

  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = "none";
      a.addEventListener("playing", () => {
        clearConnectTimer();
        setStatus("playing");
        markFailed(stationRef.current?.id, false);
      });
      a.addEventListener("waiting", () => setStatus("loading"));
      a.addEventListener("pause", () => setStatus((s) => (s === "idle" || s === "error" ? s : "paused")));
      a.addEventListener("error", () => {
        if (!a.getAttribute("src")) return;
        clearConnectTimer();
        setStatus("error");
        markFailed(stationRef.current?.id, true);
      });
      audioRef.current = a;
    }
    return audioRef.current;
  }, [clearConnectTimer, markFailed]);

  const clearSleep = useCallback(() => {
    if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = null;
    setSleepAt(null);
  }, []);

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    clearConnectTimer();
    setStatus("idle");
    setStation(null);
    stationRef.current = null;
    clearSleep();
  }, [clearSleep, clearConnectTimer]);

  const play = useCallback(
    (next: RadioStation) => {
      const a = getAudio();
      announcePlayback("radio");
      if (station?.url !== next.url || !a.getAttribute("src")) {
        a.src = next.url;
      }
      a.volume = volume;
      a.muted = muted;
      setStation(next);
      stationRef.current = next;
      setStatus("loading");
      // A stream that never starts must not look like it is playing.
      clearConnectTimer();
      connectTimerRef.current = window.setTimeout(() => {
        connectTimerRef.current = null;
        if (a.paused || a.readyState < 3) {
          a.pause();
          setStatus("error");
          markFailed(next.id, true);
        }
      }, CONNECT_TIMEOUT_MS);
      a.play().catch((err: unknown) => {
        clearConnectTimer();
        // Autoplay refusal is not a dead station; anything else is.
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          setStatus("paused");
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        markFailed(next.id, true);
      });
      setRecent((prev) => {
        const list = [next, ...prev.filter((s) => s.id !== next.id)].slice(0, 8);
        writeJSON(RECENT_KEY, list);
        return list;
      });
    },
    [getAudio, station, volume, muted, clearConnectTimer, markFailed]
  );

  const isUnavailable = useCallback((id: number) => id in failed, [failed]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!station || !a) return;
    if (status === "playing" || status === "loading") {
      clearConnectTimer();
      a.pause();
      setStatus("paused");
    } else {
      // Live streams drift when paused — reload to jump back to "live".
      play(station);
    }
  }, [station, status, play, clearConnectTimer]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    setVolumeState(clamped);
    writeJSON(VOL_KEY, clamped);
    if (audioRef.current) audioRef.current.volume = clamped;
    if (clamped > 0) setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      if (audioRef.current) audioRef.current.muted = !m;
      return !m;
    });
  }, []);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites((prev) => {
      const list = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      writeJSON(FAV_KEY, list);
      return list;
    });
  }, []);

  const isFavorite = useCallback((id: number) => favorites.includes(id), [favorites]);

  const setSleepTimer = useCallback(
    (minutes: number | null) => {
      clearSleep();
      if (!minutes) return;
      const at = Date.now() + minutes * 60_000;
      setSleepAt(at);
      sleepTimerRef.current = window.setTimeout(() => {
        audioRef.current?.pause();
        setStatus("paused");
        setSleepAt(null);
        sleepTimerRef.current = null;
      }, minutes * 60_000);
    },
    [clearSleep]
  );

  // Pause when another source (e.g. ayah recitation) starts.
  useEffect(
    () =>
      onOtherPlayback("radio", () => {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setStatus("paused");
        }
      }),
    []
  );

  // Lock-screen / headset controls.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !station) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: stationLabel(station, !!isArabic),
      artist: isArabic ? "إذاعة القرآن الكريم — صراط" : "Quran Radio — Sirat",
      artwork: [
        { src: "/icons/pwa-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "/icons/pwa-512x512.png", sizes: "512x512", type: "image/png" },
      ],
    });
    navigator.mediaSession.setActionHandler("play", () => play(station));
    navigator.mediaSession.setActionHandler("pause", () => {
      audioRef.current?.pause();
      setStatus("paused");
    });
    navigator.mediaSession.setActionHandler("stop", stop);
    return () => {
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
      navigator.mediaSession.setActionHandler("stop", null);
    };
  }, [station, isArabic, play, stop]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    },
    []
  );

  const value = useMemo<RadioContextValue>(
    () => ({
      station,
      status,
      volume,
      muted,
      favorites,
      recent,
      sleepAt,
      play,
      toggle,
      stop,
      setVolume,
      toggleMute,
      toggleFavorite,
      isFavorite,
      setSleepTimer,
      isUnavailable,
    }),
    [station, status, volume, muted, favorites, recent, sleepAt, play, toggle, stop, setVolume, toggleMute, toggleFavorite, isFavorite, setSleepTimer, isUnavailable]
  );

  return <RadioContext.Provider value={value}>{children}</RadioContext.Provider>;
}

export function useRadio() {
  const ctx = useContext(RadioContext);
  if (!ctx) throw new Error("useRadio must be used inside <RadioProvider>");
  return ctx;
}
