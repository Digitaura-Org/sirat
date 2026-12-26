import { describe, expect, it } from "vitest";
import { firstLetters, setRange, toggleAyah } from "@/lib/hifz";

describe("hifz", () => {
  it("toggles ayahs and keeps them sorted", () => {
    let p = toggleAyah({}, 2, 5);
    p = toggleAyah(p, 2, 1);
    expect(p[2]).toEqual([1, 5]);
    p = toggleAyah(p, 2, 5);
    p = toggleAyah(p, 2, 1);
    expect(p[2]).toBeUndefined();
  });

  it("marks and clears a range", () => {
    let p = setRange({ 1: [7] }, 1, 1, 3, true);
    expect(p[1]).toEqual([1, 2, 3, 7]);
    p = setRange(p, 1, 2, 7, false);
    expect(p[1]).toEqual([1]);
  });

  it("shows the first letter of each word with its vowel marks", () => {
    expect(firstLetters("بِسْمِ ٱللَّهِ")).toBe("بِـ ٱـ");
    expect(firstLetters("  الحمد  لله ")).toBe("اـ لـ");
  });
});
