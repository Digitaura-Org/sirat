import { useEffect, useState } from "react";
import type { PrayerPeriod } from "@/lib/prayerPeriod";

/** Adhan recordings served by the Aladhan CDN (the same service that gives us prayer times). */
export const ADHAN_SOUNDS = {
  adhan1: "https://cdn.aladhan.com/audio/adhans/a1.mp3",
  adhan2: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
  adhan3: "https://cdn.aladhan.com/audio/adhans/a3.mp3",
} as const;

export type AdhanSound = keyof typeof ADHAN_SOUNDS | "tone" | "silent";

export interface AdhanSettings {
  enabled: boolean;
  prayers: Record<PrayerPeriod, boolean>;
  sound: AdhanSound;
  /** Minutes before the prayer to send a reminder; 0 turns it off. */
  reminderMinutes: 0 | 10 | 15 | 30;
}

const STORAGE_KEY = "sirat-adhan-settings";
const LEGACY_KEY = "sirat-adhan-notify";
const EVENT = "sirat-adhan-settings";

export const DEFAULT_ADHAN_SETTINGS: AdhanSettings = {
  enabled: false,
  prayers: { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true },
  sound: "adhan1",
  reminderMinutes: 0,
};

export function loadAdhanSettings(): AdhanSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdhanSettings>;
      return {
        ...DEFAULT_ADHAN_SETTINGS,
        ...parsed,
        prayers: { ...DEFAULT_ADHAN_SETTINGS.prayers, ...(parsed.prayers ?? {}) },
      };
    }
    // Carry over the old on/off switch.
    if (localStorage.getItem(LEGACY_KEY) === "true") return { ...DEFAULT_ADHAN_SETTINGS, enabled: true };
  } catch {
    /* fall through to defaults */
  }
  return DEFAULT_ADHAN_SETTINGS;
}

export function saveAdhanSettings(next: AdhanSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  localStorage.removeItem(LEGACY_KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useAdhanSettings(): [AdhanSettings, (next: AdhanSettings) => void] {
  const [settings, setSettings] = useState<AdhanSettings>(() => loadAdhanSettings());
  useEffect(() => {
    const sync = () => setSettings(loadAdhanSettings());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return [settings, saveAdhanSettings];
}

let current: HTMLAudioElement | null = null;

export function stopAdhan() {
  if (current) {
    current.pause();
    current = null;
  }
}

function playTone() {
  try {
    const AC =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    [0, 0.6].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.5);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.5);
    });
  } catch {
    /* audio unavailable */
  }
}

/** Play the chosen sound. Returns a promise that rejects if the browser blocks playback. */
export async function playAdhan(sound: AdhanSound): Promise<void> {
  stopAdhan();
  if (sound === "silent") return;
  if (sound === "tone") {
    playTone();
    return;
  }
  const audio = new Audio(ADHAN_SOUNDS[sound]);
  current = audio;
  audio.addEventListener("ended", () => {
    if (current === audio) current = null;
  });
  await audio.play();
}

export function isAdhanPlaying() {
  return !!current && !current.paused;
}
