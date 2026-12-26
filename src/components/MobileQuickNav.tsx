import { useEffect, useState } from "react";
import { visibleLinks } from "@/lib/hiddenSections";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Calendar,
  Compass,
  GraduationCap,
  Heart,
  History,
  Home,
  LayoutGrid,
  Map,
  NotebookPen,
  Moon,
  MoreHorizontal,
  Sparkles,
  Trophy,
  Users,
  Video,
  X,
  BookMarked,
  Coins,
  Library,
  Hash,
  Clock,
  Radio,
  CalendarCheck,
  Star,
} from "lucide-react";
import { useRadio } from "@/contexts/RadioContext";
import { useTranslation } from "react-i18next";

const PRIMARY_PATHS = new Set(["/", "/quran", "/radio", "/salah"]);

const MobileQuickNav = () => {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();
  const { status: radioStatus } = useRadio();

  const primaryTabs = [
    { label: t("nav.home"), path: "/", icon: Home },
    { label: t("nav.quranShort"), path: "/quran", icon: BookOpen },
    { label: t("nav.radio"), path: "/radio", icon: Radio },
    { label: t("nav.salah"), path: "/salah", icon: Clock },
  ];

  const moreLinks = visibleLinks([
    { label: t("nav.khatmah"), path: "/khatmah", icon: CalendarCheck },
    { label: t("nav.tasbih"), path: "/tasbih", icon: Hash },
    { label: t("nav.names"), path: "/names", icon: Star },
    { label: t("nav.learn"), path: "/learn", icon: GraduationCap },
    { label: t("nav.timeline"), path: "/timeline", icon: History },
    { label: t("nav.kids"), path: "/kids", icon: Sparkles },
    { label: t("nav.scholars"), path: "/scholars", icon: Users },
    { label: t("nav.adhkar"), path: "/adhkar", icon: Heart },
    { label: t("nav.hijriCalendar"), path: "/hijri-calendar", icon: Calendar },
    { label: t("nav.books"), path: "/books", icon: Library },
    { label: t("nav.animations"), path: "/animations", icon: Video },
    { label: t("nav.blog"), path: "/blog", icon: BookMarked },
    { label: t("nav.ramadan"), path: "/ramadan", icon: Moon },
    { label: t("nav.zakat"), path: "/zakat", icon: Coins },
    { label: t("nav.tajweed"), path: "/tajweed", icon: BookOpen },
    { label: t("nav.mosques"), path: "/mosques", icon: Compass },
    { label: t("nav.forum"), path: "/notes", icon: NotebookPen },
    { label: t("nav.dailyChallenges"), path: "/daily-challenges", icon: Trophy },
    { label: t("nav.historyMap"), path: "/history-map", icon: Map },
  ]);

  const isPrimaryActive = (path: string) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname === path || location.pathname.startsWith(`${path}/`);

  const isMoreActive =
    moreOpen ||
    (!PRIMARY_PATHS.has(location.pathname) &&
      moreLinks.some(
        (l) => location.pathname === l.path || location.pathname.startsWith(`${l.path}/`)
      ));

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [moreOpen]);

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.button
              type="button"
              aria-label={t("nav.closeMenu")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-foreground/40 backdrop-blur-[2px]"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.more")}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[70] max-h-[70vh] overflow-y-auto rounded-2xl border border-border bg-card p-4 shadow-xl"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-bold text-foreground">{t("nav.more")}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={t("nav.closeMenu")}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {moreLinks.map((link) => {
                  const active =
                    location.pathname === link.path ||
                    location.pathname.startsWith(`${link.path}/`);
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMoreOpen(false)}
                      className={`flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-center transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted/70 text-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${active ? "opacity-95" : "text-primary"}`} />
                      <span className="line-clamp-2 text-[11px] font-semibold leading-tight">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav
        className="quick-nav fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
        aria-label={t("nav.quickNav")}
      >
        <div className="grid h-16 grid-cols-5">
          {primaryTabs.map((tab) => {
            const active = isPrimaryActive(tab.path);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                onClick={() => setMoreOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span
                  className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-primary/10" : ""
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "stroke-[2.25]" : ""}`} />
                  {tab.path === "/radio" && radioStatus === "playing" && (
                    <span className="absolute top-0.5 end-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-card animate-pulse" />
                  )}
                </span>
                <span className="max-w-full truncate text-[10px] font-semibold leading-tight">
                  {tab.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-expanded={moreOpen}
            aria-label={t("nav.more")}
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
              isMoreActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className={`flex h-7 w-12 items-center justify-center rounded-full ${isMoreActive ? "bg-primary/10" : ""}`}>
              {moreOpen ? <X className="h-5 w-5" /> : <MoreHorizontal className="h-5 w-5" />}
            </span>
            <span className="max-w-full truncate text-[10px] font-semibold leading-tight">
              {t("nav.more")}
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default MobileQuickNav;
