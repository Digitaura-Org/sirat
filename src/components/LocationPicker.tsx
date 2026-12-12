import { useEffect, useState } from "react";
import { Crosshair, Loader2, MapPin, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CALC_METHODS,
  detectGpsLocation,
  resolveMethod,
  resolveSchool,
  searchCities,
  setPrayerLocation,
  setPrayerSettings,
  usePrayerLocation,
  type CityResult,
} from "@/lib/prayerLocation";

interface LocationPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Choose where prayer times and qibla are calculated for, and how. */
const LocationPicker = ({ open, onOpenChange }: LocationPickerProps) => {
  const { t, i18n } = useTranslation();
  const language = i18n.language?.startsWith("ar") ? "ar" : "en";
  const { location, settings } = usePrayerLocation(language);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CityResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsError, setGpsError] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const id = window.setTimeout(async () => {
      try {
        const found = await searchCities(query, language);
        if (!cancelled) setResults(found);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, [query, language]);

  const useGps = async () => {
    setGpsBusy(true);
    setGpsError(false);
    const ok = await detectGpsLocation(language);
    setGpsBusy(false);
    if (ok) onOpenChange(false);
    else setGpsError(true);
  };

  const pick = (city: CityResult) => {
    const { id: _id, region: _region, ...loc } = city;
    setPrayerLocation(loc);
    setQuery("");
    onOpenChange(false);
  };

  const countryCode = location?.countryCode || "";
  const autoMethod = CALC_METHODS.find((m) => m.id === resolveMethod({ ...settings, method: "auto" }, countryCode));
  const autoSchool = resolveSchool({ ...settings, school: "auto" }, countryCode);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("location.title")}</DialogTitle>
          <DialogDescription>{t("location.description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <button
            type="button"
            onClick={useGps}
            disabled={gpsBusy}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {gpsBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
            {t("location.useMyLocation")}
          </button>
          {gpsError && <p className="text-xs text-destructive">{t("location.gpsDenied")}</p>}

          <div>
            <label htmlFor="city-search" className="mb-1.5 block text-sm font-medium text-foreground">
              {t("location.searchLabel")}
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="city-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("location.searchPlaceholder")}
                autoComplete="off"
                className="w-full rounded-lg border border-input bg-background py-2 pe-3 ps-9 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {searching && (
                <Loader2 className="absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
              )}
            </div>
            {results.length > 0 && (
              <ul className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-border" role="listbox">
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => pick(r)}
                      className="flex w-full items-start gap-2 px-3 py-2 text-start text-sm hover:bg-muted focus:bg-muted focus:outline-none"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                      <span>
                        <span className="font-medium text-foreground">{r.city}</span>
                        <span className="block text-xs text-muted-foreground">
                          {[r.region, r.country].filter(Boolean).join(", ")}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {!searching && query.trim().length >= 2 && results.length === 0 && (
              <p className="mt-2 text-xs text-muted-foreground">{t("location.noResults")}</p>
            )}
          </div>

          <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="calc-method" className="mb-1.5 block text-sm font-medium text-foreground">
                {t("location.method")}
              </label>
              <select
                id="calc-method"
                value={String(settings.method)}
                onChange={(e) =>
                  setPrayerSettings({ method: e.target.value === "auto" ? "auto" : Number(e.target.value) })
                }
                className="w-full rounded-lg border border-input bg-background px-2 py-2 text-sm"
              >
                <option value="auto">
                  {t("location.auto")}
                  {autoMethod ? ` (${autoMethod.name})` : ""}
                </option>
                {CALC_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="asr-school" className="mb-1.5 block text-sm font-medium text-foreground">
                {t("location.asr")}
              </label>
              <select
                id="asr-school"
                value={String(settings.school)}
                onChange={(e) =>
                  setPrayerSettings({ school: e.target.value === "auto" ? "auto" : (Number(e.target.value) as 0 | 1) })
                }
                className="w-full rounded-lg border border-input bg-background px-2 py-2 text-sm"
              >
                <option value="auto">
                  {t("location.auto")} ({autoSchool === 1 ? t("location.hanafi") : t("location.standard")})
                </option>
                <option value="0">{t("location.standard")}</option>
                <option value="1">{t("location.hanafi")}</option>
              </select>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationPicker;

/** "City, Country" plus an "approximate" note when it came from an IP guess. */
export function useLocationLabel() {
  const { t, i18n } = useTranslation();
  const language = i18n.language?.startsWith("ar") ? "ar" : "en";
  const { location, status } = usePrayerLocation(language);
  if (!location) {
    return {
      label: status === "failed" ? t("prayerTimes.locationUnavailable") : t("prayerTimes.locating"),
      approximate: false,
      location,
    };
  }
  const label =
    [location.city, location.country].filter(Boolean).join(language === "ar" ? "، " : ", ") ||
    `${location.lat.toFixed(2)}°, ${location.lon.toFixed(2)}°`;
  return { label, approximate: location.source === "ip", location };
}
