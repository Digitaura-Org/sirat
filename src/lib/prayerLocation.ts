import { useEffect, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";

/**
 * One shared location + calculation setting for prayer times and qibla.
 * Saved in localStorage so the visitor's choice sticks across pages and visits.
 */

export type LocationSource = "gps" | "search" | "ip";

export interface PrayerLocation {
  lat: number;
  lon: number;
  city: string;
  country: string;
  countryCode: string;
  timezone?: string;
  source: LocationSource;
  /** Language the place name was looked up in. */
  lang?: string;
}

export type MethodSetting = number | "auto";
export type SchoolSetting = 0 | 1 | "auto";

export interface PrayerSettings {
  method: MethodSetting;
  school: SchoolSetting;
}

/** Aladhan calculation methods (https://aladhan.com/calculation-methods). */
export const CALC_METHODS: { id: number; name: string }[] = [
  { id: 3, name: "Muslim World League" },
  { id: 2, name: "ISNA (North America)" },
  { id: 5, name: "Egyptian General Authority of Survey" },
  { id: 4, name: "Umm al-Qura, Makkah" },
  { id: 1, name: "University of Islamic Sciences, Karachi" },
  { id: 7, name: "Institute of Geophysics, Tehran" },
  { id: 8, name: "Gulf Region" },
  { id: 9, name: "Kuwait" },
  { id: 10, name: "Qatar" },
  { id: 11, name: "MUIS, Singapore" },
  { id: 12, name: "UOIF, France" },
  { id: 13, name: "Diyanet, Türkiye" },
  { id: 14, name: "Spiritual Administration of Muslims of Russia" },
  { id: 15, name: "Moonsighting Committee Worldwide" },
  { id: 16, name: "Dubai" },
  { id: 17, name: "JAKIM, Malaysia" },
  { id: 18, name: "Tunisia" },
  { id: 19, name: "Algeria" },
  { id: 20, name: "KEMENAG, Indonesia" },
  { id: 21, name: "Morocco" },
  { id: 22, name: "Comunidade Islamica de Lisboa" },
  { id: 23, name: "Ministry of Awqaf, Jordan" },
];

const METHOD_BY_COUNTRY: Record<string, number> = {
  SA: 4, AE: 16, QA: 10, KW: 9, BH: 8, OM: 8,
  EG: 5, TR: 13, US: 2, CA: 2, PK: 1, BD: 1, IN: 1, AF: 1,
  SG: 11, FR: 12, RU: 14, IR: 7, MY: 17, ID: 20,
  TN: 18, DZ: 19, MA: 21, JO: 23, PT: 22,
};
const HANAFI_COUNTRIES = new Set(["PK", "IN", "BD", "AF"]);

export function resolveMethod(settings: PrayerSettings, countryCode: string): number {
  if (settings.method !== "auto") return settings.method;
  return METHOD_BY_COUNTRY[countryCode.toUpperCase()] ?? 3;
}

export function resolveSchool(settings: PrayerSettings, countryCode: string): 0 | 1 {
  if (settings.school !== "auto") return settings.school;
  return HANAFI_COUNTRIES.has(countryCode.toUpperCase()) ? 1 : 0;
}

/* ------------------------------------------------------------------ store */

const LOCATION_KEY = "sirat-location";
const SETTINGS_KEY = "sirat-prayer-settings";
const DEFAULT_SETTINGS: PrayerSettings = { method: "auto", school: "auto" };

interface State {
  location: PrayerLocation | null;
  settings: PrayerSettings;
  status: "idle" | "detecting" | "ready" | "failed";
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

let state: State = {
  location: readJson<PrayerLocation>(LOCATION_KEY),
  settings: { ...DEFAULT_SETTINGS, ...(readJson<PrayerSettings>(SETTINGS_KEY) || {}) },
  status: "idle",
};
if (state.location) state.status = "ready";

const listeners = new Set<() => void>();
function emit(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

/** Current shared location, outside React. */
export function getPrayerLocation(): PrayerLocation | null {
  return state.location;
}

export function setPrayerLocation(location: PrayerLocation) {
  // An IP guess is shown but never saved: it is only a starting point.
  if (location.source !== "ip") localStorage.setItem(LOCATION_KEY, JSON.stringify(location));
  emit({ location, status: "ready" });
}

export function setPrayerSettings(settings: Partial<PrayerSettings>) {
  const merged = { ...state.settings, ...settings };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  emit({ settings: merged });
}

/* ------------------------------------------------------------- lookups */

async function reverseGeocode(lat: number, lon: number, language: string) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=${language}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      city: data.city || data.locality || data.principalSubdivision || "",
      country: data.countryName || "",
      countryCode: data.countryCode || "",
    };
  } catch {
    return null;
  }
}

async function locateByIp(): Promise<PrayerLocation | null> {
  try {
    const res = await fetch("https://ipwho.is/");
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.success || typeof data.latitude !== "number" || typeof data.longitude !== "number") return null;
    return {
      lat: data.latitude,
      lon: data.longitude,
      city: data.city || "",
      country: data.country || "",
      countryCode: data.country_code || "",
      timezone: data.timezone?.id,
      source: "ip",
    };
  } catch {
    return null;
  }
}

function getPosition(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 300_000,
    });
  });
}

