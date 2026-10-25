import { useState, useEffect, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import { MapPin, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import Layout from "@/components/Layout";
import IslamicHeader from "@/components/IslamicHeader";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface RegionGeo {
  lat: number;
  lng: number;
}

interface EraGeo {
  id: string;
  color: string;
  bounds: [[number, number], [number, number]];
  regions: RegionGeo[];
}

const ERA_GEO: EraGeo[] = [
  {
    id: "birth",
    color: "hsl(153, 40%, 28%)",
    bounds: [
      [15, 35],
      [30, 50],
    ],
    regions: [
      { lat: 21.4225, lng: 39.8262 },
      { lat: 24.4672, lng: 39.6024 },
      { lat: 21.2703, lng: 40.4159 },
    ],
  },
  {
    id: "rashidun",
    color: "hsl(43, 72%, 55%)",
    bounds: [
      [10, 25],
      [42, 60],
    ],
    regions: [
      { lat: 33.5138, lng: 36.2765 },
      { lat: 31.7683, lng: 35.2137 },
      { lat: 30.0444, lng: 31.2357 },
      { lat: 33.0955, lng: 44.5815 },
      { lat: 24.4672, lng: 39.6024 },
    ],
  },
  {
    id: "umayyad",
    color: "hsl(25, 30%, 45%)",
    bounds: [
      [10, -10],
      [45, 75],
    ],
    regions: [
      { lat: 33.5138, lng: 36.2765 },
      { lat: 37.8882, lng: -4.7794 },
      { lat: 39.6542, lng: 66.9597 },
      { lat: 35.6781, lng: 10.0963 },
      { lat: 26.0, lng: 68.0 },
    ],
  },
  {
    id: "abbasid",
    color: "hsl(200, 50%, 40%)",
    bounds: [
      [10, -10],
      [45, 75],
    ],
    regions: [
      { lat: 33.3128, lng: 44.3615 },
      { lat: 30.0444, lng: 31.2357 },
      { lat: 37.8882, lng: -4.7794 },
      { lat: 39.7745, lng: 64.4227 },
      { lat: 34.0333, lng: -5.0 },
    ],
  },
  {
    id: "ottoman",
    color: "hsl(0, 60%, 45%)",
    bounds: [
      [10, -5],
      [50, 55],
    ],
    regions: [
      { lat: 41.0082, lng: 28.9784 },
      { lat: 21.4225, lng: 39.8262 },
      { lat: 30.0444, lng: 31.2357 },
      { lat: 33.3128, lng: 44.3615 },
      { lat: 43.8563, lng: 18.4131 },
      { lat: 36.8065, lng: 10.1815 },
    ],
  },
  {
    id: "modern",
    color: "hsl(153, 35%, 45%)",
    bounds: [
      [-10, -80],
      [55, 140],
    ],
    regions: [
      { lat: 21.4225, lng: 39.8262 },
      { lat: -6.2088, lng: 106.8456 },
      { lat: 41.0082, lng: 28.9784 },
      { lat: 3.139, lng: 101.6869 },
      { lat: 51.5074, lng: -0.1278 },
      { lat: 40.7128, lng: -74.006 },
    ],
  },
];

interface EraView {
  id: string;
  period: string;
  year: string;
  description: string;
  color: string;
  bounds: [[number, number], [number, number]];
  regions: { name: string; note: string; lat: number; lng: number }[];
}

const HistoryMapPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [selectedEra, setSelectedEra] = useState<string>("birth");
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const eras = useMemo(() => {
    return ERA_GEO.map((geo) => {
      const text = t(`historyMapPage.eras.${geo.id}`, { returnObjects: true }) as {
        period: string;
        year: string;
        description: string;
        regions: { name: string; note: string }[];
      };
      const regionTexts = Array.isArray(text?.regions) ? text.regions : [];
      return {
        id: geo.id,
        period: text?.period || geo.id,
        year: text?.year || "",
        description: text?.description || "",
        color: geo.color,
        bounds: geo.bounds,
        regions: geo.regions.map((r, i) => ({
          lat: r.lat,
          lng: r.lng,
          name: regionTexts[i]?.name || `Region ${i + 1}`,
          note: regionTexts[i]?.note || "",
        })),
      } as EraView;
    });
  }, [t, i18n.language]);

  const era = eras.find((e) => e.id === selectedEra) || eras[0];

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { zoomControl: true, scrollWheelZoom: true }).setView([25, 40], 4);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a>',
    }).addTo(map);
    markersRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const markers = markersRef.current;
    if (!map || !markers || !era) return;

    markers.clearLayers();
    era.regions.forEach((region) => {
      const icon = new L.DivIcon({
        html: `<div style="width:14px;height:14px;border-radius:50%;background:${era.color};border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
        className: "",
      });
      L.marker([region.lat, region.lng], { icon })
        .bindPopup(
          `<div style="min-width:160px"><strong>${region.name}</strong><br/><span style="font-size:12px;color:#666">${region.note}</span></div>`
        )
        .addTo(markers);
    });

    map.flyToBounds(era.bounds as L.LatLngBoundsExpression, { padding: [30, 30], duration: 1.2 });
  }, [selectedEra, era]);

  return (
    <Layout>
      <section className="py-10 md:py-16 islamic-pattern">
        <div className="container mx-auto px-4">
          <IslamicHeader
            title={t("historyMapPage.title")}
            subtitle={t("historyMapPage.subtitle")}
            arabicText={isArabic ? t("historyMapPage.arabicVerse") : undefined}
            className="mb-10"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-3 order-2 lg:order-1">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {t("historyMapPage.selectEra")}
              </h3>
              {eras.map((e) => (
                <motion.button
                  key={e.id}
                  whileHover={{ x: isArabic ? -4 : 4 }}
                  onClick={() => setSelectedEra(e.id)}
                  className={`w-full text-start p-4 rounded-xl border transition-all ${
                    selectedEra === e.id
                      ? "border-primary bg-primary/5 shadow-md"
                      : "border-border bg-card hover:border-primary/30 hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full shrink-0" style={{ background: e.color }} />
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-foreground text-sm truncate">{e.period}</h4>
                      <p className="text-xs text-muted-foreground">{e.year}</p>
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="lg:col-span-2 space-y-4 order-1 lg:order-2">
              <div className="islamic-card overflow-hidden rounded-xl">
                <div ref={mapRef} className="w-full h-[350px] md:h-[450px]" />
              </div>

              {era && (
                <motion.div
                  key={`${selectedEra}-${i18n.language}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="islamic-card p-5"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-4 h-4 rounded-full shrink-0" style={{ background: era.color }} />
                    <div>
                      <h3 className="font-display text-xl font-bold text-foreground">{era.period}</h3>
                      <p className="text-xs text-muted-foreground">{era.year}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">{era.description}</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {era.regions.map((r) => (
                      <div key={`${r.name}-${r.lat}`} className="bg-muted/50 rounded-lg p-2.5 text-xs">
                        <p className="font-semibold text-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-primary" />
                          {r.name}
                        </p>
                        <p className="text-muted-foreground mt-0.5 line-clamp-2">{r.note}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HistoryMapPage;
