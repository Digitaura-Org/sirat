/**
 * Continuous "sky state" for the live prayer hero: colours, sun/moon position
 * and ambience interpolated from the real prayer & sunrise times of the day.
 */
import { parseTimeMinutes } from "@/lib/prayerPeriod";

export interface SkyTimes {
  Fajr?: string;
  Sunrise?: string;
  Dhuhr?: string;
  Asr?: string;
  Maghrib?: string;
  Isha?: string;
}

interface Palette {
  top: string;
  mid: string;
  bottom: string;
  glow: string;
  far: string;
  near: string;
  cloud: string;
  cloudOpacity: number;
  stars: number;
  lights: number;
  birds: number;
}

export interface SkyState extends Palette {
  /** Sun position along its arc: 0 = sunrise, 1 = sunset (outside → hidden). */
  sunProgress: number;
  /** Moon position along its night arc: 0 = maghrib, 1 = next fajr. */
  moonProgress: number;
  /** 0 → new moon, 0.5 → full, 1 → next new moon. */
  moonAge: number;
  sunColor: string;
}

const P: Record<string, Palette> = {
  night: { top: "#060c1e", mid: "#0f2148", bottom: "#1c3561", glow: "#4c63a8", far: "#0d1a33", near: "#050b18", cloud: "#2a3a63", cloudOpacity: 0.22, stars: 1, lights: 1, birds: 0 },
  predawn: { top: "#0a1430", mid: "#272d61", bottom: "#6a4c86", glow: "#c07aa0", far: "#1a2046", near: "#0a0f26", cloud: "#6a5a8c", cloudOpacity: 0.3, stars: 0.7, lights: 0.9, birds: 0 },
  dawn: { top: "#1c3270", mid: "#7a5a9c", bottom: "#f0a58a", glow: "#ffc39a", far: "#3a3566", near: "#1a1a3a", cloud: "#f3b6a3", cloudOpacity: 0.55, stars: 0.2, lights: 0.6, birds: 0.6 },
  sunrise: { top: "#3d6db3", mid: "#f0b48c", bottom: "#ffd68a", glow: "#ffe0a0", far: "#4c5a7c", near: "#232a45", cloud: "#ffd9c2", cloudOpacity: 0.7, stars: 0, lights: 0.2, birds: 0.9 },
  morning: { top: "#3b8dd5", mid: "#8bc6ee", bottom: "#e3f2fa", glow: "#fff6d8", far: "#6b8ea7", near: "#2e495d", cloud: "#ffffff", cloudOpacity: 0.85, stars: 0, lights: 0, birds: 0.3 },
  noon: { top: "#1d76d0", mid: "#5db1eb", bottom: "#cde9f8", glow: "#fffbe8", far: "#6a90aa", near: "#2b4a60", cloud: "#ffffff", cloudOpacity: 0.9, stars: 0, lights: 0, birds: 0 },
  afternoon: { top: "#2e7ac3", mid: "#8dbfe2", bottom: "#f5e1b6", glow: "#fff0c8", far: "#7a8fa0", near: "#33475a", cloud: "#fff6e6", cloudOpacity: 0.8, stars: 0, lights: 0, birds: 0.2 },
  golden: { top: "#3a69a7", mid: "#e8b17a", bottom: "#ffcf7a", glow: "#ffd27a", far: "#7a6a72", near: "#3a3346", cloud: "#ffd8a8", cloudOpacity: 0.75, stars: 0, lights: 0.15, birds: 0.8 },
  sunset: { top: "#2c3e79", mid: "#c85f79", bottom: "#ff9850", glow: "#ffae58", far: "#4a3a5e", near: "#231f39", cloud: "#ff9f8a", cloudOpacity: 0.7, stars: 0.05, lights: 0.55, birds: 0.7 },
  dusk: { top: "#131f49", mid: "#4a3977", bottom: "#ae5f7d", glow: "#cf798d", far: "#22264a", near: "#0e1227", cloud: "#7a5a8c", cloudOpacity: 0.4, stars: 0.5, lights: 0.9, birds: 0 },
};

const DEFAULTS = { Fajr: 285, Sunrise: 370, Dhuhr: 720, Asr: 915, Maghrib: 1070, Isha: 1150 };
const DAY = 1440;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const c = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

function mixPalette(a: Palette, b: Palette, t: number): Palette {
  const out = {} as Palette;
  (Object.keys(a) as (keyof Palette)[]).forEach((k) => {
    const va = a[k];
    const vb = b[k];
    (out as unknown as Record<string, string | number>)[k] =
      typeof va === "number" ? va + ((vb as number) - va) * t : mixHex(va, vb as string, t);
  });
  return out;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Moon age as a fraction of the synodic month (0 new → 0.5 full). */
export function moonAge(date: Date): number {
  const synodic = 29.530588853;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14); // reference new moon
  const days = (date.getTime() - knownNew) / 86_400_000;
  return (((days % synodic) + synodic) % synodic) / synodic;
}

export function computeSky(now: Date, times?: SkyTimes | null): SkyState {
  const m = (key: keyof typeof DEFAULTS) => {
    const v = times?.[key] ? parseTimeMinutes(times[key]!) : null;
    return v ?? DEFAULTS[key];
  };
  const fajr = m("Fajr");
  const sunrise = Math.max(fajr + 20, m("Sunrise"));
  const dhuhr = m("Dhuhr");
  const asr = m("Asr");
  const maghrib = m("Maghrib");
  const isha = Math.max(maghrib + 30, m("Isha"));

  const anchors: [number, Palette][] = [
    [fajr - 35, P.night],
    [fajr, P.predawn],
    [(fajr + sunrise) / 2, P.dawn],
    [sunrise, P.sunrise],
    [sunrise + 70, P.morning],
    [dhuhr, P.noon],
    [asr, P.afternoon],
    [maghrib - 45, P.golden],
    [maghrib, P.sunset],
    [maghrib + 25, P.dusk],
    [isha, P.night],
  ];

  const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

  let palette: Palette = P.night;
  for (let i = 0; i < anchors.length - 1; i++) {
    const [t0, p0] = anchors[i];
    const [t1, p1] = anchors[i + 1];
    if (mins >= t0 && mins < t1) {
      palette = mixPalette(p0, p1, smooth((mins - t0) / (t1 - t0)));
      break;
    }
  }

  const sunProgress = (mins - sunrise) / (maghrib - sunrise);
  const elevation = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, sunProgress))));
  const sunColor = mixHex("#ff9a3c", "#fff8de", Math.min(1, elevation * 1.6));

  const nightLength = fajr + DAY - maghrib;
  const sinceMaghrib = mins >= maghrib ? mins - maghrib : mins + DAY - maghrib;
  const moonProgress = sinceMaghrib / nightLength;

  return { ...palette, sunProgress, moonProgress, moonAge: moonAge(now), sunColor };
}
