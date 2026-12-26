import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_ADHAN_SETTINGS, loadAdhanSettings, saveAdhanSettings } from "@/lib/adhan";

describe("adhan settings", () => {
  beforeEach(() => localStorage.clear());

  it("defaults to off with every prayer selected", () => {
    expect(loadAdhanSettings()).toEqual(DEFAULT_ADHAN_SETTINGS);
    expect(Object.values(loadAdhanSettings().prayers).every(Boolean)).toBe(true);
  });

  it("carries over the old on/off switch", () => {
    localStorage.setItem("sirat-adhan-notify", "true");
    expect(loadAdhanSettings().enabled).toBe(true);
  });

  it("saves, reloads and drops the old key", () => {
    localStorage.setItem("sirat-adhan-notify", "true");
    saveAdhanSettings({ ...DEFAULT_ADHAN_SETTINGS, enabled: true, sound: "tone", reminderMinutes: 15 });
    expect(localStorage.getItem("sirat-adhan-notify")).toBeNull();
    expect(loadAdhanSettings()).toMatchObject({ enabled: true, sound: "tone", reminderMinutes: 15 });
  });

  it("fills in prayers missing from older saved settings", () => {
    localStorage.setItem("sirat-adhan-settings", JSON.stringify({ enabled: true, prayers: { Fajr: false } }));
    const s = loadAdhanSettings();
    expect(s.prayers.Fajr).toBe(false);
    expect(s.prayers.Isha).toBe(true);
    expect(s.sound).toBe(DEFAULT_ADHAN_SETTINGS.sound);
  });

  it("survives corrupt storage", () => {
    localStorage.setItem("sirat-adhan-settings", "{not json");
    expect(loadAdhanSettings()).toEqual(DEFAULT_ADHAN_SETTINGS);
  });
});