/** Ask the browser for the visitor's position and save it. Returns false if denied/unavailable. */
export async function detectGpsLocation(language = "en"): Promise<boolean> {
  emit({ status: "detecting" });
  const pos = await getPosition();
  if (!pos) {
    emit({ status: state.location ? "ready" : "failed" });
    return false;
  }
  const { latitude: lat, longitude: lon } = pos.coords;
  const place = await reverseGeocode(lat, lon, language);
  setPrayerLocation({
    lat,
    lon,
    city: place?.city || "",
    country: place?.country || "",
    countryCode: place?.countryCode || "",
    source: "gps",
    lang: language,
  });
  return true;
}

export interface CityResult extends PrayerLocation {
  id: number;
  region: string;
}

/** City search (Open-Meteo geocoding: free, no key, CORS-enabled). */
export async function searchCities(query: string, language = "en"): Promise<CityResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=${language}&format=json`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || []).map((r: Record<string, unknown>) => ({
    id: r.id as number,
    lat: r.latitude as number,
    lon: r.longitude as number,
    city: (r.name as string) || "",
    region: (r.admin1 as string) || "",
    country: (r.country as string) || "",
    countryCode: (r.country_code as string) || "",
    timezone: r.timezone as string | undefined,
    source: "search" as const,
    lang: language,
  }));
}

let autoStarted = false;

/** First visit: use GPS if allowed, otherwise an approximate IP guess the visitor is asked to confirm. */
async function autoLocate(language: string) {
  if (autoStarted || state.location) return;
  autoStarted = true;
  const ok = await detectGpsLocation(language);
  if (ok) return;
  emit({ status: "detecting" });
  const ip = await locateByIp();
  if (ip) setPrayerLocation(ip);
  else emit({ status: "failed" });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

let renaming = "";

/** Re-look-up the place name when the interface language changes (Cairo ↔ القاهرة). */
async function localizePlaceName(language: string) {
  const loc = state.location;
  if (!loc || loc.source === "ip" || (loc.lang ?? "en") === language) return;
  const key = `${loc.lat},${loc.lon},${language}`;
  if (renaming === key) return;
  renaming = key;
  let place: { city: string; country: string } | null = null;
  if (loc.source === "gps") {
    place = await reverseGeocode(loc.lat, loc.lon, language);
  } else {
    // A searched city: search its name again in the new language and keep the same place.
    const found = await searchCities(loc.city, language).catch(() => []);
    place = found.find((r) => Math.abs(r.lat - loc.lat) < 0.05 && Math.abs(r.lon - loc.lon) < 0.05) ?? null;
  }
  if (place && state.location?.lat === loc.lat && state.location?.lon === loc.lon) {
    setPrayerLocation({ ...state.location, city: place.city, country: place.country, lang: language });
  }
}

export function usePrayerLocation(language = "en") {
  const snapshot = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    void autoLocate(language);
  }, [language]);
  useEffect(() => {
    void localizePlaceName(language);
  }, [language, snapshot.location?.lat, snapshot.location?.lon]);
  return snapshot;
}

/* ------------------------------------------------------------ timezone */

/** Wall-clock "now" in `timeZone`, as a Date whose local getters read that zone's time. */
export function zonedNow(timeZone?: string, now = new Date()): Date {
  if (!timeZone) return now;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    }).formatToParts(now);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    return new Date(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  } catch {
    return now;
  }
}

function dateKey(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
}

/* ------------------------------------------------------------- timings */

export type TimingKey = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
export type Timings = Record<TimingKey, string>;

export interface PrayerDay {
  timings: Timings;
  timezone: string;
  method: number;
  school: 0 | 1;
}

/** Today's timings for the shared location, in that location's own timezone. Shared cache across components. */
export function usePrayerDay(language = "en") {
  const { location, settings, status } = usePrayerLocation(language);
  const method = location ? resolveMethod(settings, location.countryCode) : 3;
  const school = location ? resolveSchool(settings, location.countryCode) : 0;
  // Day in the location's zone (falls back to the device's until the API reports the zone).
  const day = dateKey(zonedNow(location?.timezone));

  const query = useQuery({
    queryKey: ["prayer-day", location?.lat, location?.lon, method, school, day],
    enabled: !!location,
    staleTime: 60 * 60 * 1000,
    queryFn: async (): Promise<PrayerDay> => {
      const loc = location!;
      const url = `https://api.aladhan.com/v1/timings/${day}?latitude=${loc.lat}&longitude=${loc.lon}&method=${method}&school=${school}`;
      const res = await fetch(url);
      const json = await res.json();
      if (!res.ok || json.code !== 200 || !json.data?.timings) throw new Error("Prayer times request failed");
      const t = json.data.timings as Record<string, string>;
      const clean = (v: string) => (v || "").replace(/\s*\(.*\)/, "").trim();
      const timezone: string = json.data.meta?.timezone || loc.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (!loc.timezone && json.data.meta?.timezone && loc.source !== "ip") {
        // Remember the zone so later loads ask for the right local day straight away.
        setPrayerLocation({ ...loc, timezone });
      }
      return {
        timings: {
          Fajr: clean(t.Fajr),
          Sunrise: clean(t.Sunrise),
          Dhuhr: clean(t.Dhuhr),
          Asr: clean(t.Asr),
          Maghrib: clean(t.Maghrib),
          Isha: clean(t.Isha),
        },
        timezone,
        method,
        school,
      };
    },
  });

  return {
    location,
    settings,
    status,
    data: query.data ?? null,
    loading: status === "detecting" || (status === "idle" && !location) || query.isLoading,
    error: query.isError,
    refetch: query.refetch,
  };
}
