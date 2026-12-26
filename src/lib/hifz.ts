import { useCallback, useEffect, useState } from "react";

/** Memorisation progress: which ayahs of each surah the user has marked as memorised. */
const KEY = "sirat-hifz";
const EVENT = "sirat-hifz-change";

export type HifzProgress = Record<number, number[]>;

export function loadHifz(): HifzProgress {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || "{}") as HifzProgress;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveHifz(next: HifzProgress) {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

/** Toggle one ayah; returns the new progress. Ayah lists stay sorted and unique. */
export function toggleAyah(progress: HifzProgress, surah: number, ayah: number): HifzProgress {
  const current = new Set(progress[surah] ?? []);
  if (current.has(ayah)) current.delete(ayah);
  else current.add(ayah);
  const next = { ...progress };
  if (current.size === 0) delete next[surah];
  else next[surah] = [...current].sort((a, b) => a - b);
  return next;
}

/** Mark a whole range as memorised (or clear it). */
export function setRange(progress: HifzProgress, surah: number, from: number, to: number, memorised: boolean): HifzProgress {
  const current = new Set(progress[surah] ?? []);
  for (let a = from; a <= to; a++) {
    if (memorised) current.add(a);
    else current.delete(a);
  }
  const next = { ...progress };
  if (current.size === 0) delete next[surah];
  else next[surah] = [...current].sort((a, b) => a - b);
  return next;
}

export function useHifz(): [HifzProgress, (next: HifzProgress) => void] {
  const [progress, setProgress] = useState<HifzProgress>(() => loadHifz());
  useEffect(() => {
    const sync = () => setProgress(loadHifz());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const update = useCallback((next: HifzProgress) => saveHifz(next), []);
  return [progress, update];
}

/** Show only the first letter of each word (with its vowel marks) as a memory cue. */
export function firstLetters(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const chars = Array.from(word);
      let cue = chars[0] ?? "";
      // Keep combining marks (harakat) that belong to the first letter.
      for (let i = 1; i < chars.length && /\p{M}/u.test(chars[i]); i++) cue += chars[i];
      return `${cue}ـ`;
    })
    .join(" ");
}
