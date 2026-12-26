import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, Loader2, Search, LocateFixed } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import LocationPicker from "@/components/LocationPicker";
import { getPrayerLocation, usePrayerLocation } from "@/lib/prayerLocation";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const mosqueIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const userIcon = new L.DivIcon({
  html: `<div style="width:16px;height:16px;border-radius:50%;background:hsl(var(--primary));border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
  className: "",
});

interface Mosque {
  id: number;
  name: string;
  lat: number;
  lon: number;
  address?: string;
  distance?: number;
}

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Public Overpass mirrors — primary often returns 502 when overloaded. */
const OVERPASS_ENDPOINTS = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://lz4.overpass-api.de/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

function buildOverpassQuery(lat: number, lon: number, radiusKm: number) {
  const radiusM = Math.round(radiusKm * 1000);
  return `
    [out:json][timeout:25];
    (
      node["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});
      way["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});
      relation["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat},${lon});
      node["building"="mosque"](around:${radiusM},${lat},${lon});
      way["building"="mosque"](around:${radiusM},${lat},${lon});
    );
    out center body;
  `;
}

interface OverpassElement {
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface NominatimPlace {
  place_id?: number | string;
  lat: string;
  lon: string;
  display_name?: string;
  name?: string;
  address?: Record<string, string>;
}

function parseOverpassElements(
  elements: OverpassElement[],
  lat: number,
  lon: number,
  unknownName: string
): Mosque[] {
  const seen = new Set<string>();
  return (elements || [])
    .map((el) => {
      const elLat = el.lat || el.center?.lat;
      const elLon = el.lon || el.center?.lon;
      if (!elLat || !elLon) return null;
      const key = `${elLat.toFixed(5)},${elLon.toFixed(5)}`;
      if (seen.has(key)) return null;
      seen.add(key);
      return {
        id: el.id,
        name: el.tags?.name || el.tags?.["name:en"] || el.tags?.["name:ar"] || unknownName,
        lat: elLat,
        lon: elLon,
        address: [el.tags?.["addr:street"], el.tags?.["addr:city"]].filter(Boolean).join(", ") || undefined,
        distance: getDistance(lat, lon, elLat, elLon),
      } as Mosque;
    })
    .filter((m): m is Mosque => m !== null)
    .sort((a, b) => (a.distance || 0) - (b.distance || 0));
}

async function fetchFromOverpass(lat: number, lon: number, radiusKm: number): Promise<OverpassElement[]> {
  const body = `data=${encodeURIComponent(buildOverpassQuery(lat, lon, radiusKm))}`;
  let lastError: unknown;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(endpoint, {
        method: "POST",
        body,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        lastError = new Error(`Overpass ${res.status}`);
        continue;
      }

      const data = await res.json();
      if (Array.isArray(data?.elements)) return data.elements;
      lastError = new Error("Invalid Overpass response");
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("All Overpass endpoints failed");
}

/** Nominatim fallback when all Overpass mirrors are down. */
async function fetchFromNominatim(lat: number, lon: number, radiusKm: number, unknownName: string): Promise<Mosque[]> {
  const delta = radiusKm / 111;
  const viewbox = `${lon - delta},${lat + delta},${lon + delta},${lat - delta}`;
  const url =
    `https://nominatim.openstreetmap.org/search?` +
    new URLSearchParams({
      q: "mosque",
      format: "json",
      limit: "40",
      addressdetails: "1",
      viewbox,
      bounded: "1",
    });

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);

  const data = await res.json();
  if (!Array.isArray(data)) return [];

  return data
    .map((item: NominatimPlace, index: number) => {
      const elLat = Number(item.lat);
      const elLon = Number(item.lon);
      if (!Number.isFinite(elLat) || !Number.isFinite(elLon)) return null;
      const distance = getDistance(lat, lon, elLat, elLon);
      if (distance > radiusKm) return null;
      return {
        id: Number(item.place_id) || index,
        name: item.display_name?.split(",")[0]?.trim() || unknownName,
        lat: elLat,
        lon: elLon,
        address: item.display_name,
        distance,
      } as Mosque;
    })
    .filter((m): m is Mosque => m !== null)
    .sort((a, b) => (a.distance || 0) - (b.distance || 0));
}

const MosquePage = () => {
  const { t, i18n } = useTranslation();
  const language = i18n.language?.startsWith("ar") ? "ar" : "en";
  const { location: savedLocation } = usePrayerLocation(language);
  const [userPos, setUserPos] = useState<{ lat: number; lon: number } | null>(null);
  const [posSource, setPosSource] = useState<"gps" | "saved" | null>(null);
  const [notice, setNotice] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerUsedRef = useRef(false);
  const [mosques, setMosques] = useState<Mosque[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchRadius, setSearchRadius] = useState(5);
  const [selectedMosque, setSelectedMosque] = useState<Mosque | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const mosqueLayerRef = useRef<L.LayerGroup | null>(null);

  const fetchMosques = async (lat: number, lon: number, radius: number) => {
    setLoading(true);
    setError("");
    const unknownName = t("mosque.unknownMosque");

    try {
      try {
        const elements = await fetchFromOverpass(lat, lon, radius);
        setMosques(parseOverpassElements(elements, lat, lon, unknownName));
        return;
      } catch {
        /* try Nominatim fallback */
      }

      const fallback = await fetchFromNominatim(lat, lon, radius, unknownName);
      setMosques(fallback);
    } catch {
      setError(t("mosque.fetchError"));
      setMosques([]);
    } finally {
      setLoading(false);
    }
  };

  /** GPS unavailable: use the place saved for prayer times, or ask the visitor to choose one. */
  const fallBackToSavedLocation = (reason: string) => {
    const saved = getPrayerLocation();
    if (saved) {
      const label = [saved.city, saved.country].filter(Boolean).join(", ");
      setNotice(`${reason} ${t("mosque.showingNear", { place: label || `${saved.lat.toFixed(2)}, ${saved.lon.toFixed(2)}` })}`);
      setUserPos({ lat: saved.lat, lon: saved.lon });
      setPosSource("saved");
      fetchMosques(saved.lat, saved.lon, searchRadius);
    } else {
      setLoading(false);
      setNotice("");
      setError(`${reason} ${t("mosque.chooseCity")}`);
    }
  };

  const locate = () => {
    setLoading(true);
    setError("");
    setNotice("");

    if (!navigator.geolocation) {
      fallBackToSavedLocation(t("mosque.noGeolocation"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        setUserPos(loc);
        setPosSource("gps");
        fetchMosques(loc.lat, loc.lon, searchRadius);
      },
      () => fallBackToSavedLocation(t("mosque.locationDenied")),
      // Without a timeout an unanswered permission prompt would leave the page searching forever.
      { timeout: 10_000, maximumAge: 300_000 }
    );
  };

  // A city picked in the location dialog (or found later) moves the search there.
  useEffect(() => {
    if (!savedLocation) return;
    if (posSource === "gps" && !pickerUsedRef.current) return;
    if (posSource === null && loading && !pickerUsedRef.current) return;
    pickerUsedRef.current = false;
    const label = [savedLocation.city, savedLocation.country].filter(Boolean).join(", ");
    setError("");
    setNotice(t("mosque.showingNear", { place: label }));
    setUserPos({ lat: savedLocation.lat, lon: savedLocation.lon });
    setPosSource("saved");
    fetchMosques(savedLocation.lat, savedLocation.lon, searchRadius);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedLocation?.lat, savedLocation?.lon]);

  useEffect(() => {
    locate();
  }, []);

  useEffect(() => {
    if (userPos) {
      fetchMosques(userPos.lat, userPos.lon, searchRadius);
    }
  }, [searchRadius]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current || !userPos) return;

    mapRef.current = L.map(mapContainerRef.current, { zoomControl: true }).setView([userPos.lat, userPos.lon], 14);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapRef.current);

    mosqueLayerRef.current = L.layerGroup().addTo(mapRef.current);

    userMarkerRef.current = L.marker([userPos.lat, userPos.lon], { icon: userIcon })
      .addTo(mapRef.current)
      .bindPopup(t("mosque.youAreHere"));

    return () => {
      mapRef.current?.remove();
      mapRef.current = null;
      userMarkerRef.current = null;
      mosqueLayerRef.current = null;
    };
  }, [userPos, t]);

  useEffect(() => {
    if (!mapRef.current || !userPos) return;

    mapRef.current.setView([userPos.lat, userPos.lon], mapRef.current.getZoom());

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userPos.lat, userPos.lon]).bindPopup(t("mosque.youAreHere"));
    }
  }, [userPos, t]);

  useEffect(() => {
    if (!mapRef.current || !mosqueLayerRef.current) return;

    mosqueLayerRef.current.clearLayers();

    mosques.forEach((m) => {
      const marker = L.marker([m.lat, m.lon], { icon: mosqueIcon }).addTo(mosqueLayerRef.current!);
      marker.bindPopup(`
        <div style="font-size:12px;line-height:1.4;">
          <strong>${m.name}</strong>
          ${m.address ? `<div style="opacity:.75;margin-top:4px;">${m.address}</div>` : ""}
          ${m.distance != null ? `<div style="margin-top:4px;">${m.distance.toFixed(1)} km</div>` : ""}
        </div>
      `);
      marker.on("click", () => setSelectedMosque(m));
    });
  }, [mosques]);

  useEffect(() => {
    if (!mapRef.current || !selectedMosque) return;
    mapRef.current.flyTo([selectedMosque.lat, selectedMosque.lon], 16, { duration: 0.6 });
  }, [selectedMosque]);

  const openDirections = (mosque: Mosque) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${mosque.lat},${mosque.lon}`, "_blank");
  };

  return (
    <Layout>
      <section className="surface-brand py-12 text-center text-white">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="container mx-auto px-4">
          <MapPin className="w-10 h-10 mx-auto mb-3 opacity-80" />
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">{t("mosque.title")}</h1>
          <p className="text-primary-foreground/80 max-w-md mx-auto text-sm">{t("mosque.subtitle")}</p>
        </motion.div>
      </section>

      <section className="py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <button
              onClick={locate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <LocateFixed className="w-4 h-4" />
              {t("mosque.relocate")}
            </button>
            <button
              onClick={() => {
                pickerUsedRef.current = true;
                setPickerOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background text-foreground text-sm font-medium hover:bg-muted transition-colors"
            >
              <Search className="w-4 h-4" />
              {t("mosque.chooseCityButton")}
            </button>

            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">{t("mosque.radius")}:</label>
              <select
                value={searchRadius}
                onChange={(e) => setSearchRadius(Number(e.target.value))}
                className="text-sm border border-border rounded-lg px-3 py-2 bg-background text-foreground"
              >
                {[1, 2, 5, 10, 20, 50].map((r) => (
                  <option key={r} value={r}>{r} km</option>
                ))}
              </select>
            </div>

            <span className="text-sm text-muted-foreground ms-auto">
              {loading ? (
                <span className="flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" /> {t("mosque.searching")}</span>
              ) : (
                `${mosques.length} ${t("mosque.found")}`
              )}
            </span>
          </div>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 rounded-lg p-3 mb-4" role="alert">
              {error}
            </div>
          )}
          {notice && !error && (
            <div className="text-sm text-foreground bg-muted rounded-lg p-3 mb-4" role="status">
              {notice}
            </div>
          )}
          <LocationPicker
            open={pickerOpen}
            onOpenChange={setPickerOpen}
          />

          <div className="grid lg:grid-cols-3 gap-4" style={{ minHeight: "500px" }}>
            <div className="lg:col-span-2 rounded-xl overflow-hidden border border-border shadow-sm" style={{ minHeight: "500px" }}>
              <div ref={mapContainerRef} className="h-full w-full" style={{ minHeight: "500px" }} />
            </div>

            <div className="islamic-card overflow-hidden flex flex-col" style={{ maxHeight: "500px" }}>
              <div className="p-3 border-b border-border bg-muted/30">
                <h3 className="font-display font-bold text-foreground text-sm flex items-center gap-2">
                  <Search className="w-4 h-4 text-accent" />
                  {t("mosque.nearbyMosques")}
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-border">
                {loading ? (
                  <div className="flex items-center justify-center h-40">
                    <Loader2 className="w-6 h-6 animate-spin text-accent" />
                  </div>
                ) : mosques.length === 0 ? (
                  <div className="p-6 text-center text-sm text-muted-foreground">{t("mosque.noMosques")}</div>
                ) : (
                  mosques.map((m) => (
                    <div
                      key={m.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedMosque(m)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") setSelectedMosque(m);
                      }}
                      className={`w-full text-start p-3 hover:bg-muted/50 transition-colors cursor-pointer ${
                        selectedMosque?.id === m.id ? "bg-accent/10 border-s-2 border-s-accent" : ""
                      }`}
                    >
                      <p className="font-medium text-foreground text-sm truncate">{m.name}</p>
                      {m.address && <p className="text-xs text-muted-foreground truncate mt-0.5">{m.address}</p>}

                      <div className="flex items-center justify-between mt-1.5">
                        {m.distance != null && (
                          <span className="text-xs text-accent font-medium">
                            {m.distance < 1 ? `${Math.round(m.distance * 1000)} m` : `${m.distance.toFixed(1)} km`}
                          </span>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openDirections(m);
                          }}
                          className="text-xs text-primary flex items-center gap-1 hover:underline"
                        >
                          <Navigation className="w-3 h-3" />
                          {t("mosque.directions")}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default MosquePage;
