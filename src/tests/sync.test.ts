import { describe, expect, it } from "vitest";
import { planKey } from "@/lib/sync";

describe("sync planKey", () => {
  it("uploads local changes", () => {
    expect(planKey('{"a":1}', null, undefined, undefined)).toBe("push");
    expect(planKey('{"a":2}', '{"a":1}', { value: '{"a":1}', updatedAt: 5 }, 5)).toBe("push");
  });

  it("downloads a newer server copy when nothing changed here", () => {
    expect(planKey('{"a":1}', '{"a":1}', { value: '{"a":3}', updatedAt: 9 }, 5)).toBe("pull");
    expect(planKey(null, undefined, { value: "x", updatedAt: 1 }, undefined)).toBe("pull");
  });

  it("does nothing when both sides are unchanged", () => {
    expect(planKey('{"a":1}', '{"a":1}', { value: '{"a":1}', updatedAt: 5 }, 5)).toBe("none");
    expect(planKey(null, undefined, undefined, undefined)).toBe("none");
  });

  it("prefers the change made on this device when both changed", () => {
    expect(planKey('{"a":2}', '{"a":1}', { value: '{"a":3}', updatedAt: 9 }, 5)).toBe("push");
  });
});

describe("sync planKey on a device's first sync", () => {
  it("takes the account's copy over this device's", () => {
    expect(planKey('{"a":"device"}', undefined, { value: '{"a":"account"}', updatedAt: 1 }, undefined, true)).toBe("pull");
  });

  it("uploads what the account doesn't have yet", () => {
    expect(planKey('{"a":1}', undefined, undefined, undefined, true)).toBe("push");
  });

  it("skips keys that already match", () => {
    expect(planKey('{"a":1}', undefined, { value: '{"a":1}', updatedAt: 1 }, undefined, true)).toBe("none");
  });
});
