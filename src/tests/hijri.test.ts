import { describe, expect, it } from "vitest";
import { hijriMonthInfo, toHijri } from "@/lib/hijri";
import { zonedNow } from "@/lib/prayerLocation";
import { getNextPrayerPeriod } from "@/lib/prayerPeriod";

describe("hijri", () => {
  it("12 Dec 2026 is 3 Rajab 1448 (Umm al-Qura)", () => {
    expect(toHijri(new Date(2026, 11, 12, 12))).toEqual({ year: 1448, month: 7, day: 3 });
  });

  it("month starts land on day 1 and lengths are 29/30", () => {
    for (let y = 1440; y <= 1460; y++) {
      for (let m = 1; m <= 12; m++) {
        const { start, length } = hijriMonthInfo(y, m);
        const h = toHijri(new Date(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate(), 12));
        expect(h).toEqual({ year: y, month: m, day: 1 });
        expect([29, 30]).toContain(length);
      }
    }
  });
});

describe("prayer timezone", () => {
  it("uses the city's wall clock, not the device's", () => {
    // 05:53 in Cairo (UTC+2) is 22:53 the previous evening in Newark (UTC-5).
    const instant = new Date(Date.UTC(2026, 11, 12, 3, 53));
    const ny = zonedNow("America/New_York", instant);
    expect(ny.getHours()).toBe(22);
    const timings = { Fajr: "05:54", Dhuhr: "11:57", Asr: "14:21", Maghrib: "16:31", Isha: "17:56" };
    expect(getNextPrayerPeriod(timings, ny)).toBe("Fajr");
    const cairo = zonedNow("Africa/Cairo", instant);
    expect(cairo.getHours()).toBe(5);
  });
});
