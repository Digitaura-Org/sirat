/** Prefer Arabic field when UI language is Arabic; fall back to English. */
export function pickLocalized(
  item: Record<string, unknown>,
  enKey: string,
  arKey: string | undefined,
  isArabic: boolean,
): string {
  const en = item[enKey];
  const ar = arKey ? item[arKey] : undefined;
  if (isArabic) {
    const arText = typeof ar === "string" ? ar.trim() : "";
    if (arText) return arText;
  }
  if (typeof en === "string" && en.trim()) return en;
  if (typeof ar === "string" && ar.trim()) return ar;
  return "";
}

export function asString(val: unknown): string {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  return "";
}

export function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((v) => asString(v)).filter(Boolean);
}
