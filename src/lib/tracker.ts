import { useCallback, useEffect, useState } from "react";
import { PRAYER_PERIODS, type PrayerPeriod } from "@/lib/prayerPeriod";

/** Daily worship log, goals, and make-up (qada) counters for prayers and fasts. */
const KEY = "sirat-tracker";
const EVENT = "sirat-tracker-change";

export interface DayLog {
  prayers: Partial<Record<PrayerPeriod, boolean>>;
  pages: number;
  adhkar: { morning?: boolean; evening?: boolean };
  fasted?: boolean;
}

export interface TrackerState {
  days: Record<string, DayLog>;
  goals: { pages: number };
  qada: Record<PrayerPeriod, number>;
  fastsOwed: number;
  fastsMadeUp: number;
}

export const EMPTY_DAY: DayLog = { prayers: {}, pages: 0, adhkar: {} };

export const DEFAULT_TRACKER: TrackerState = {
  days: {},
  goals: { pages: 4 },
  qada: { Fajr: 0, Dhuhr: 0, Asr: 0, Maghrib: 0, Isha: 0 },
  fastsOwed: 0,
  fastsMadeUp: 0,
};

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return dayKey(new Date(y, m - 1, d + delta, 12));
}

export function loadTracker(): TrackerState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_TRACKER;
    const parsed = JSON.parse(raw) as Partial<TrackerState>;
    return {
      ...DEFAULT_TRACKER,
      ...parsed,
      goals: { ...DEFAULT_TRACKER.goals, ...(parsed.goals ?? {}) },
      qada: { ...DEFAULT_TRACKER.qada, ...(parsed.qada ?? {}) },
      days: parsed.days ?? {},
    };
  } catch {
    return DEFAULT_TRACKER;
  }
}

export function saveTracker(next: TrackerState) {
  localStorage.setItem(KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(EVENT));
}

export function getDay(state: TrackerState, key = dayKey()): DayLog {
  const d = state.days[key];
  return d ? { ...EMPTY_DAY, ...d, prayers: { ...d.prayers }, adhkar: { ...d.adhkar } } : { ...EMPTY_DAY, prayers: {}, adhkar: {} };
}

export function withDay(state: TrackerState, key: string, patch: (d: DayLog) => DayLog): TrackerState {
  return { ...state, days: { ...state.days, [key]: patch(getDay(state, key)) } };
}

export const prayersDone = (d: DayLog) => PRAYER_PERIODS.filter((p) => d.prayers[p]).length;
export const allPrayersDone = (d: DayLog) => prayersDone(d) === PRAYER_PERIODS.length;

/**
 * Days in a row with all five prayers logged. Today counts once it is complete;
 * an unfinished today doesn't break the streak.
 */
export function prayerStreak(state: TrackerState, today = dayKey()): number {
  let key = allPrayersDone(getDay(state, today)) ? today : shiftDay(today, -1);
  let streak = 0;
  while (allPrayersDone(getDay(state, key))) {
    streak += 1;
    key = shiftDay(key, -1);
  }
  return streak;
}

export function useTracker(): [TrackerState, (next: TrackerState) => void] {
  const [state, setState] = useState<TrackerState>(() => loadTracker());
  useEffect(() => {
    const sync = () => setState(loadTracker());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const update = useCallback((next: TrackerState) => saveTracker(next), []);
  return [state, update];
}

/** Record that a set of adhkar was finished today (called from the Adhkar page). */
export function markAdhkarDone(category: "morning" | "evening") {
  const state = loadTracker();
  const key = dayKey();
  if (getDay(state, key).adhkar[category]) return;
  saveTracker(withDay(state, key, (d) => ({ ...d, adhkar: { ...d.adhkar, [category]: true } })));
}
