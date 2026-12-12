import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Loader2, Pause, Play, Radio, X, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRadio } from "@/contexts/RadioContext";
import { stationLabel } from "@/lib/radioApi";

/** Floating "now playing" bar shown on every page while radio is active. */
const RadioMiniPlayer = () => {
  const { station, status, toggle, stop } = useRadio();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isArabic = i18n.language?.startsWith("ar");
  const visible = !!station && location.pathname !== "/radio";
  const playing = status === "playing";

  return (
    <AnimatePresence>
      {visible && station && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[75] mx-auto max-w-md lg:bottom-5 lg:end-5 lg:start-auto lg:mx-0 lg:w-[22rem]"
          role="region"
          aria-label={t("radio.nowPlaying")}
        >
          <div className="gradient-night flex items-center gap-3 rounded-2xl border border-white/10 p-2.5 pe-2 text-white shadow-2xl">
            <Link
              to="/radio"
              className="flex min-w-0 flex-1 items-center gap-3"
              aria-label={t("radio.openRadio")}
            >
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
                {playing ? (
                  <span className="eq-bars text-lantern" aria-hidden>
                    <span /><span /><span />
                  </span>
                ) : (
                  <Radio className="h-5 w-5 text-lantern" />
                )}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60">
                  {status === "playing" && <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />}
                  {status === "error"
                    ? t("radio.streamError")
                    : status === "loading"
                      ? t("radio.connecting")
                      : status === "paused"
                        ? t("radio.paused")
                        : t("radio.liveRadio")}
                </span>
                <span
                  className={`block truncate text-sm font-semibold ${isArabic ? "font-arabic text-base" : ""}`}
                  dir={isArabic ? "rtl" : undefined}
                >
                  {stationLabel(station, !!isArabic)}
                </span>
              </span>
            </Link>

            <button
              type="button"
              onClick={toggle}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-emerald shadow-md transition-transform active:scale-95"
              aria-label={playing || status === "loading" ? t("radio.pause") : status === "error" ? t("radio.retry") : t("radio.play")}
            >
              {status === "loading" ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : status === "error" ? (
                <AlertCircle className="h-5 w-5" />
              ) : playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ms-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={stop}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={t("radio.stop")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RadioMiniPlayer;
