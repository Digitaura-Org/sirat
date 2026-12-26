import { describe, expect, it } from "vitest";
import {
  cleanPrayerTime,
  formatCountdown,
  getCurrentPrayerPeriod,
  getNextPrayerPeriod,
  getPrayerPeriodByClock,
  getSecondsUntilPrayer,
  parseTimeMinutes,
} from "@/lib/prayerPeriod";

const timings = { Fajr: "05:15", Dhuhr: "11:54", Asr: "14:42", Maghrib: "17:00", Isha: "18:23" };
const at = (h: number, m: number, s = 0) => new Date(2026, 11, 25, h, m, s);

describe("prayerPeriod", () => {
  it("parses times and ignores the timezone suffix", () => {
    expect(parseTimeMinutes("05:15")).toBe(315);
    expect(parseTimeMinutes("17:00 (EET)")).toBe(1020);
    expect(parseTimeMinutes("--:--")).toBeNull();
    expect(parseTimeMinutes("")).toBeNull();
    expect(cleanPrayerTime("17:00 (EET)")).toBe("17:00");
  });

  it("finds the current and next prayer", () => {
    expect(getCurrentPrayerPeriod(timings, at(12, 0))).toBe("Dhuhr");
    expect(getNextPrayerPeriod(timings, at(12, 0))).toBe("Asr");
    // A prayer counts as started at its exact minute.
    expect(getCurrentPrayerPeriod(timings, at(17, 0))).toBe("Maghrib");
  });

  it("treats the time before Fajr as Isha, with Fajr next", () => {
    expect(getCurrentPrayerPeriod(timings, at(3, 0))).toBe("Isha");
    expect(getNextPrayerPeriod(timings, at(3, 0))).toBe("Fajr");
    expect(getNextPrayerPeriod(timings, at(23, 0))).toBe("Fajr");
  });

  it("counts down to today's time, or tomorrow's once it has passed", () => {
    expect(getSecondsUntilPrayer("17:00", at(16, 59, 30))).toBe(30);
    expect(getSecondsUntilPrayer("05:15", at(23, 15))).toBe(6 * 3600);
    expect(getSecondsUntilPrayer("--:--", at(12, 0))).toBeNull();
  });

  it("formats a countdown as hh:mm:ss", () => {
    expect(formatCountdown(0)).toBe("00:00:00");
    expect(formatCountdown(3 * 3600 + 4 * 60 + 5)).toBe("03:04:05");
  });

  it("guesses the period from the clock when times are missing", () => {
    expect(getPrayerPeriodByClock(at(6, 0))).toBe("Fajr");
    expect(getPrayerPeriodByClock(at(13, 0))).toBe("Dhuhr");
    expect(getPrayerPeriodByClock(at(2, 0))).toBe("Isha");
  });
});
