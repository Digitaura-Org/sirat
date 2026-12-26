import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_TRACKER,
  dayKey,
  getDay,
  loadTracker,
  markAdhkarDone,
  prayerStreak,
  shiftDay,
  withDay,
  type TrackerState,
} from "@/lib/tracker";

const all = { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true };
const withPrayers = (state: TrackerState, key: string, prayers: Record<string, boolean>) =>
  withDay(state, key, (d) => ({ ...d, prayers }));

describe("tracker", () => {
  beforeEach(() => localStorage.clear());

  it("shifts days across month and year ends", () => {
    expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
    expect(dayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("counts a streak of complete days, ignoring an unfinished today", () => {
    const today = "2026-12-25";
    let s = DEFAULT_TRACKER;
    s = withPrayers(s, "2026-12-22", all);
    s = withPrayers(s, "2026-12-23", all);
    s = withPrayers(s, "2026-12-24", all);
    s = withPrayers(s, today, { Fajr: true });
    expect(prayerStreak(s, today)).toBe(3);
    s = withPrayers(s, today, all);
    expect(prayerStreak(s, today)).toBe(4);
  });

  it("breaks the streak on a missed day", () => {
    let s = DEFAULT_TRACKER;
    s = withPrayers(s, "2026-12-22", all);
    s = withPrayers(s, "2026-12-24", all);
    expect(prayerStreak(s, "2026-12-25")).toBe(1);
    expect(prayerStreak(DEFAULT_TRACKER, "2026-12-25")).toBe(0);
  });

  it("returns an empty day without sharing objects", () => {
    const a = getDay(DEFAULT_TRACKER, "2026-01-01");
    a.prayers.Fajr = true;
    expect(getDay(DEFAULT_TRACKER, "2026-01-01").prayers.Fajr).toBeUndefined();
  });

  it("logs finished adhkar for today once", () => {
    markAdhkarDone("morning");
    markAdhkarDone("morning");
    expect(getDay(loadTracker()).adhkar).toEqual({ morning: true });
  });

  it("fills in fields missing from older saved data", () => {
    localStorage.setItem("sirat-tracker", JSON.stringify({ qada: { Fajr: 3 } }));
    const s = loadTracker();
    expect(s.qada.Fajr).toBe(3);
    expect(s.qada.Isha).toBe(0);
    expect(s.goals.pages).toBe(4);
  });
});
