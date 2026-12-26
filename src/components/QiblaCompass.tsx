import { useState } from "react";
import { motion } from "framer-motion";
import { Compass, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import LocationPicker, { useLocationLabel } from "@/components/LocationPicker";

const KAABA_LAT = 21.4225;
const KAABA_LNG = 39.8262;

function calculateQibla(lat: number, lng: number): number {
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const kaabaLatRad = (KAABA_LAT * Math.PI) / 180;
  const kaabaLngRad = (KAABA_LNG * Math.PI) / 180;
  const dLng = kaabaLngRad - lngRad;
  const x = Math.sin(dLng);
  const y = Math.cos(latRad) * Math.tan(kaabaLatRad) - Math.sin(latRad) * Math.cos(dLng);
  const angle = (Math.atan2(x, y) * 180) / Math.PI;
  return (angle + 360) % 360;
}

const QiblaCompass = () => {
  const { t } = useTranslation();
  const { label, approximate, location } = useLocationLabel();
  const [pickerOpen, setPickerOpen] = useState(false);
  const qiblaAngle = location ? calculateQibla(location.lat, location.lon) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="overflow-hidden rounded-3xl border border-border bg-card"
    >
      <div className="border-b border-border p-5">
        <div className="flex items-center gap-2 mb-1">
          <Compass className="w-5 h-5 text-primary" />
          <h3 className="font-display text-lg font-bold text-foreground">{t("qibla.title")}</h3>
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground text-start"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            {label}
            {approximate && <span className="opacity-75"> · {t("location.approximate")}</span>}
          </span>
          <span className="text-xs underline underline-offset-2 opacity-80">{t("location.change")}</span>
        </button>
        {approximate && (
          <p className="mt-2 rounded-lg bg-clay-tint px-2.5 py-1.5 text-xs text-foreground">{t("qibla.approximateWarning")}</p>
        )}
      </div>

      <div className="p-6 flex flex-col items-center">
        {qiblaAngle !== null ? (
          <>
            <div className="relative w-44 h-44 mb-4">
              <svg viewBox="0 0 200 200" className="w-full h-full">
                <circle cx="100" cy="100" r="95" fill="none" stroke="hsl(var(--border))" strokeWidth="2" />
                <circle cx="100" cy="100" r="85" fill="none" stroke="hsl(var(--border))" strokeWidth="0.5" strokeDasharray="4 4" />
                {["N", "E", "S", "W"].map((dir, i) => {
                  const angle = i * 90;
                  const rad = (angle - 90) * (Math.PI / 180);
                  const x = 100 + 75 * Math.cos(rad);
                  const y = 100 + 75 * Math.sin(rad);
                  return (
                    <text key={dir} x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-muted-foreground text-xs font-medium" fontSize="11">{dir}</text>
                  );
                })}
                {Array.from({ length: 36 }).map((_, i) => {
                  const angle = i * 10;
                  const rad = (angle - 90) * (Math.PI / 180);
                  const isMajor = angle % 90 === 0;
                  const len = isMajor ? 8 : 4;
                  const r1 = 95 - len;
                  const r2 = 95;
                  return (
                    <line key={i} x1={100 + r1 * Math.cos(rad)} y1={100 + r1 * Math.sin(rad)} x2={100 + r2 * Math.cos(rad)} y2={100 + r2 * Math.sin(rad)} stroke={isMajor ? "hsl(var(--foreground))" : "hsl(var(--border))"} strokeWidth={isMajor ? 2 : 1} />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center transition-transform duration-700 ease-out" style={{ transform: `rotate(${qiblaAngle}deg)` }}>
                <div className="relative h-full w-full flex items-center justify-center">
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[32px] border-b-accent" />
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[24px] border-t-muted-foreground/30" />
                  <div className="w-3 h-3 rounded-full bg-accent border-2 border-background shadow-md z-10" />
                </div>
              </div>
              <div className="absolute inset-0 flex justify-center transition-transform duration-700 ease-out pointer-events-none" style={{ transform: `rotate(${qiblaAngle}deg)` }}>
                <span className="mt-1 text-base">🕋</span>
              </div>
            </div>
            <p className="font-display text-2xl font-bold text-foreground">{qiblaAngle.toFixed(1)}°</p>
            <p className="text-xs text-muted-foreground mt-1">{t("qibla.fromNorth")}</p>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-6">
            <Compass className="w-10 h-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">{t("qibla.needLocation")}</p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              {t("location.title")}
            </button>
          </div>
        )}
      </div>
      <LocationPicker open={pickerOpen} onOpenChange={setPickerOpen} />
    </motion.div>
  );
};

export default QiblaCompass;
