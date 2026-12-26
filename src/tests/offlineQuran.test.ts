import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchJsonWithOffline, formatBytes, TEXT_CACHE } from "@/lib/offlineQuran";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("offline Quran", () => {
  it("returns network data when online", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: 1 }))));
    await expect(fetchJsonWithOffline("https://x/surah/1")).resolves.toEqual({ data: 1 });
  });

  it("falls back to the downloaded copy when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    const match = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: "cached" })));
    vi.stubGlobal("caches", { match });
    await expect(fetchJsonWithOffline("https://x/surah/1")).resolves.toEqual({ data: "cached" });
    expect(match).toHaveBeenCalledWith("https://x/surah/1", { cacheName: TEXT_CACHE });
  });

  it("rethrows when offline and nothing was downloaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    vi.stubGlobal("caches", { match: vi.fn().mockResolvedValue(undefined) });
    await expect(fetchJsonWithOffline("https://x/surah/2")).rejects.toThrow("offline");
  });

  it("treats an HTTP error like a failed request", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 500 })));
    vi.stubGlobal("caches", { match: vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }))) });
    await expect(fetchJsonWithOffline("https://x/surah/3")).resolves.toEqual({ ok: true });
  });

  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(25 * 1024 * 1024)).toBe("25 MB");
  });
});
